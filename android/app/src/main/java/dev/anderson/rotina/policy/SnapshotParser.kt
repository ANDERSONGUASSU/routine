package dev.anderson.rotina.policy

import org.json.JSONArray
import org.json.JSONObject

object SnapshotParser {
    fun parse(raw: String): PolicySnapshot? = runCatching {
        val o = JSONObject(raw)
        PolicySnapshot(
            schemaVersion = o.optInt("schemaVersion", -1),
            generatedAt = o.getLong("generatedAt"),
            timezone = o.optString("timezone", "UTC"),
            pausedUntil = if (o.isNull("pausedUntil")) null else o.getLong("pausedUntil"),
            allowlist = o.getJSONArray("allowlist").toStringSet(),
            blockedPackages = o.getJSONArray("blockedPackages").toStringSet(),
            today = o.optString("today", ""),
            instances = parseInstances(o.optJSONArray("instances")) +
                parseInstances(o.optJSONArray("tomorrowInstances")),
        )
    }.getOrNull()

    private fun parseInstances(arr: JSONArray?): List<RoutineInstance> {
        if (arr == null) return emptyList()
        return (0 until arr.length()).mapNotNull { i ->
            runCatching { parseInstance(arr.getJSONObject(i)) }.getOrNull()
        }
    }

    private fun parseInstance(o: JSONObject) = RoutineInstance(
        id = o.getString("id"),
        routineId = o.getString("routineId"),
        name = o.getString("name"),
        start = o.getLong("start"),
        end = o.getLong("end"),
        blocking = o.optBoolean("blocking", true),
        requiredTotal = o.optInt("requiredTotal", 0),
        requiredPending = o.optInt("requiredPending", 0),
        pendingTitles = o.optJSONArray("pendingTitles").toStringList(),
        message = o.optString("message", ""),
    )

    private fun JSONArray?.toStringList(): List<String> {
        if (this == null) return emptyList()
        return (0 until length()).map { getString(it) }
    }

    private fun JSONArray.toStringSet(): Set<String> =
        (0 until length()).mapTo(mutableSetOf()) { getString(it) }
}
