package dev.anderson.rotina.policy

data class RoutineInstance(
    val id: String,
    val routineId: String,
    val name: String,
    val start: Long,
    val end: Long,
    val blocking: Boolean,
    val requiredTotal: Int,
    val requiredPending: Int,
    val pendingTitles: List<String>,
    val message: String,
)

data class PolicySnapshot(
    val schemaVersion: Int,
    val generatedAt: Long,
    val timezone: String,
    val pausedUntil: Long?,
    val allowlist: Set<String>,
    val blockedPackages: Set<String>,
    val today: String,
    val instances: List<RoutineInstance>,
) {
    fun isStale(nowMs: Long): Boolean =
        nowMs - generatedAt > MAX_AGE_MS || generatedAt > nowMs + CLOCK_SKEW_MS

    companion object {
        const val SCHEMA_VERSION = 1
        const val MAX_AGE_MS = 24L * 60 * 60 * 1000
        const val CLOCK_SKEW_MS = 5L * 60 * 1000
    }
}
