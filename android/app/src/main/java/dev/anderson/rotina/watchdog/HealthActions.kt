package dev.anderson.rotina.watchdog

import android.content.Intent

object HealthActions {
    fun shouldReconcile(action: String?): Boolean = when (action) {
        Intent.ACTION_BOOT_COMPLETED,
        Intent.ACTION_MY_PACKAGE_REPLACED,
        Intent.ACTION_USER_PRESENT -> true
        else -> false
    }
}
