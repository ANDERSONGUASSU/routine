package dev.anderson.rotina.blocking

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.FileObserver
import android.os.Handler
import android.os.Looper
import android.util.Log
import dev.anderson.rotina.policy.SnapshotStore

class SnapshotWatcher(
    private val context: Context,
    private val onChanged: () -> Unit,
) {
    private val handler = Handler(Looper.getMainLooper())
    private var active = false
    private var observer: FileObserver? = null
    private var receiver: BroadcastReceiver? = null

    private val debounce = Runnable {
        if (active) runCatching { onChanged() }
    }
    private val poll = object : Runnable {
        override fun run() {
            if (!active) return
            runCatching { onChanged() }
            if (active) handler.postDelayed(this, POLL_MS)
        }
    }

    fun setActive(enabled: Boolean) {
        if (enabled == active) return
        active = enabled
        if (enabled) start() else stop()
    }

    private fun start() {
        observer = object : FileObserver(context.filesDir, MASK) {
            override fun onEvent(event: Int, path: String?) {
                if (path == SnapshotStore.FILE_NAME) schedule()
            }
        }.also { it.startWatching() }
        receiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                if (intent?.action == Intent.ACTION_SCREEN_ON) schedule()
            }
        }.also { register(it) }
        handler.postDelayed(poll, POLL_MS)
    }

    private fun stop() {
        handler.removeCallbacks(debounce)
        handler.removeCallbacks(poll)
        observer?.stopWatching()
        observer = null
        receiver?.let { runCatching { context.unregisterReceiver(it) } }
        receiver = null
    }

    private fun schedule() {
        handler.removeCallbacks(debounce)
        handler.postDelayed(debounce, DEBOUNCE_MS)
    }

    private fun register(receiver: BroadcastReceiver) {
        val filter = IntentFilter(Intent.ACTION_SCREEN_ON)
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                context.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
            } else {
                context.registerReceiver(receiver, filter)
            }
        }.onFailure { Log.w(TAG, "screen receiver failed", it) }
    }

    companion object {
        private const val TAG = "RotinaWatcher"
        private const val POLL_MS = 15_000L
        private const val DEBOUNCE_MS = 200L
        private const val MASK =
            FileObserver.MOVED_TO or FileObserver.CLOSE_WRITE or FileObserver.CREATE
    }
}
