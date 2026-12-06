package dev.anderson.rotina.notifications

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class TimeChangeActionsTest {
    @Test
    fun `accepts time and timezone changes`() {
        assertTrue(TimeChangeActions.supports(TimeChangeActions.TIME_SET))
        assertTrue(TimeChangeActions.supports(TimeChangeActions.TIMEZONE_CHANGED))
    }

    @Test
    fun `rejects unrelated broadcasts`() {
        assertFalse(TimeChangeActions.supports("android.intent.action.BOOT_COMPLETED"))
        assertFalse(TimeChangeActions.supports(null))
    }
}