package dev.anderson.rotina.blocking

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import dev.anderson.rotina.policy.SnapshotStore
import dev.anderson.rotina.watchdog.HealthNotification

class BlockAccessibilityService : AccessibilityService() {
    private var store: SnapshotStore? = null
    private var overlay: OverlayController? = null
    private var coordinator: BlockCoordinator? = null
    private val tracker = ForegroundTracker()
    private var watcher: SnapshotWatcher? = null
    private var resolver: ForegroundResolver? = null

    override fun onServiceConnected() {
        super.onServiceConnected()
        store = SnapshotStore(filesDir)
        overlay = OverlayController(
            context = this,
            onBackToHome = {
                clearOverlay()
                performGlobalAction(GLOBAL_ACTION_HOME)
            },
            onOpenRotina = { clearOverlay() },
        )
        coordinator = BlockCoordinator(overlay!!)
        resolver = ForegroundResolver(this)
        watcher = SnapshotWatcher(this) { refresh(invalidate = true) }
        seedForeground()
        HealthNotification.cancelAccessibility(this)
        Log.i(TAG, "BlockAccessibilityService connected")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        when (event?.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> onWindowState(event)
            AccessibilityEvent.TYPE_WINDOWS_CHANGED -> refresh()
        }
    }

    private fun onWindowState(event: AccessibilityEvent) {
        val pkg = event.packageName?.toString()?.takeIf { it.isNotBlank() } ?: return
        tracker.onWindowState(pkg)?.let { foreground(it) }
    }

    private fun seedForeground() {
        val now = System.currentTimeMillis()
        resolver?.resolve(now)?.let { pkg ->
            tracker.onWindowState(pkg)?.let { foreground(it) }
        }
    }

    private fun foreground(pkg: String) {
        coordinator?.onForeground(pkg, System.currentTimeMillis(), store?.read())
        syncWatcher()
    }

    private fun refresh(invalidate: Boolean = false) {
        if (invalidate) store?.invalidate()
        coordinator?.refresh(System.currentTimeMillis(), store?.read())
        syncWatcher()
    }

    private fun syncWatcher() {
        watcher?.setActive(BlockingRuntime.overlayActive)
    }

    override fun onInterrupt() = clearOverlay()

    override fun onUnbind(intent: Intent?): Boolean {
        clearOverlay()
        dev.anderson.rotina.watchdog.HealthCheck.reconcileAccessibility(this)
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        clearOverlay()
        watcher?.setActive(false)
        watcher = null
        overlay = null
        super.onDestroy()
    }

    private fun clearOverlay() {
        tracker.clear()
        coordinator?.clear()
        watcher?.setActive(false)
    }

    companion object {
        private const val TAG = "RotinaBlockService"
    }
}
