package app.hiraya.daily;

import android.content.Context;
import android.content.SharedPreferences;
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
}
