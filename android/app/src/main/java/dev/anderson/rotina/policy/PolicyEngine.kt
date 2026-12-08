package dev.anderson.rotina.policy

object PolicyEngine {
    fun evaluate(nowMs: Long, pkg: String, snapshot: PolicySnapshot?): Decision {
        if (NativeAllowlist.isAlwaysAllowed(pkg)) {
            return Decision.Allow(Decision.Reason.ALLOWLIST)
        }
        if (snapshot == null || snapshot.schemaVersion != PolicySnapshot.SCHEMA_VERSION) {
            return Decision.Allow(Decision.Reason.FAIL_OPEN)
        }
        if (snapshot.isStale(nowMs)) return Decision.Allow(Decision.Reason.STALE)
        if (pkg in snapshot.allowlist) return Decision.Allow(Decision.Reason.EXCEPTION)
        val pausedUntil = snapshot.pausedUntil
        if (pausedUntil != null && nowMs < pausedUntil) {
            return Decision.Allow(Decision.Reason.PAUSED)
        }
        val active = snapshot.segments.filter { nowMs >= it.start && nowMs < it.end }
        if (active.isEmpty()) return Decision.Allow(Decision.Reason.NO_ACTIVE_SEGMENT)
        val matching = active.filter { pkg in it.packages }
        if (matching.isEmpty()) return Decision.Allow(Decision.Reason.NOT_SELECTED)
        val pending = matching.filter { it.requiredPending > 0 }
        val block = pending.minByOrNull { it.start } ?: return Decision.Allow(Decision.Reason.ALL_REQUIRED_DONE)
        return Decision.Block(block)
    }
}
