package dev.anderson.rotina.blocking

import android.content.Context
import android.view.View
import android.widget.TextView
import dev.anderson.rotina.R
import dev.anderson.rotina.policy.PolicySegment
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class OverlayBinder(private val context: Context) {
    fun bind(view: View, segment: PolicySegment) {
        view.findViewById<TextView>(R.id.block_routine).text = segment.routineName
        view.findViewById<TextView>(R.id.block_progress).text =
            context.getString(
                R.string.block_progress,
                segment.requiredPending,
                segment.requiredTotal,
            )
        view.findViewById<TextView>(R.id.block_until).text =
            context.getString(R.string.block_until, formatTime(segment.end))
        view.findViewById<TextView>(R.id.block_tasks).text =
            formatTasks(segment.pendingTitles)
        view.findViewById<TextView>(R.id.block_message).text = segment.message
    }

    private fun formatTime(epochMs: Long): String =
        SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date(epochMs))

    private fun formatTasks(titles: List<String>): String {
        val shown = titles.take(MAX_TITLES)
        val extra = titles.size - shown.size
        val base = shown.joinToString("\n") { "• $it" }
        return if (extra > 0) "$base\n+${extra}" else base
    }

    companion object {
        private const val MAX_TITLES = 5
    }
}
