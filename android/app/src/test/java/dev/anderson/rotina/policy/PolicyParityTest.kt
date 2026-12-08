package dev.anderson.rotina.policy

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class PolicyParityTest {
    private fun fixture(): JSONObject {
        val stream = javaClass.classLoader!!.getResourceAsStream("policy/decisions.json")
            ?: error("fixture policy/decisions.json ausente")
        return JSONObject(stream.bufferedReader().use { it.readText() })
    }

    private fun snapshotFor(root: JSONObject, case: JSONObject): PolicySnapshot? {
        val node = when {
            !case.has("snapshot") -> root.getJSONObject("snapshot")
            case.isNull("snapshot") -> return null
            else -> case.getJSONObject("snapshot")
        }
        return SnapshotParser.parse(node.toString())
    }

    @Test fun `deve bater com fixtures de decisao quando avaliado`() {
        val root = fixture()
        val cases = root.getJSONArray("cases")
        for (i in 0 until cases.length()) {
            val case = cases.getJSONObject(i)
            val now = if (case.has("now")) case.getLong("now") else root.getLong("now")
            val snapshot = snapshotFor(root, case)
            val decision = PolicyEngine.evaluate(now, case.getString("pkg"), snapshot)
            val expected = case.getJSONObject("expected")
            val name = case.getString("name")
            when (expected.getString("outcome")) {
                "block" -> {
                    assertTrue("$name: esperava Block", decision is Decision.Block)
                    val block = decision as Decision.Block
                    assertEquals(
                        "$name: instanceId",
                        expected.getString("instanceId"),
                        block.segment.instanceId,
                    )
                    assertEquals(
                        "$name: routineId",
                        expected.getString("routineId"),
                        block.segment.routineId,
                    )
                }
                else -> {
                    assertTrue("$name: esperava Allow", decision is Decision.Allow)
                    val allow = decision as Decision.Allow
                    assertEquals("$name: reason", expected.getString("reason"), allow.reason.name)
                }
            }
        }
    }
}
