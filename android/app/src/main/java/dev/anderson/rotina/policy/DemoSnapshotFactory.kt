package dev.anderson.rotina.policy

import org.json.JSONArray
import org.json.JSONObject

object DemoSnapshotFactory {
    fun create(nowMs: Long): String {
        val o = JSONObject()
        o.put("schemaVersion", 1)
        o.put("generatedAt", nowMs)
        o.put("timezone", "America/Sao_Paulo")
        o.put("pausedUntil", JSONObject.NULL)
        o.put("allowlist", JSONArray(ALLOWLIST))
        o.put("blockedPackages", JSONArray(BLOCKED))
        o.put("today", "2026-12-01")
        o.put("instances", JSONArray().put(demoInstance(nowMs)))
        return o.toString()
    }

    private fun demoInstance(nowMs: Long): JSONObject = JSONObject().apply {
        put("id", "ri_demo")
        put("routineId", "r_manha")
        put("name", "Manhã")
        put("start", nowMs - 3_600_000L)
        put("end", nowMs + 6 * 3_600_000L)
        put("blocking", true)
        put("requiredTotal", 5)
        put("requiredPending", 2)
        put("pendingTitles", JSONArray(listOf("Estudar 30 min", "Organizar quarto")))
        put("message", "Você ainda tem responsabilidades para concluir!")
    }

    private val BLOCKED = listOf(
        "com.instagram.android",
        "com.google.android.youtube",
        "com.whatsapp",
    )

    private val ALLOWLIST = listOf(
        "dev.anderson.rotina",
        "com.android.systemui",
        "com.mi.android.globallauncher",
        "com.android.settings",
        "com.android.dialer",
        "com.google.android.dialer",
        "com.android.emergency",
        "com.google.android.permissioncontroller",
        "com.android.permissioncontroller",
        "com.android.packageinstaller",
        "com.google.android.packageinstaller",
        "com.miui.securitycenter",
        "com.google.android.inputmethod.latin",
        "com.sohu.inputmethod.sogou.xiaomi",
        "com.baidu.input_miui",
    )
}
