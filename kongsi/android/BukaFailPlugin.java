package __PKG__;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;

import androidx.core.content.FileProvider;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** Buka PDF dengan app PDF dalam telefon, dan simpan laporan ke folder Download. Hanya fail dalam folder sementara "kongsi". */
@CapacitorPlugin(name = "BukaFail")
public class BukaFailPlugin extends Plugin {
    /** Salin fail ke Download/ProAGT. Android 9 ke bawah: ditolak, app guna senarai kongsi. */
    @PluginMethod
    public void simpan(final PluginCall call) {
        if (Build.VERSION.SDK_INT < 29) { call.reject("Guna kongsi"); return; }
        new Thread(() -> {
            ContentResolver cr = getContext().getContentResolver();
            Uri u = null;
            try {
                File d = new File(getContext().getCacheDir(), "kongsi").getCanonicalFile();
                File f = new File(d, call.getString("nama", "")).getCanonicalFile();
                if (!d.equals(f.getParentFile()) || !f.isFile()) { call.reject("Fail tiada"); return; }
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, f.getName());
                v.put(MediaStore.MediaColumns.MIME_TYPE, f.getName().endsWith(".pdf") ? "application/pdf" : "text/csv");
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/ProAGT");
                u = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (u == null) throw new Exception("Tiada ruang");
                try (InputStream in = new FileInputStream(f); OutputStream out = cr.openOutputStream(u)) {
                    byte[] b = new byte[65536];
                    int n;
                    while ((n = in.read(b)) > 0) out.write(b, 0, n);
                }
                call.resolve();
            } catch (Exception e) {
                if (u != null) try { cr.delete(u, null, null); } catch (Exception ignored) {}
                call.reject("Gagal: " + e.getMessage());
            }
        }).start();
    }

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
