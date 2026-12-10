package dev.anderson.rotina.bridge

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.util.Base64
import android.util.LruCache
import java.io.ByteArrayOutputStream
import java.io.File
import kotlin.math.roundToInt

class PackageIcons(private val context: Context) {
    private val cacheDir = File(context.cacheDir, "blocked-app-icons").apply { mkdirs() }
    private val mem = LruCache<String, String>(32)

    fun base64(packageName: String): String? = runCatching {
        mem.get(packageName) ?: diskRead(packageName) ?: render(packageName)?.also {
            mem.put(packageName, it)
            diskWrite(packageName, it)
        }
    }.getOrNull()

    private fun diskRead(pkg: String): String? {
        val file = File(cacheDir, "$pkg.png")
        if (!file.exists()) return null
        return runCatching { Base64.encodeToString(file.readBytes(), Base64.NO_WRAP) }.getOrNull()
    }

    private fun diskWrite(pkg: String, value: String) {
        runCatching {
            val bytes = Base64.decode(value, Base64.NO_WRAP)
            File(cacheDir, "$pkg.png").writeBytes(bytes)
        }
    }

    private fun render(pkg: String): String? = runCatching {
        val drawable = context.packageManager.getApplicationIcon(pkg)
        val size = iconSizePx()
        val bitmap = toBitmap(drawable, size)
        val out = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        if (bitmap != drawableBitmap(drawable)) bitmap.recycle()
        Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
    }.getOrNull()

    private fun iconSizePx(): Int {
        val px = (48 * context.resources.displayMetrics.density).roundToInt()
        return px.coerceIn(64, 128)
    }

    private fun toBitmap(drawable: Drawable, size: Int): Bitmap {
        val existing = drawableBitmap(drawable)
        if (existing != null && existing.width == size && existing.height == size) return existing
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, size, size)
        drawable.draw(canvas)
        return bitmap
    }

    private fun drawableBitmap(drawable: Drawable): Bitmap? =
        (drawable as? BitmapDrawable)?.bitmap
}
