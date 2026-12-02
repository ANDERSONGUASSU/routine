package dev.anderson.rotina.policy

import dev.anderson.rotina.BuildConfig
import dev.anderson.rotina.policy.NativeAllowlist
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class PolicyEngineTest {
    private val now = 1_700_000_000_000L

    private fun instance(pending: Int = 2, start: Long = now - 3_600_000, end: Long = now + 3_600_000) =
        RoutineInstance("ri_1", "r_1", "Manhã", start, end, true, 5, pending, listOf("A", "B"), "msg")

    private fun snapshot(
        allow: Set<String> = setOf("dev.anderson.rotina"),
        blocked: Set<String> = setOf("com.instagram.android"),
        pausedUntil: Long? = null,
        instances: List<RoutineInstance> = listOf(instance()),
        generatedAt: Long = now, schema: Int = 1,
    ) = PolicySnapshot(schema, generatedAt, "America/Sao_Paulo", pausedUntil, allow, blocked, "2026-12-01", instances)

    @Test fun `deve permitir quando pacote na allowlist mesmo com rotina ativa`() {
        val d = PolicyEngine.evaluate(now, "dev.anderson.rotina", snapshot(allow = setOf("dev.anderson.rotina", "com.instagram.android")))
        assertTrue(d is Decision.Allow)
    }
    @Test fun `deve permitir quando pacote fora de blockedPackages`() {
        assertTrue(PolicyEngine.evaluate(now, "com.example.other", snapshot()) is Decision.Allow)
    }
    @Test fun `deve permitir quando pausa ativa`() {
        assertEquals(Decision.AllowReason(Decision.Reason.PAUSED), PolicyEngine.evaluate(now, "com.instagram.android", snapshot(pausedUntil = now + 60_000)))
    }
    @Test fun `deve bloquear quando pausa expirou e rotina tem pendencia`() {
        assertTrue(PolicyEngine.evaluate(now, "com.instagram.android", snapshot(pausedUntil = now - 1)) is Decision.Block)
    }
    @Test fun `deve permitir quando sem rotina ativa`() {
        val gap = instance().copy(start = now + 60_000, end = now + 120_000)
        assertEquals(Decision.AllowReason(Decision.Reason.NO_ROUTINE), PolicyEngine.evaluate(now, "com.instagram.android", snapshot(instances = listOf(gap))))
    }
    @Test fun `deve bloquear quando rotina ativa com requiredPending maior que zero`() {
        val d = PolicyEngine.evaluate(now, "com.instagram.android", snapshot())
        assertTrue(d is Decision.Block && d.instance.requiredPending == 2)
    }
    @Test fun `deve permitir quando rotina ativa mas requiredPending e zero`() {
        assertEquals(Decision.AllowReason(Decision.Reason.ALL_REQUIRED_DONE), PolicyEngine.evaluate(now, "com.instagram.android", snapshot(instances = listOf(instance(pending = 0)))))
    }
    @Test fun `deve permitir fail-open quando snapshot e nulo`() {
        assertTrue(PolicyEngine.evaluate(now, "com.instagram.android", null) is Decision.Allow)
    }
    @Test fun `deve permitir fail-open quando snapshot velho mais de 24h`() {
        val old = snapshot(generatedAt = now - 24L * 60 * 60 * 1000 - 1)
        assertTrue(PolicyEngine.evaluate(now, "com.instagram.android", old) is Decision.Allow)
    }
    @Test fun `deve permitir fail-open quando schemaVersion invalido`() {
        assertTrue(PolicyEngine.evaluate(now, "com.instagram.android", snapshot(schema = 2)) is Decision.Allow)
    }
    @Test fun `deve permitir allowlist nativa mesmo com snapshot nulo`() {
        assertTrue(PolicyEngine.evaluate(now, "com.android.systemui", null) is Decision.Allow)
    }
    @Test fun `deve permitir allowlist nativa mesmo com schema invalido`() {
        assertTrue(PolicyEngine.evaluate(now, "com.miui.securitycenter", snapshot(schema = 99)) is Decision.Allow)
    }
    @Test fun `deve identificar o proprio app na allowlist nativa quando pacote for o applicationId`() {
        assertEquals("dev.anderson.rotina", BuildConfig.APPLICATION_ID)
        assertTrue(NativeAllowlist.isAlwaysAllowed(BuildConfig.APPLICATION_ID))
        assertTrue(NativeAllowlist.isOverlayTransient(BuildConfig.APPLICATION_ID))
        assertTrue(PolicyEngine.evaluate(now, BuildConfig.APPLICATION_ID, null) is Decision.Allow)
    }
    @Test fun `deve bloquear quando janela cruza meia-noite e now apos inicio`() {
        val night = instance(start = now - 1_000, end = now - 2_000)
        assertTrue(PolicyEngine.evaluate(now, "com.instagram.android", snapshot(instances = listOf(night))) is Decision.Block)
    }
    @Test fun `deve permitir fail-open quando relogio adiantado alem do skew`() {
        val future = snapshot(generatedAt = now + 6L * 60 * 1000)
        assertTrue(PolicyEngine.evaluate(now, "com.instagram.android", future) is Decision.Allow)
    }
    @Test fun `deve parsear tomorrowInstances e concatenar`() {
        val raw = """{"schemaVersion":1,"generatedAt":$now,"timezone":"UTC","pausedUntil":null,
            "allowlist":["dev.anderson.rotina"],"blockedPackages":["com.instagram.android"],"today":"2026-12-01",
            "instances":[],"tomorrowInstances":[{"id":"ri_t","routineId":"r1","name":"N","start":1,"end":2,
            "blocking":true,"requiredTotal":1,"requiredPending":1,"pendingTitles":["T"],"message":"m"}]}"""
        val parsed = SnapshotParser.parse(raw)
        assertEquals(1, parsed?.instances?.size)
        assertEquals("ri_t", parsed?.instances?.first()?.id)
    }
}
