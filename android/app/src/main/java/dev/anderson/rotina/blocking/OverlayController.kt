package dev.anderson.rotina.blocking

import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.view.KeyEvent
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import dev.anderson.rotina.R
import dev.anderson.rotina.policy.PolicySegment

class OverlayController(
    private val context: Context,
    private val onBackToHome: () -> Unit,
    private val onOpenRotina: () -> Unit = {},
) : BlockOverlay {
    private val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val binder = OverlayBinder(context)
    private var overlay: View? = null

    override val isVisible: Boolean
        get() = overlay != null

    override fun show(segment: PolicySegment) {
        val view = overlay ?: createView() ?: return
        binder.bind(view, segment)
        view.requestFocus()
    }

    override fun update(segment: PolicySegment) {
        overlay?.let { binder.bind(it, segment) }
    }

    override fun hide() {
        overlay?.let { runCatching { wm.removeView(it) } }
        overlay = null
        BlockingRuntime.overlayActive = false
    }

    private fun createView(): View? = runCatching {
        inflate().also {
            addView(it)
            overlay = it
            BlockingRuntime.overlayActive = true
        }
    }.onFailure {
        overlay = null
        BlockingRuntime.overlayActive = false
        android.util.Log.w(TAG, "addView failed", it)
    }.getOrNull()

    private fun inflate(): View {
        val view = LayoutInflater.from(context).inflate(R.layout.overlay_blocked, null)
        (view as? ViewGroup)?.descendantFocusability =
            ViewGroup.FOCUS_BLOCK_DESCENDANTS
        view.isFocusableInTouchMode = true
        view.setOnKeyListener { _, keyCode, _ -> keyCode == KeyEvent.KEYCODE_BACK }
        view.findViewById<Button>(R.id.block_back).setOnClickListener { onBackToHome() }
        view.findViewById<Button>(R.id.block_open).setOnClickListener { openApp() }
        view.findViewById<Button>(R.id.block_pause).setOnClickListener {
            // Etapa 7 conecta a pausa autenticada.
        }
        return view
    }

    private fun openApp() {
        onOpenRotina()
        val intent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            ?: Intent().setClassName(context, "dev.anderson.rotina.MainActivity")
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        runCatching { context.startActivity(intent) }
    }

    private fun addView(view: View) {
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT,
        )
        wm.addView(view, params)
    }

    companion object {
        private const val TAG = "RotinaOverlay"
    }
}
