package dev.anderson.rotina.policy

object PolicyEngine {
    fun evaluate(nowMs: Long, pkg: String, snapshot: PolicySnapshot?): Decision {
        if (NativeAllowlist.isAlwaysAllowed(pkg)) return Decision.Allow
        if (snapshot == null) return Decision.Allow
        if (snapshot.schemaVersion != PolicySnapshot.SCHEMA_VERSION) return Decision.Allow
        if (snapshot.isStale(nowMs)) return Decision.Allow
        if (pkg in snapshot.allowlist) return Decision.Allow
        if (pkg !in snapshot.blockedPackages) return Decision.Allow
        val pausedUntil = snapshot.pausedUntil
        if (pausedUntil != null && nowMs < pausedUntil) {
            return Decision.AllowReason(Decision.Reason.PAUSED)
        }
        val active = snapshot.instances.filter { it.blocking && isActive(nowMs, it) }
        if (active.isEmpty()) return Decision.AllowReason(Decision.Reason.NO_ROUTINE)
        val worst = active.firstOrNull { it.requiredPending > 0 }
            ?: return Decision.AllowReason(Decision.Reason.ALL_REQUIRED_DONE)
        return Decision.Block(worst)
    }

    private fun isActive(nowMs: Long, i: RoutineInstance): Boolean =
        if (i.start <= i.end) nowMs in i.start until i.end else (nowMs >= i.start || nowMs < i.end)
}
