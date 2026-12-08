package dev.anderson.rotina.policy

data class PolicySegment(
    val start: Long,
    val end: Long,
    val instanceId: String,
    val routineId: String,
    val routineName: String,
    val requiredTotal: Int,
    val requiredPending: Int,
    val pendingTitles: List<String>,
    val message: String,
    val packages: Set<String>,
)

data class PolicySnapshot(
    val schemaVersion: Int,
    val generatedAt: Long,
    val timezone: String,
    val horizonEnd: Long,
    val pausedUntil: Long?,
    val allowlist: Set<String>,
    val segments: List<PolicySegment>,
) {
    fun isStale(nowMs: Long): Boolean =
        nowMs - generatedAt > MAX_AGE_MS || generatedAt > nowMs + CLOCK_SKEW_MS

    companion object {
        const val SCHEMA_VERSION = 2
        const val MAX_AGE_MS = 24L * 60 * 60 * 1000
        const val CLOCK_SKEW_MS = 5L * 60 * 1000
        const val DEFAULT_HORIZON_MS = 36L * 60 * 60 * 1000
    }
}
