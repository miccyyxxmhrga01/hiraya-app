package app.hiraya.daily;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "HirayaWidget")
public class HirayaWidgetPlugin extends Plugin {

    @PluginMethod
    public void updateWidget(PluginCall call) {
        String state = call.getString("state", "sealed");
        String quote = call.getString("quote", "Today's note is sealed and waiting for you.");
        String subtitle = call.getString("subtitle", "Tap to break the wax seal");
        String badge = call.getString("badge", "Sealed Note");
        String theme = call.getString("theme", "day");

        SharedPreferences prefs = getContext()
            .getSharedPreferences(HirayaWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
        prefs
            .edit()
            .putString(HirayaWidgetProvider.KEY_STATE, state)
            .putString(HirayaWidgetProvider.KEY_QUOTE, quote)
            .putString(HirayaWidgetProvider.KEY_SUBTITLE, subtitle)
            .putString(HirayaWidgetProvider.KEY_BADGE, badge)
            .putString(HirayaWidgetProvider.KEY_THEME, theme)
            .apply();

        HirayaWidgetProvider.updateAllWidgets(getContext());
        call.resolve();
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        JSObject result = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            result.put("supported", false);
            call.resolve(result);
            return;
        }

        AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
        if (manager == null || !manager.isRequestPinAppWidgetSupported()) {
            result.put("supported", false);
            call.resolve(result);
            return;
        }

        ComponentName provider = new ComponentName(getContext(), HirayaWidgetProvider.class);
        boolean requested = manager.requestPinAppWidget(provider, null, null);
        result.put("supported", requested);
        call.resolve(result);
    }
}
