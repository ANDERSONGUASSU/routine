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

    private fun store() = SnapshotStore(folder.root, false)

    private fun validJson(
        schema: Int = PolicySnapshot.SCHEMA_VERSION,
        generatedAt: Long = now,
    ): String = """{"schemaVersion":$schema,"generatedAt":$generatedAt,"timezone":"UTC",
        "pausedUntil":null,"allowlist":["dev.anderson.rotina"],
        "blockedPackages":["com.instagram.android"],"today":"2026-12-01","instances":[]}"""

    private fun tmpFile(): File = File(folder.root, "policy_snapshot.json.tmp")

    @Test fun `deve rejeitar json invalido e preservar snapshot anterior`() {
        val store = store()
        assertTrue(store.write(validJson()))
        assertFalse(store.write("{not json"))
        assertNotNull(store.read(now))
        assertFalse(tmpFile().exists())
    }

    @Test fun `deve rejeitar schema diferente e preservar snapshot anterior`() {
        val store = store()
        assertTrue(store.write(validJson()))
        assertFalse(store.write(validJson(schema = 2)))
        val read = store.read(now)
        assertEquals(PolicySnapshot.SCHEMA_VERSION, read?.schemaVersion ?: -1)
    }

    @Test fun `deve gravar json valido e ler de volta sem arquivo tmp`() {
        val store = store()
        assertTrue(store.write(validJson()))
        val read = store.read(now)
        assertNotNull(read)
        assertEquals(PolicySnapshot.SCHEMA_VERSION, read?.schemaVersion ?: -1)
        assertTrue(File(folder.root, "policy_snapshot.json").exists())
        assertFalse(tmpFile().exists())
    }
}
