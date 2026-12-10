package dev.anderson.rotina.watchdog

import android.content.Context
import dev.anderson.rotina.permissions.PermissionStatus
import dev.anderson.rotina.policy.SnapshotStore

object HealthCheck {
    fun reconcileAccessibility(context: Context) {
        val enabled = PermissionStatus.isAccessibilityEnabled(context)
        if (enabled) {
            HealthNotification.cancelAccessibility(context)
            return
        }
        val configured = runCatching { SnapshotStore(context.filesDir).peek() != null }
            .getOrDefault(false)
        if (configured) {
            HealthNotification.notifyAccessibilityDisabled(context)
        }
    }
}
