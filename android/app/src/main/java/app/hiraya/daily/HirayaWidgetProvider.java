package app.hiraya.daily;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;

public class HirayaWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "hiraya_widget_prefs";
    public static final String KEY_STATE = "state";
    public static final String KEY_QUOTE = "quote";
    public static final String KEY_SUBTITLE = "subtitle";
    public static final String KEY_BADGE = "badge";
    public static final String KEY_THEME = "theme";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName provider = new ComponentName(context, HirayaWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(provider);
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateSingleWidget(context, manager, id);
            }
        }
    }

    private static void updateSingleWidget(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId
    ) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String quote = prefs.getString(KEY_QUOTE, "Today's note is sealed and waiting for you.");
        String subtitle = prefs.getString(KEY_SUBTITLE, "Tap to break the wax seal");
        String badge = prefs.getString(KEY_BADGE, "Sealed Note");
        String theme = prefs.getString(KEY_THEME, "day");

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.hiraya_widget);
        views.setTextViewText(R.id.widget_quote, quote);
        views.setTextViewText(R.id.widget_sub, subtitle);
        views.setTextViewText(R.id.widget_badge, badge);

        if ("night".equals(theme)) {
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_night);
            views.setInt(R.id.widget_card, "setBackgroundResource", R.drawable.widget_card_night);
            views.setInt(R.id.widget_badge, "setBackgroundResource", R.drawable.widget_pill_night);
            views.setTextColor(R.id.widget_brand, Color.parseColor("#f0f7ff"));
            views.setTextColor(R.id.widget_badge, Color.parseColor("#e0efff"));
            views.setTextColor(R.id.widget_quote, Color.parseColor("#f4f8ff"));
            views.setTextColor(R.id.widget_sub, Color.parseColor("#a5c8ef"));
        } else if ("diamond".equals(theme)) {
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_diamond);
            views.setInt(R.id.widget_card, "setBackgroundResource", R.drawable.widget_card_diamond);
            views.setInt(R.id.widget_badge, "setBackgroundResource", R.drawable.widget_pill_diamond);
            views.setTextColor(R.id.widget_brand, Color.parseColor("#0c4a6e"));
            views.setTextColor(R.id.widget_badge, Color.parseColor("#0369a1"));
            views.setTextColor(R.id.widget_quote, Color.parseColor("#0f2744"));
            views.setTextColor(R.id.widget_sub, Color.parseColor("#3b5c7e"));
        } else if ("gold".equals(theme)) {
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_gold);
            views.setInt(R.id.widget_card, "setBackgroundResource", R.drawable.widget_card_day);
            views.setInt(R.id.widget_badge, "setBackgroundResource", R.drawable.widget_pill_day);
            views.setTextColor(R.id.widget_brand, Color.parseColor("#78350f"));
            views.setTextColor(R.id.widget_badge, Color.parseColor("#92580a"));
            views.setTextColor(R.id.widget_quote, Color.parseColor("#0f2744"));
            views.setTextColor(R.id.widget_sub, Color.parseColor("#854f08"));
        } else {
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_day);
            views.setInt(R.id.widget_card, "setBackgroundResource", R.drawable.widget_card_day);
            views.setInt(R.id.widget_badge, "setBackgroundResource", R.drawable.widget_pill_day);
            views.setTextColor(R.id.widget_brand, Color.parseColor("#0f2744"));
            views.setTextColor(R.id.widget_badge, Color.parseColor("#1758b0"));
            views.setTextColor(R.id.widget_quote, Color.parseColor("#0f2744"));
            views.setTextColor(R.id.widget_sub, Color.parseColor("#476582"));
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
