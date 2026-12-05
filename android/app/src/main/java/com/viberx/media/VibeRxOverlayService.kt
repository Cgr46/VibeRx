package com.viberx.media

import android.app.*
import android.content.*
import android.graphics.PixelFormat
import android.os.*
import android.view.*
import android.widget.*
import androidx.core.app.NotificationCompat

class VibeRxOverlayService : Service() {
  private var windowManager: WindowManager? = null
  private var view: LinearLayout? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (view == null) show(intent)
    return START_NOT_STICKY
  }

  private fun show(intent: Intent?) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel("viberx_overlay", "VibeRx Floating Controls", NotificationManager.IMPORTANCE_LOW)
      getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
      startForeground(1002, NotificationCompat.Builder(this, "viberx_overlay").setSmallIcon(R.mipmap.ic_launcher).setContentTitle("VibeRx floating controls").build())
    }

    windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
    val title = intent?.getStringExtra("title") ?: "VibeRx"
    val artist = intent?.getStringExtra("artist") ?: "Local Media"
    val playing = intent?.getBooleanExtra("playing", false) ?: false

    view = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      setPadding(24, 16, 24, 16)
      setBackgroundColor(0xCC101010.toInt())
      val titleView = TextView(context).apply { text = title + " · " + artist; setTextColor(0xFFFFFFFF.toInt()); textSize = 13f }
      val button = Button(context).apply {
        text = if (playing) "Ⅱ" else "▶"
        setOnClickListener { sendBroadcast(Intent(VibeRxMediaService.ACTION_PLAY_PAUSE).setPackage(packageName)) }
        setOnTouchListener(object : View.OnTouchListener {
          private var dx = 0f
          private var dy = 0f
          private var startX = 0
          private var startY = 0
          override fun onTouch(v: View, event: MotionEvent): Boolean {
            val params = view?.layoutParams as? WindowManager.LayoutParams ?: return false
            when (event.action) {
              MotionEvent.ACTION_DOWN -> { dx = event.rawX - params.x; dy = event.rawY - params.y; startX = params.x; startY = params.y }
              MotionEvent.ACTION_MOVE -> { params.x = (event.rawX - dx).toInt(); params.y = (event.rawY - dy).toInt(); windowManager?.updateViewLayout(view, params) }
            }
            return false
          }
        })
      }
      addView(titleView, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
      addView(button)
    }

    val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE
    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.WRAP_CONTENT,
      type,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT
    ).apply { gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL; y = 80 }

    windowManager?.addView(view, params)
  }

  override fun onDestroy() {
    view?.let { windowManager?.removeView(it) }
    view = null
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null
}
