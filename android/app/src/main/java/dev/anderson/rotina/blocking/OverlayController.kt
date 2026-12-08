package dev.anderson.rotina.blocking

import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView
import dev.anderson.rotina.R
import dev.anderson.rotina.policy.RoutineInstance
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class OverlayController(
    private val context: Context,
    private val onBackToHome: () -> Unit,
) {
    private val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private var overlay: View? = null

    fun show(instance: RoutineInstance) {
        val view = overlay ?: createView() ?: return
        bind(view, instance)
        view.requestFocus()
    }

    fun hide() {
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
        android.util.Log.w("RotinaOverlay", "addView failed", it)
    }.getOrNull()

    private fun inflate(): View {
        val inflater = LayoutInflater.from(context)
        val view = inflater.inflate(R.layout.overlay_blocked, null)
        view.isFocusableInTouchMode = true
        view.setOnKeyListener { _, keyCode, _ -> keyCode == android.view.KeyEvent.KEYCODE_BACK }
        view.findViewById<Button>(R.id.block_back).setOnClickListener { onBackToHome() }
        view.findViewById<Button>(R.id.block_open).setOnClickListener { openApp() }
        return view
    }

    private fun bind(view: View, i: RoutineInstance) {
        view.findViewById<TextView>(R.id.block_routine).text = i.name
        view.findViewById<TextView>(R.id.block_progress).text =
            context.getString(R.string.block_progress, i.requiredPending, i.requiredTotal)
        view.findViewById<TextView>(R.id.block_until).text =
            context.getString(R.string.block_until, formatTime(i.end))
        view.findViewById<TextView>(R.id.block_tasks).text = formatTasks(i.pendingTitles)
        view.findViewById<TextView>(R.id.block_message).text = i.message
    }

    private fun formatTime(epochMs: Long): String =
        SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date(epochMs))

    private fun formatTasks(titles: List<String>): String {
        val shown = titles.take(5)
        val extra = titles.size - shown.size
        val base = shown.joinToString("\n") { "• $it" }
        return if (extra > 0) "$base\n+${extra}" else base
    }

    private fun openApp() {
        val intent = context.packageManager.getLaunchIntentForPackage("dev.anderson.rotina")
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
}
