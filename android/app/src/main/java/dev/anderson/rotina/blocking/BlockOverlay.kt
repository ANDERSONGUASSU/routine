package dev.anderson.rotina.blocking

import dev.anderson.rotina.policy.PolicySegment

interface BlockOverlay {
    val isVisible: Boolean
    fun show(segment: PolicySegment)
    fun update(segment: PolicySegment)
    fun hide()
}
