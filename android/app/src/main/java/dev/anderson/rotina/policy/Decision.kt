package dev.anderson.rotina.policy

sealed class Decision {
    data class Allow(val reason: Reason) : Decision()
    data class Block(val segment: PolicySegment) : Decision()

    enum class Reason {
        ALLOWLIST,
        FAIL_OPEN,
        STALE,
        EXCEPTION,
        PAUSED,
        NO_ACTIVE_SEGMENT,
        NOT_SELECTED,
        ALL_REQUIRED_DONE,
    }
}
