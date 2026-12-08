package dev.anderson.rotina.blocking

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ForegroundTrackerTest {
    private val tracker = ForegroundTracker()

    @Test fun `deve aceitar app real`() {
        assertEquals("com.instagram.android", tracker.onWindowState("com.instagram.android"))
        assertEquals("com.instagram.android", tracker.current)
    }

    @Test fun `deve ignorar transientes`() {
        assertNull(tracker.onWindowState("com.android.systemui"))
        assertNull(tracker.onWindowState("com.google.android.inputmethod.latin"))
        assertNull(tracker.current)
    }

    @Test fun `deve aceitar discador para nao bloquear emergencia`() {
        assertEquals("com.android.dialer", tracker.onWindowState("com.android.dialer"))
    }

    @Test fun `deve limpar foreground`() {
        tracker.onWindowState("com.instagram.android")
        tracker.clear()
        assertNull(tracker.current)
    }
}
