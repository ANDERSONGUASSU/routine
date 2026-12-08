package dev.anderson.rotina.policy

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class SnapshotStoreWriteTest {
    @get:Rule
    val folder = TemporaryFolder()

    private val now = 1_700_000_000_000L

    private fun store() = SnapshotStore(folder.root)

    private fun validJson(
        schema: Int = PolicySnapshot.SCHEMA_VERSION,
        generatedAt: Long = now,
    ): String = """{"schemaVersion":$schema,"generatedAt":$generatedAt,"timezone":"UTC",
        "horizonEnd":${now + 36 * 3_600_000},"pausedUntil":null,"allowlist":[],"segments":[]}"""

    private fun tmpFile(): File = File(folder.root, "${SnapshotStore.FILE_NAME}.tmp")

    @Test fun `deve rejeitar json invalido e preservar snapshot anterior`() {
        val store = store()
        assertTrue(store.write(validJson()))
        assertFalse(store.write("{not json"))
        assertNotNull(store.read())
        assertFalse(tmpFile().exists())
    }

    @Test fun `deve rejeitar schema diferente e preservar snapshot anterior`() {
        val store = store()
        assertTrue(store.write(validJson()))
        assertFalse(store.write(validJson(schema = 1)))
        assertEquals(PolicySnapshot.SCHEMA_VERSION, store.read()?.schemaVersion ?: -1)
    }

    @Test fun `deve rejeitar formato v1 sem segments`() {
        val old = """{"schemaVersion":1,"generatedAt":$now,"today":"2026-12-01",
            "blockedPackages":[],"instances":[]}"""
        assertFalse(store().write(old))
    }

    @Test fun `deve gravar json valido e ler de volta sem arquivo tmp`() {
        val store = store()
        assertTrue(store.write(validJson()))
        val read = store.read()
        assertNotNull(read)
        assertEquals(PolicySnapshot.SCHEMA_VERSION, read?.schemaVersion ?: -1)
        assertTrue(File(folder.root, SnapshotStore.FILE_NAME).exists())
        assertFalse(tmpFile().exists())
    }

    @Test fun `deve ler snapshot velho sem filtrar e deixar a decisao para o engine`() {
        val old = now - 25L * 60 * 60 * 1000
        assertTrue(store().write(validJson(generatedAt = old)))
        val read = store().read()
        assertNotNull(read)
        assertEquals(old, read?.generatedAt ?: -1L)
        assertTrue(read!!.isStale(now))
    }
}
