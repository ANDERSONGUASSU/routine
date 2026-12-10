package dev.anderson.rotina.watchdog

import android.content.Intent
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class HealthActionsTest {
    @Test
    fun `deve reconciliar em boot replace e desbloqueio`() {
        assertTrue(HealthActions.shouldReconcile(Intent.ACTION_BOOT_COMPLETED))
        assertTrue(HealthActions.shouldReconcile(Intent.ACTION_MY_PACKAGE_REPLACED))
        assertTrue(HealthActions.shouldReconcile(Intent.ACTION_USER_PRESENT))
    }

    @Test
    fun `nao deve reconciliar para acao desconhecida`() {
        assertFalse(HealthActions.shouldReconcile(Intent.ACTION_SCREEN_ON))
        assertFalse(HealthActions.shouldReconcile(null))
    }
}
