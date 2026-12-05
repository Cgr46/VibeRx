package com.viberx.media

import android.app.*
import android.content.*
import android.os.*
import androidx.core.app.NotificationCompat

class VibeRxMediaService : Service() {
  companion object {
    const val CHANNEL_ID = "viberx_media"
    const val NOTIFICATION_ID = 1001
    const val ACTION_UPDATE = "com.anonymous.viberx.UPDATE_PLAYBACK"
    const val ACTION_PLAY_PAUSE = "com.anonymous.viberx.PLAY_PAUSE"
  }

  private var title = "VibeRx"
  private var artist = "Local Media"
  private var isPlaying = false

  private val updateReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
      title = intent?.getStringExtra("title") ?: title
      artist = intent?.getStringExtra("artist") ?: artist
      isPlaying = intent?.getBooleanExtra("playing", isPlaying) ?: isPlaying
      startForeground(NOTIFICATION_ID, buildNotification())
    }
  }

  override fun onCreate() {
    super.onCreate()
    createChannel()
    registerReceiver(updateReceiver, IntentFilter(ACTION_UPDATE), RECEIVER_NOT_EXPORTED)
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    title = intent?.getStringExtra("title") ?: title
    artist = intent?.getStringExtra("artist") ?: artist
    isPlaying = intent?.getBooleanExtra("playing", isPlaying) ?: isPlaying
    startForeground(NOTIFICATION_ID, buildNotification())
    return START_STICKY
  }

  private fun createChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(CHANNEL_ID, "VibeRx Playback", NotificationManager.IMPORTANCE_LOW).apply {
        description = "Media controls for VibeRx"
        setShowBadge(false)
        lockscreenVisibility = Notification.VISIBILITY_PUBLIC
      }
      getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    }
  }

  private fun buildNotification(): Notification {
    val openIntent = packageManager.getLaunchIntentForPackage(packageName)?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
    val playPauseIntent = PendingIntent.getBroadcast(
      this, 1,
      Intent(ACTION_PLAY_PAUSE).setPackage(packageName),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.mipmap.ic_launcher)
      .setContentTitle(title)
      .setContentText(artist)
      .setContentIntent(openIntent)
      .setOngoing(isPlaying)
      .setOnlyAlertOnce(true)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setCategory(NotificationCompat.CATEGORY_TRANSPORT)
      .setStyle(NotificationCompat.DecoratedCustomViewStyle())
      .addAction(R.drawable.ic_launcher_background, if (isPlaying) "Pause" else "Play", playPauseIntent)
      .build()
  }

  override fun onDestroy() {
    runCatching { unregisterReceiver(updateReceiver) }
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null
}
