package dev.anderson.rotina.blocking

import dev.anderson.rotina.policy.PolicySegment
import dev.anderson.rotina.policy.PolicySnapshot
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class BlockCoordinatorTest {
    private val pkg = "com.instagram.android"
    private val overlay = FakeOverlay()
    private val tracker = ForegroundTracker()
    private val coordinator = BlockCoordinator(overlay)

    private fun foreground(pkg: String, snapshot: PolicySnapshot) {
        tracker.onWindowState(pkg)?.let {
            coordinator.onForeground(it, TEST_NOW, snapshot)
        }
    }

    @Test fun `deve ignorar pacote transiente`() {
        foreground("com.android.systemui", testSnapshot(testSegment(pkg)))
        assertTrue(overlay.shown.isEmpty())
        assertNull(coordinator.foregroundPackage)
    }

    @Test fun `deve manter overlay quando pacote transiente aparece`() {
        foreground(pkg, testSnapshot(testSegment(pkg)))
        tracker.onWindowState("com.android.systemui")?.let {
            coordinator.onForeground(it, TEST_NOW, testSnapshot(testSegment(pkg)))
        }
        assertEquals(1, overlay.shown.size)
        assertTrue(overlay.visible)
        assertEquals(pkg, coordinator.blockedPackage)
    }

    @Test fun `deve mostrar e esconder ao trocar de app real`() {
        foreground(pkg, testSnapshot(testSegment(pkg)))
        assertEquals(1, overlay.shown.size)
        assertEquals(pkg, coordinator.blockedPackage)
        foreground("com.example.other", testSnapshot(testSegment(pkg)))
        assertTrue(overlay.hidden)
        assertNull(coordinator.blockedPackage)
    }

    @Test fun `deve esconder quando politica permite`() {
        foreground(pkg, testSnapshot(testSegment(pkg, pending = 1)))
        coordinator.refresh(TEST_NOW, testSnapshot(testSegment(pkg, pending = 0)))
        assertTrue(overlay.hidden)
        assertNull(coordinator.blockedPackage)
    }

    @Test fun `deve atualizar sem recriar overlay`() {
        foreground(pkg, testSnapshot(testSegment(pkg, pending = 1)))
        foreground(pkg, testSnapshot(testSegment(pkg, pending = 2)))
        assertEquals(1, overlay.shown.size)
        assertEquals(1, overlay.updates)
        assertTrue(overlay.visible)
    }

    @Test fun `deve limpar overlay ao destruir`() {
        foreground(pkg, testSnapshot(testSegment(pkg)))
        coordinator.clear()
        assertTrue(overlay.hidden)
        assertNull(coordinator.foregroundPackage)
        assertNull(coordinator.blockedPackage)
    }

    private class FakeOverlay : BlockOverlay {
        val shown = mutableListOf<PolicySegment>()
        var updates = 0
        var hidden = false
        var visible = false

        override val isVisible: Boolean
            get() = visible

        override fun show(segment: PolicySegment) {
            shown += segment
            visible = true
            hidden = false
        }

        override fun update(segment: PolicySegment) {
            updates += 1
            visible = true
        }

        override fun hide() {
            hidden = true
            visible = false
        }
    }
}
