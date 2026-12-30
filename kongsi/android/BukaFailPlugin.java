package __PKG__;

import android.content.Intent;
import android.net.Uri;

import androidx.core.content.FileProvider;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;

/** Buka PDF resit dengan app PDF dalam telefon. Hanya fail dalam folder sementara "kongsi". */
@CapacitorPlugin(name = "BukaFail")
public class BukaFailPlugin extends Plugin {
    @PluginMethod
    public void pdf(PluginCall call) {
        try {
            File d = new File(getContext().getCacheDir(), "kongsi").getCanonicalFile();
            File f = new File(d, call.getString("nama", "")).getCanonicalFile();
            if (!d.equals(f.getParentFile()) || !f.isFile()) { call.reject("Fail tiada"); return; }
            Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/pdf").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
            call.resolve();
        } catch (Exception e) {
            call.reject("Tiada app PDF");
        }
    }
}
