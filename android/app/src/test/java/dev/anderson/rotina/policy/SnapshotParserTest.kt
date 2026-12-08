package dev.anderson.rotina.policy

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class SnapshotParserTest {
    private fun fixture(): String {
        val stream = javaClass.classLoader!!.getResourceAsStream("policy/snapshot-v2.json")
            ?: error("fixture policy/snapshot-v2.json ausente")
        return stream.bufferedReader().use { it.readText() }
    }

    @Test fun `deve parsear fixture v2 compartilhado`() {
        val snapshot = SnapshotParser.parse(fixture())
        assertNotNull(snapshot)
        assertEquals(PolicySnapshot.SCHEMA_VERSION, snapshot?.schemaVersion)
        assertEquals(2, snapshot?.segments?.size)
        assertEquals("ri_morning", snapshot?.segments?.first()?.instanceId)
    }

    @Test fun `deve rejeitar v1 sem segments`() {
        val old = """{"schemaVersion":1,"generatedAt":1,"today":"2026-12-01",
            "blockedPackages":[],"instances":[]}"""
        assertNull(SnapshotParser.parse(old))
    }

    @Test fun `deve rejeitar json invalido`() {
        assertNull(SnapshotParser.parse("{not json"))
    }

    @Test fun `deve rejeitar segmento sem campo obrigatorio`() {
        val broken = """{"schemaVersion":2,"generatedAt":1,"timezone":"UTC",
            "pausedUntil":null,"allowlist":[],"segments":[{"start":1,"end":2}]}"""
        assertNull(SnapshotParser.parse(broken))
    }
}
