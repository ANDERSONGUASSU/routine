package dev.anderson.rotina.policy

sealed class Decision {
    data object Allow : Decision()
    data class AllowReason(val reason: Reason) : Decision()
    data class Block(val instance: RoutineInstance) : Decision()

    enum class Reason { PAUSED, NO_ROUTINE, ALL_REQUIRED_DONE }
}
