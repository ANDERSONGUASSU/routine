package dev.anderson.rotina.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.facebook.react.HeadlessJsTaskService

class TimeChangeReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action ?: return
        if (!TimeChangeActions.supports(action)) return
        HeadlessJsTaskService.acquireWakeLockNow(context)
        context.startService(
            Intent(context, NotificationSyncService::class.java)
                .putExtra(NotificationSyncService.EXTRA_ACTION, action),
        )
    }
}