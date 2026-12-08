package dev.anderson.rotina.policy

import org.json.JSONArray
import org.json.JSONObject

object SnapshotParser {
    fun parse(raw: String): PolicySnapshot? = runCatching {
        val o = JSONObject(raw)
        val segmentsArr = o.optJSONArray("segments") ?: return null
        val generatedAt = o.getLong("generatedAt")
        val horizonEnd = if (o.has("horizonEnd")) o.getLong("horizonEnd")
        else generatedAt + PolicySnapshot.DEFAULT_HORIZON_MS
        PolicySnapshot(
            schemaVersion = o.optInt("schemaVersion", -1),
            generatedAt = generatedAt,
            timezone = o.optString("timezone", "UTC"),
            horizonEnd = horizonEnd,
            pausedUntil = if (o.isNull("pausedUntil")) null else o.getLong("pausedUntil"),
            allowlist = o.optJSONArray("allowlist").toStringSet(),
            segments = parseSegments(segmentsArr),
        )
    }.getOrNull()

    private fun parseSegments(arr: JSONArray): List<PolicySegment> =
        (0 until arr.length()).map { i -> parseSegment(arr.getJSONObject(i)) }

    private fun parseSegment(o: JSONObject) = PolicySegment(
        start = o.getLong("start"),
        end = o.getLong("end"),
        instanceId = o.getString("instanceId"),
        routineId = o.getString("routineId"),
        routineName = o.getString("routineName"),
        requiredTotal = o.optInt("requiredTotal", 0),
        requiredPending = o.optInt("requiredPending", 0),
        pendingTitles = o.optJSONArray("pendingTitles").toStringList(),
        message = o.optString("message", ""),
        packages = o.optJSONArray("packages").toStringSet(),
    )

    private fun JSONArray?.toStringList(): List<String> {
        if (this == null) return emptyList()
        return (0 until length()).map { getString(it) }
    }

    private fun JSONArray?.toStringSet(): Set<String> {
        if (this == null) return emptySet()
        return (0 until length()).mapTo(mutableSetOf()) { getString(it) }
    }
}
