package com.viberx.media

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class VibeRxWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    appWidgetIds.forEach { id -> updateWidget(context, appWidgetManager, id) }
  }

  companion object {
    fun updateWidget(context: Context, manager: AppWidgetManager, id: Int) {
      val views = RemoteViews(context.packageName, R.layout.widget_viberx)

      val openIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
        PendingIntent.getActivity(context, 10, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
      }
      val playIntent = PendingIntent.getBroadcast(context, 11,
        Intent(VibeRxMediaService.ACTION_PLAY_PAUSE).setPackage(context.packageName),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

      views.setOnClickPendingIntent(R.id.widgetOpen, openIntent)
      views.setOnClickPendingIntent(R.id.widgetPlayPause, playIntent)
      views.setTextViewText(R.id.widgetTitle, "VibeRx")
      views.setTextViewText(R.id.widgetSubtitle, "Play local media")
      manager.updateAppWidget(id, views)
    }
  }
}
