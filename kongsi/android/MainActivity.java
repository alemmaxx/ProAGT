package __PKG__;

import android.os.Build;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdaterPlugin.class);
        registerPlugin(GaleriPlugin.class);
        registerPlugin(CapJariPlugin.class);
        registerPlugin(BukaFailPlugin.class);
        super.onCreate(savedInstanceState);
        // isi app tidak dipapar dalam senarai app terkini
        if (Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(false);
    }
}
