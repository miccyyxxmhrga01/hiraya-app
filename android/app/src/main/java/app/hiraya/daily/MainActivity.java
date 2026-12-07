package app.hiraya.daily;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SocialSharePlugin.class);
        registerPlugin(HirayaWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
