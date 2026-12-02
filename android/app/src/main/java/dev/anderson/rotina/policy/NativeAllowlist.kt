package dev.anderson.rotina.policy

object NativeAllowlist {
    private val ALWAYS_ALLOWED = setOf(
        "dev.anderson.rotina",
        "com.android.systemui",
        "com.mi.android.globallauncher",
        "com.android.settings",
        "com.xiaomi.misettings",
        "com.android.phone",
        "com.android.server.telecom",
        "com.android.dialer",
        "com.google.android.dialer",
        "com.android.emergency",
        "com.google.android.permissioncontroller",
        "com.android.permissioncontroller",
        "com.android.packageinstaller",
        "com.google.android.packageinstaller",
        "com.miui.global.packageinstaller",
        "com.miui.securitycenter",
        "com.miui.securitycore",
        "com.lbe.security.miui",
        "com.google.android.inputmethod.latin",
        "com.sohu.inputmethod.sogou.xiaomi",
        "com.baidu.input_miui",
        "com.iflytek.inputmethod.miui",
    )

    private val OVERLAY_TRANSIENT = setOf(
        "dev.anderson.rotina",
        "com.android.systemui",
        "com.google.android.permissioncontroller",
        "com.android.permissioncontroller",
        "com.android.packageinstaller",
        "com.google.android.packageinstaller",
        "com.miui.global.packageinstaller",
        "com.google.android.inputmethod.latin",
        "com.sohu.inputmethod.sogou.xiaomi",
        "com.baidu.input_miui",
        "com.iflytek.inputmethod.miui",
        "com.miui.securitycenter",
        "com.miui.securitycore",
        "com.lbe.security.miui",
        "com.android.phone",
        "com.android.server.telecom",
        "com.android.dialer",
        "com.google.android.dialer",
        "com.android.emergency",
    )

    fun isAlwaysAllowed(pkg: String): Boolean = pkg in ALWAYS_ALLOWED

    fun isOverlayTransient(pkg: String): Boolean =
        pkg in OVERLAY_TRANSIENT || pkg.contains("systemui", ignoreCase = true)
}
