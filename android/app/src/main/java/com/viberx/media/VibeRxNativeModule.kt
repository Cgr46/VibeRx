package com.viberx.media

import android.app.Activity
import android.content.Intent
import android.media.audiofx.Equalizer
import android.net.Uri
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.PermissionAwareActivity

class VibeRxNativeModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
  override fun getName() = "VibeRxNative"

  private var equalizer: Equalizer? = null

  @ReactMethod
  fun startMediaService(title: String, artist: String, isPlaying: Boolean) {
    val intent = Intent(reactContext, VibeRxMediaService::class.java).apply {
      putExtra("title", title)
      putExtra("artist", artist)
      putExtra("playing", isPlaying)
    }
    reactContext.startForegroundService(intent)
  }

  @ReactMethod
  fun updatePlayback(title: String, artist: String, isPlaying: Boolean) {
    reactContext.sendBroadcast(Intent(VibeRxMediaService.ACTION_UPDATE).apply {
      putExtra("title", title)
      putExtra("artist", artist)
      putExtra("playing", isPlaying)
    })
  }

  @ReactMethod
  fun stopMediaService() {
    reactContext.stopService(Intent(reactContext, VibeRxMediaService::class.java))
  }

  @ReactMethod
  fun hasOverlayPermission(promise: Promise) {
    promise.resolve(Settings.canDrawOverlays(reactContext))
  }

  @ReactMethod
  fun requestOverlayPermission() {
    val activity: Activity = reactContext.currentActivity ?: return
    val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:${reactContext.packageName}"))
    activity.startActivity(intent)
  }

  @ReactMethod
  fun showOverlay(title: String, artist: String, isPlaying: Boolean) {
    val intent = Intent(reactContext, VibeRxOverlayService::class.java).apply {
      putExtra("title", title)
      putExtra("artist", artist)
      putExtra("playing", isPlaying)
    }
    if (Settings.canDrawOverlays(reactContext)) reactContext.startForegroundService(intent)
  }

  @ReactMethod
  fun hideOverlay() {
    reactContext.stopService(Intent(reactContext, VibeRxOverlayService::class.java))
  }

  @ReactMethod
  fun getEqualizerBands(promise: Promise) {
    try {
      val sessionId = 0
      equalizer?.release()
      equalizer = Equalizer(0, sessionId).apply { enabled = true }
      val range = equalizer!!.bandLevelRange
      val bands = Arguments.createArray()
      for (i in 0 until equalizer!!.numberOfBands.toInt()) {
        val item = Arguments.createMap()
        val band = i.toShort()
        item.putInt("band", i)
        item.putInt("frequency", equalizer!!.getCenterFreq(band))
        item.putInt("level", equalizer!!.getBandLevel(band).toInt())
        item.putInt("min", range[0].toInt())
        item.putInt("max", range[1].toInt())
        bands.pushMap(item)
      }
      promise.resolve(bands)
    } catch (e: Exception) {
      promise.reject("EQUALIZER", e.message, e)
    }
  }

  @ReactMethod
  fun setEqualizerBand(band: Int, level: Int, promise: Promise) {
    try {
      equalizer?.setBandLevel(band.toShort(), level.toShort())
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("EQUALIZER", e.message, e)
    }
  }

  @ReactMethod
  fun releaseEqualizer() {
    equalizer?.enabled = false
    equalizer?.release()
    equalizer = null
  }
}
