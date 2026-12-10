package dev.anderson.rotina.bridge

import android.app.KeyguardManager
import android.content.Context
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import dev.anderson.rotina.blocking.BlockingRuntime
import dev.anderson.rotina.permissions.PermissionStatus
import dev.anderson.rotina.permissions.SettingsLinks
import dev.anderson.rotina.policy.SnapshotStore
import java.util.concurrent.Executors

class RoutineModule(reactContext: ReactApplicationContext) : NativeRoutineSpec(reactContext) {
    private val store = SnapshotStore(reactContext.filesDir)
    private val catalog = PackageCatalog(reactContext)
    private val icons = PackageIcons(reactContext)
    private val worker = Executors.newSingleThreadExecutor()

    override fun getBlockStatus(promise: Promise) = guard(promise, "E_STATUS") {
        val now = System.currentTimeMillis()
        val snapshot = store.peek()
        val dto = BlockStatusDto.from(
            nowMs = now,
            snapshot = snapshot,
            accessibilityEnabled = PermissionStatus.isAccessibilityEnabled(reactApplicationContext),
            overlayActive = BlockingRuntime.overlayActive,
        )
        promise.resolve(dto.toWritableMap())
    }

    override fun getPermissionStatus(promise: Promise) = guard(promise, "E_PERMISSIONS") {
        promise.resolve(PermissionStatus.read(reactApplicationContext).toWritableMap())
    }

    override fun listInstalledApps(promise: Promise) = async(promise, "E_APPS") {
        val array = Arguments.createArray()
        catalog.listInstalledApps().forEach { array.pushMap(it.toWritableMap()) }
        promise.resolve(array)
    }

    override fun getAppIcon(packageName: String, promise: Promise) =
        async(promise, "E_ICON") { promise.resolve(icons.base64(packageName)) }

    override fun writePolicySnapshot(json: String, promise: Promise) {
        if (store.write(json)) {
            promise.resolve(null)
        } else {
            promise.reject("E_SNAPSHOT", "Snapshot inválido ou schema incompatível")
        }
    }

    override fun isDeviceSecure(promise: Promise) = guard(promise, "E_KEYGUARD") {
        val keyguard = reactApplicationContext
            .getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
        promise.resolve(keyguard.isDeviceSecure)
    }

    override fun openAccessibilitySettings(promise: Promise) =
        openSettings(SettingsLinks.Target.ACCESSIBILITY, promise)

    override fun openNotificationSettings(promise: Promise) =
        openSettings(SettingsLinks.Target.NOTIFICATIONS, promise)

    override fun openExactAlarmSettings(promise: Promise) =
        openSettings(SettingsLinks.Target.EXACT_ALARM, promise)

    override fun openBatterySettings(promise: Promise) =
        openSettings(SettingsLinks.Target.BATTERY, promise)

    override fun openAutostartSettings(promise: Promise) =
        openSettings(SettingsLinks.Target.AUTOSTART, promise)

    override fun openAppDetails(promise: Promise) =
        openSettings(SettingsLinks.Target.APP_DETAILS, promise)

    private fun openSettings(target: SettingsLinks.Target, promise: Promise) {
        if (SettingsLinks.open(reactApplicationContext, target)) {
            promise.resolve(null)
        } else {
            promise.reject("E_SETTINGS", "Tela de configurações indisponível")
        }
    }

    private fun async(promise: Promise, code: String, block: () -> Unit) {
        worker.execute { guard(promise, code, block) }
    }

    private fun guard(promise: Promise, code: String, block: () -> Unit) {
        runCatching(block).onFailure { promise.reject(code, "Falha na ponte nativa", it) }
    }

    companion object {
        const val NAME = "Routine"
    }
}
