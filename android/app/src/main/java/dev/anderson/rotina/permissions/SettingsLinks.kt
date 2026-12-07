package dev.anderson.rotina.permissions

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings

object SettingsLinks {
    enum class Target { ACCESSIBILITY, NOTIFICATIONS, EXACT_ALARM, BATTERY, AUTOSTART, APP_DETAILS }

    fun open(context: Context, target: Target): Boolean =
        candidates(context, target).any { start(context, it) }

    private fun candidates(context: Context, target: Target): List<Intent> {
        val primary = when (target) {
            Target.ACCESSIBILITY -> listOf(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            Target.NOTIFICATIONS -> notificationIntents(context)
            Target.EXACT_ALARM -> exactAlarmIntents(context)
            Target.BATTERY -> batteryIntents(context)
            Target.AUTOSTART -> listOf(autostartIntent())
            Target.APP_DETAILS -> emptyList()
        }
        return primary + appDetails(context)
    }

    private fun notificationIntents(context: Context): List<Intent> = listOf(
        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
            .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName),
    )

    private fun exactAlarmIntents(context: Context): List<Intent> =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            listOf(
                Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM)
                    .setData(packageUri(context)),
            )
        } else {
            emptyList()
        }

    private fun batteryIntents(context: Context): List<Intent> = listOf(
        Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
            .setData(packageUri(context)),
        Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
    )

    private fun autostartIntent(): Intent = Intent().setComponent(
        ComponentName(
            "com.miui.securitycenter",
            "com.miui.permcenter.autostart.AutoStartManagementActivity",
        ),
    )

    private fun appDetails(context: Context): Intent =
        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).setData(packageUri(context))

    private fun packageUri(context: Context): Uri = Uri.parse("package:${context.packageName}")

    private fun start(context: Context, intent: Intent): Boolean = runCatching {
        context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }.isSuccess
}
