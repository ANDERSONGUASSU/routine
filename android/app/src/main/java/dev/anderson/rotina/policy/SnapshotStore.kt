package dev.anderson.rotina.policy

import android.util.Log
import java.io.File

class SnapshotStore(private val dir: File, private val isDebug: Boolean) {
    private val file: File get() = File(dir, FILE_NAME)
    private var cachedMtime: Long = -1L
    private var cachedSize: Long = -1L
    private var cached: PolicySnapshot? = null

    fun read(nowMs: Long): PolicySnapshot? {
        val snapshot = readCachedOrFile()
        if (shouldSeedDemo(nowMs, snapshot)) {
            seedDemo(nowMs)
            return readCachedOrFile()?.takeUnless { isInvalid(nowMs, it) }
        }
        if (isInvalid(nowMs, snapshot)) {
            Log.w(TAG, "Snapshot invalid or stale; fail-open")
            return null
        }
        return snapshot
    }

    fun peek(): PolicySnapshot? =
        readCachedOrFile()?.takeIf { it.schemaVersion == PolicySnapshot.SCHEMA_VERSION }

    fun write(raw: String): Boolean {
        val parsed = SnapshotParser.parse(raw) ?: return false
        if (parsed.schemaVersion != PolicySnapshot.SCHEMA_VERSION) return false
        val tmp = File(dir, "$FILE_NAME.tmp")
        val moved = runCatching {
            dir.mkdirs()
            tmp.writeText(raw)
            tmp.renameTo(file)
        }.onFailure { Log.w(TAG, "Failed to write snapshot", it) }.getOrDefault(false)
        if (!moved) {
            tmp.delete()
            Log.w(TAG, "Snapshot write failed; keeping previous")
        } else {
            clearCache()
        }
        return moved
    }

    private fun readCachedOrFile(): PolicySnapshot? {
        val f = file
        if (!f.exists()) return clearCache()
        val mtime = f.lastModified()
        val size = f.length()
        if (mtime == cachedMtime && size == cachedSize) return cached
        cached = runCatching { SnapshotParser.parse(f.readText()) }.getOrNull()
        cachedMtime = mtime
        cachedSize = size
        return cached
    }

    private fun clearCache(): PolicySnapshot? {
        cached = null; cachedMtime = -1L; cachedSize = -1L; return null
    }

    private fun shouldSeedDemo(nowMs: Long, snapshot: PolicySnapshot?): Boolean =
        isDebug && (snapshot == null || snapshot.isStale(nowMs))

    private fun isInvalid(nowMs: Long, snapshot: PolicySnapshot?): Boolean =
        snapshot == null ||
            snapshot.schemaVersion != PolicySnapshot.SCHEMA_VERSION ||
            snapshot.isStale(nowMs)

    private fun seedDemo(nowMs: Long) {
        runCatching {
            dir.mkdirs()
            val tmp = File(dir, "$FILE_NAME.tmp")
            tmp.writeText(DemoSnapshotFactory.create(nowMs))
            if (!tmp.renameTo(file)) {
                file.writeText(DemoSnapshotFactory.create(nowMs))
                tmp.delete()
            }
            clearCache()
            Log.i(TAG, "Demo snapshot seeded")
        }.onFailure { Log.w(TAG, "Failed to seed demo snapshot", it) }
    }

    companion object {
        const val FILE_NAME = "policy_snapshot.json"
        private const val TAG = "RotinaSnapshot"
    }
}
