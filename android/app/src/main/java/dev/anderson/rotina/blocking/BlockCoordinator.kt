package dev.anderson.rotina.blocking

import dev.anderson.rotina.policy.Decision
import dev.anderson.rotina.policy.PolicyEngine
import dev.anderson.rotina.policy.PolicySegment
import dev.anderson.rotina.policy.PolicySnapshot

class BlockCoordinator(private val overlay: BlockOverlay) {
    var foregroundPackage: String? = null
        private set
    var blockedPackage: String? = null
        private set
    private var shownSegment: PolicySegment? = null

    fun onForeground(pkg: String?, now: Long, snapshot: PolicySnapshot?) {
        if (pkg == null) return
        foregroundPackage = pkg
        evaluate(now, snapshot)
    }

    fun refresh(now: Long, snapshot: PolicySnapshot?) {
        if (foregroundPackage != null) evaluate(now, snapshot)
    }

    fun clear() {
        foregroundPackage = null
        blockedPackage = null
        shownSegment = null
        overlay.hide()
    }

    private fun evaluate(now: Long, snapshot: PolicySnapshot?) {
        val pkg = foregroundPackage ?: return
        when (val decision = PolicyEngine.evaluate(now, pkg, snapshot)) {
            is Decision.Block -> showOrUpdate(pkg, decision.segment)
            is Decision.Allow -> hideIfBlocked()
        }
    }

    private fun showOrUpdate(pkg: String, segment: PolicySegment) {
        if (pkg != blockedPackage || !overlay.isVisible) {
            blockedPackage = pkg
            shownSegment = segment
            overlay.show(segment)
            return
        }
        if (segment != shownSegment) {
            shownSegment = segment
            overlay.update(segment)
        }
    }

    private fun hideIfBlocked() {
        if (blockedPackage == null) return
        blockedPackage = null
        shownSegment = null
        overlay.hide()
    }
}
