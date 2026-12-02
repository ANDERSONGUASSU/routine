package dev.anderson.rotina.blocking

import android.accessibilityservice.AccessibilityService
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import dev.anderson.rotina.BuildConfig
import dev.anderson.rotina.policy.Decision
import dev.anderson.rotina.policy.NativeAllowlist
import dev.anderson.rotina.policy.PolicyEngine
import dev.anderson.rotina.policy.SnapshotStore

class BlockAccessibilityService : AccessibilityService() {
    private var store: SnapshotStore? = null
    private var overlay: OverlayController? = null
    private var currentBlockedPkg: String? = null

    override fun onServiceConnected() {
        super.onServiceConnected()
        store = SnapshotStore(filesDir, BuildConfig.DEBUG)
        overlay = OverlayController(this) { performGlobalAction(GLOBAL_ACTION_HOME) }
        Log.i(TAG, "BlockAccessibilityService connected")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        val pkg = packageForEvent(event) ?: return
        if (NativeAllowlist.isOverlayTransient(pkg)) return
        val now = System.currentTimeMillis()
        val snapshot = store?.read(now)
        val decision = PolicyEngine.evaluate(now, pkg, snapshot)
        applyDecision(pkg, decision)
    }

    private fun packageForEvent(event: AccessibilityEvent?): String? {
        val type = event?.eventType ?: return null
        if (type != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED &&
            type != AccessibilityEvent.TYPE_WINDOWS_CHANGED
        ) return null
        return event.packageName?.toString()?.takeIf { it.isNotBlank() }
    }

    private fun applyDecision(pkg: String, decision: Decision) {
        when (decision) {
            is Decision.Block -> {
                if (pkg == currentBlockedPkg) return
                currentBlockedPkg = pkg
                overlay?.show(decision.instance)
            }
            else -> {
                currentBlockedPkg = null
                overlay?.hide()
            }
        }
    }

    override fun onInterrupt() { clearOverlay() }

    override fun onUnbind(intent: android.content.Intent?): Boolean {
        clearOverlay()
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        clearOverlay()
        overlay = null
        super.onDestroy()
    }

    private fun clearOverlay() {
        currentBlockedPkg = null
        overlay?.hide()
    }

    companion object {
        private const val TAG = "RotinaBlockService"
    }
}
