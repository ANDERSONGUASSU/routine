package dev.anderson.rotina.bridge

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import java.text.Collator
import java.util.Locale

data class InstalledAppDto(
    val packageName: String,
    val label: String,
    val isSystem: Boolean,
) {
    fun toWritableMap(): WritableMap = Arguments.createMap().apply {
        putString("packageName", packageName)
        putString("label", label)
        putBoolean("isSystem", isSystem)
    }
}

class PackageCatalog(private val context: Context) {
    fun listInstalledApps(): List<InstalledAppDto> {
        val pm = context.packageManager
        val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolves = query(pm, intent)
        val own = context.packageName
        val collator = Collator.getInstance(Locale("pt", "BR")).apply { strength = Collator.PRIMARY }
        return resolves.asSequence()
            .mapNotNull { it.activityInfo?.packageName }
            .distinct()
            .filter { it != own }
            .mapNotNull { pkg -> toDto(pm, pkg) }
            .sortedWith(compareBy(collator) { it.label })
            .toList()
    }

    private fun query(pm: PackageManager, intent: Intent) =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(intent, PackageManager.ResolveInfoFlags.of(0))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(intent, 0)
        }

    private fun toDto(pm: PackageManager, pkg: String): InstalledAppDto? = runCatching {
        val app = pm.getApplicationInfo(pkg, 0)
        val label = pm.getApplicationLabel(app).toString().ifBlank { pkg }
        val isSystem = app.flags and ApplicationInfo.FLAG_SYSTEM != 0
        InstalledAppDto(pkg, label, isSystem)
    }.getOrNull()
}
