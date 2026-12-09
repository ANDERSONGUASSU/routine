package dev.anderson.rotina.blocking

import dev.anderson.rotina.policy.NativeAllowlist

class ForegroundTracker {
    var current: String? = null
        private set

    fun onWindowState(pkg: String?): String? {
        val candidate = pkg?.takeIf { it.isNotBlank() } ?: return null
        if (NativeAllowlist.isOverlayTransient(candidate)) return null
        current = candidate
        return candidate
    }

    fun clear() {
        current = null
    }
}
