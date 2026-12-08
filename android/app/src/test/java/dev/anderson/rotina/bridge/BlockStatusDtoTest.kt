package dev.anderson.rotina.bridge

import dev.anderson.rotina.policy.PolicySnapshot
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class BlockStatusDtoTest {
    private val now = 1_700_000_000_000L

    private fun snapshot(
        generatedAt: Long = now,
        pausedUntil: Long? = null,
    ): PolicySnapshot = PolicySnapshot(
        schemaVersion = PolicySnapshot.SCHEMA_VERSION,
        generatedAt = generatedAt,
        timezone = "UTC",
        horizonEnd = generatedAt + 36L * 60 * 60 * 1000,
        pausedUntil = pausedUntil,
        allowlist = emptySet(),
        segments = emptyList(),
    )

    @Test fun `deve marcar snapshot ausente como stale e sem idade`() {
        val dto = BlockStatusDto.from(now, null, accessibilityEnabled = true, overlayActive = false)
        assertNull(dto.snapshotAgeMs)
        assertNull(dto.pausedUntil)
        assertFalse(dto.pauseActive)
        assertFalse(dto.snapshotPresent)
        assertTrue(dto.snapshotStale)
    }

    @Test fun `deve calcular idade do snapshot`() {
        val dto = BlockStatusDto.from(now, snapshot(generatedAt = now - 5_000), true, true)
        assertEquals(5_000L, dto.snapshotAgeMs ?: -1L)
        assertTrue(dto.snapshotPresent)
        assertFalse(dto.snapshotStale)
    }

    @Test fun `deve marcar pausa ativa quando pausedUntil no futuro`() {
        val dto = BlockStatusDto.from(now, snapshot(pausedUntil = now + 60_000), true, false)
        assertEquals(now + 60_000, dto.pausedUntil ?: -1L)
        assertTrue(dto.pauseActive)
    }

    @Test fun `deve marcar pausa expirada quando pausedUntil no passado`() {
        val dto = BlockStatusDto.from(now, snapshot(pausedUntil = now - 1), true, false)
        assertEquals(now - 1, dto.pausedUntil ?: 0L)
        assertFalse(dto.pauseActive)
    }

    @Test fun `deve marcar stale quando snapshot mais velho que 24h`() {
        val old = now - 24L * 60 * 60 * 1000 - 1
        val dto = BlockStatusDto.from(now, snapshot(generatedAt = old), true, false)
        assertTrue(dto.snapshotPresent)
        assertTrue(dto.snapshotStale)
    }

    @Test fun `deve nunca calcular idade negativa com relogio adiantado`() {
        val dto = BlockStatusDto.from(now, snapshot(generatedAt = now + 60_000), true, false)
        assertEquals(0L, dto.snapshotAgeMs ?: -1L)
    }
}
