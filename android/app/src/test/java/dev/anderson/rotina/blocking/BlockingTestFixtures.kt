package dev.anderson.rotina.blocking

import dev.anderson.rotina.policy.PolicySegment
import dev.anderson.rotina.policy.PolicySnapshot

const val TEST_NOW = 1_700_000_000_000L

fun testSegment(
    pkg: String,
    pending: Int = 1,
    id: String = "i_$pkg",
    titles: List<String> = listOf("Estudar"),
): PolicySegment = PolicySegment(
    start = TEST_NOW - 3_600_000,
    end = TEST_NOW + 3_600_000,
    instanceId = id,
    routineId = "r1",
    routineName = "Manhã",
    requiredTotal = 2,
    requiredPending = pending,
    pendingTitles = titles,
    message = "Conclua as tarefas",
    packages = setOf(pkg),
)

fun testSnapshot(
    vararg segments: PolicySegment,
    allowlist: Set<String> = emptySet(),
): PolicySnapshot = PolicySnapshot(
    schemaVersion = PolicySnapshot.SCHEMA_VERSION,
    generatedAt = TEST_NOW,
    timezone = "America/Sao_Paulo",
    horizonEnd = TEST_NOW + 36 * 3_600_000,
    pausedUntil = null,
    allowlist = allowlist,
    segments = segments.toList(),
)
