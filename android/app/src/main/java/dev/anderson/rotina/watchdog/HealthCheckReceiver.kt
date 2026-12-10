package dev.anderson.rotina.watchdog

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class HealthCheckReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (HealthActions.shouldReconcile(intent?.action)) {
            HealthCheck.reconcileAccessibility(context)
        }
    }
}
