package dev.anderson.rotina.permissions

import android.accessibilityservice.AccessibilityServiceInfo
import android.app.AlarmManager
import android.app.AppOpsManager
import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import android.os.PowerManager
import android.os.Process
import android.view.accessibility.AccessibilityManager
import dev.anderson.rotina.blocking.BlockAccessibilityService
import dev.anderson.rotina.bridge.PermissionStatusDto

object PermissionStatus {
    fun read(context: Context): PermissionStatusDto = PermissionStatusDto(
        accessibilityEnabled = isAccessibilityEnabled(context),
        notificationsEnabled = isNotificationsEnabled(context),
        exactAlarmEnabled = isExactAlarmEnabled(context),
        batteryOptimizationIgnored = isBatteryIgnored(context),
        usageAccessGranted = isUsageGranted(context),
    )

    fun isAccessibilityEnabled(context: Context): Boolean {
        val manager = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
            ?: return false
        val target = ComponentName(context, BlockAccessibilityService::class.java)
        return manager.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
            .any { info ->
                val service = info.resolveInfo.serviceInfo
                service.packageName == target.packageName && service.name == target.className
            }
    }

    private fun isNotificationsEnabled(context: Context): Boolean =
        (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager)
            .areNotificationsEnabled()

    private fun isExactAlarmEnabled(context: Context): Boolean =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            (context.getSystemService(Context.ALARM_SERVICE) as AlarmManager).canScheduleExactAlarms()
        } else {
            true
        }

    private fun isBatteryIgnored(context: Context): Boolean =
        (context.getSystemService(Context.POWER_SERVICE) as PowerManager)
            .isIgnoringBatteryOptimizations(context.packageName)

    private fun isUsageGranted(context: Context): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        return appOps.unsafeCheckOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            context.packageName,
        ) == AppOpsManager.MODE_ALLOWED
    }
}
