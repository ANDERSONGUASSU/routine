package dev.anderson.rotina.notifications

internal object TimeChangeActions {
    const val TIME_SET = "android.intent.action.TIME_SET"
    const val TIMEZONE_CHANGED = "android.intent.action.TIMEZONE_CHANGED"

    fun supports(action: String?): Boolean =
        action == TIME_SET || action == TIMEZONE_CHANGED
}