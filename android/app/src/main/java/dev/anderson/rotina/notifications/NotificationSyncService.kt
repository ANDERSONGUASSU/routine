package dev.anderson.rotina.notifications

import android.content.Intent
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig

class NotificationSyncService : HeadlessJsTaskService() {
    override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
        val action = intent?.getStringExtra(EXTRA_ACTION)
        if (!TimeChangeActions.supports(action)) return null
        val data = Arguments.createMap().apply { putString("action", action) }
        return HeadlessJsTaskConfig(TASK_KEY, data, TASK_TIMEOUT_MS, false)
    }

    companion object {
        const val EXTRA_ACTION = "timeChangeAction"
        const val TASK_KEY = "RoutineTimeChangeSync"
        private const val TASK_TIMEOUT_MS = 60_000L
    }
}