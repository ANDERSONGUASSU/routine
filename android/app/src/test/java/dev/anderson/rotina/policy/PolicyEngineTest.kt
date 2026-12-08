package dev.anderson.rotina.policy

import dev.anderson.rotina.BuildConfig
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class PolicyEngineTest {
    private val now = 1_700_000_000_000L

    private fun segment(
        pending: Int = 2,
        start: Long = now - 3_600_000,
        end: Long = now + 3_600_000,
        packages: Set<String> = setOf("com.instagram.android"),
        instanceId: String = "ri_1",
    ) = PolicySegment(
        start, end, instanceId, "r_1", "Manhã", 5, pending,
        listOf("A", "B"), "msg", packages,
    )

    private fun snapshot(
        allow: Set<String> = emptySet(),
        pausedUntil: Long? = null,
        segments: List<PolicySegment> = listOf(segment()),
        generatedAt: Long = now,
        schema: Int = PolicySnapshot.SCHEMA_VERSION,
    ) = PolicySnapshot(
        schema, generatedAt, "America/Sao_Paulo", now + 36 * 3_600_000,
        pausedUntil, allow, segments,
    )

    @Test fun `deve permitir quando pacote na allowlist nativa`() {
        assertEquals(
            Decision.Allow(Decision.Reason.ALLOWLIST),
            PolicyEngine.evaluate(now, "dev.anderson.rotina", snapshot()),
        )
    }

    @Test fun `deve permitir fail-open quando snapshot e nulo`() {
        assertEquals(
            Decision.Allow(Decision.Reason.FAIL_OPEN),
            PolicyEngine.evaluate(now, "com.instagram.android", null),
        )
    }

    @Test fun `deve permitir fail-open quando schema invalido`() {
        assertEquals(
            Decision.Allow(Decision.Reason.FAIL_OPEN),
            PolicyEngine.evaluate(now, "com.instagram.android", snapshot(schema = 1)),
        )
    }

    @Test fun `deve permitir quando snapshot velho`() {
        val old = snapshot(generatedAt = now - 24L * 60 * 60 * 1000 - 1)
        assertEquals(
            Decision.Allow(Decision.Reason.STALE),
            PolicyEngine.evaluate(now, "com.instagram.android", old),
        )
    }

    @Test fun `deve permitir quando excecao do usuario`() {
        assertEquals(
            Decision.Allow(Decision.Reason.EXCEPTION),
            PolicyEngine.evaluate(
                now, "com.instagram.android",
                snapshot(allow = setOf("com.instagram.android")),
            ),
        )
    }

    @Test fun `deve permitir quando pausa ativa`() {
        assertEquals(
            Decision.Allow(Decision.Reason.PAUSED),
            PolicyEngine.evaluate(
                now, "com.instagram.android",
                snapshot(pausedUntil = now + 60_000),
            ),
        )
    }

    @Test fun `deve bloquear quando pausa expirou e ha pendencia`() {
        assertTrue(
            PolicyEngine.evaluate(
                now, "com.instagram.android",
                snapshot(pausedUntil = now - 1),
            ) is Decision.Block,
        )
    }

    @Test fun `deve permitir quando sem segmento ativo`() {
        val gap = segment(start = now + 60_000, end = now + 120_000)
        assertEquals(
            Decision.Allow(Decision.Reason.NO_ACTIVE_SEGMENT),
            PolicyEngine.evaluate(
                now, "com.instagram.android",
                snapshot(segments = listOf(gap)),
            ),
        )
    }

    @Test fun `deve permitir quando pacote nao selecionado`() {
        assertEquals(
            Decision.Allow(Decision.Reason.NOT_SELECTED),
            PolicyEngine.evaluate(now, "com.example.other", snapshot()),
        )
    }

    @Test fun `deve bloquear quando ha pendencia obrigatoria`() {
        val d = PolicyEngine.evaluate(now, "com.instagram.android", snapshot())
        assertTrue(d is Decision.Block && d.segment.requiredPending == 2)
    }

    @Test fun `deve permitir quando todas as obrigatorias estao concluidas`() {
        assertEquals(
            Decision.Allow(Decision.Reason.ALL_REQUIRED_DONE),
            PolicyEngine.evaluate(
                now, "com.instagram.android",
                snapshot(segments = listOf(segment(pending = 0))),
            ),
        )
    }

    @Test fun `deve bloquear pelo segmento com pendencia de menor inicio`() {
        val earlier = segment(
            start = now - 7_200_000, end = now + 3_600_000,
            instanceId = "ri_earlier",
        )
        val later = segment(
            start = now - 3_600_000, end = now + 3_600_000,
            instanceId = "ri_later",
        )
        val d = PolicyEngine.evaluate(
            now, "com.instagram.android", snapshot(segments = listOf(later, earlier)),
        )
        assertTrue(d is Decision.Block && d.segment.instanceId == "ri_earlier")
    }

    @Test fun `deve identificar o proprio app na allowlist nativa`() {
        assertEquals("dev.anderson.rotina", BuildConfig.APPLICATION_ID)
        assertEquals(
            Decision.Allow(Decision.Reason.ALLOWLIST),
            PolicyEngine.evaluate(now, BuildConfig.APPLICATION_ID, null),
        )
    }
}
