package dev.anderson.rotina.bridge

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import dev.anderson.rotina.policy.PolicySnapshot

data class BlockStatusDto(
    val accessibilityEnabled: Boolean,
    val overlayActive: Boolean,
    val pausedUntil: Long?,
    val pauseActive: Boolean,
    val snapshotAgeMs: Long?,
    val snapshotStale: Boolean,
    val snapshotPresent: Boolean,
) {
    fun toWritableMap(): WritableMap = Arguments.createMap().apply {
        putBoolean("accessibilityEnabled", accessibilityEnabled)
        putBoolean("overlayActive", overlayActive)
        putNullableLong("pausedUntil", pausedUntil)
        putBoolean("pauseActive", pauseActive)
        putNullableLong("snapshotAgeMs", snapshotAgeMs)
        putBoolean("snapshotStale", snapshotStale)
        putBoolean("snapshotPresent", snapshotPresent)
    }

    companion object {
        fun from(
            nowMs: Long,
            snapshot: PolicySnapshot?,
            accessibilityEnabled: Boolean,
            overlayActive: Boolean,
        ): BlockStatusDto {
            val pausedUntil = snapshot?.pausedUntil
            return BlockStatusDto(
                accessibilityEnabled = accessibilityEnabled,
                overlayActive = overlayActive,
                pausedUntil = pausedUntil,
                pauseActive = pausedUntil != null && nowMs < pausedUntil,
                snapshotAgeMs = snapshot?.let { (nowMs - it.generatedAt).coerceAtLeast(0) },
                snapshotStale = snapshot == null || snapshot.isStale(nowMs),
                snapshotPresent = snapshot != null,
            )
        }
    }
}

data class PermissionStatusDto(
    val accessibilityEnabled: Boolean,
    val notificationsEnabled: Boolean,
    val exactAlarmEnabled: Boolean,
    val batteryOptimizationIgnored: Boolean,
    val usageAccessGranted: Boolean,
) {
    fun toWritableMap(): WritableMap = Arguments.createMap().apply {
        putBoolean("accessibilityEnabled", accessibilityEnabled)
        putBoolean("notificationsEnabled", notificationsEnabled)
        putBoolean("exactAlarmEnabled", exactAlarmEnabled)
        putBoolean("batteryOptimizationIgnored", batteryOptimizationIgnored)
        putBoolean("usageAccessGranted", usageAccessGranted)
    }
}

private fun WritableMap.putNullableLong(key: String, value: Long?) {
    if (value == null) putNull(key) else putDouble(key, value.toDouble())
}
