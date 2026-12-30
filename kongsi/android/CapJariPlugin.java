package __PKG__;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Cap jari atau muka, guna semakan telefon sendiri. App tidak nampak atau simpan cap jari. */
@CapacitorPlugin(name = "CapJari")
public class CapJariPlugin extends Plugin {
    private static final int JENIS = BiometricManager.Authenticators.BIOMETRIC_WEAK;

    @PluginMethod
    public void ada(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", BiometricManager.from(getContext()).canAuthenticate(JENIS) == BiometricManager.BIOMETRIC_SUCCESS);
        call.resolve(o);
    }

    @PluginMethod
    public void sah(final PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                BiometricPrompt p = new BiometricPrompt(getActivity(), ContextCompat.getMainExecutor(getContext()), new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult r) { jawab(call, true); }

                    @Override
                    public void onAuthenticationError(int kod, @NonNull CharSequence s) { jawab(call, false); }
                });
                p.authenticate(new BiometricPrompt.PromptInfo.Builder()
                    .setTitle(call.getString("tajuk", "Buka ProAGT"))
                    .setNegativeButtonText(call.getString("kata", "Guna kata laluan"))
                    .setAllowedAuthenticators(JENIS)
                    .setConfirmationRequired(false)
                    .build());
            } catch (Exception e) {
                jawab(call, false);
            }
        });
    }

    private static void jawab(PluginCall call, boolean ok) {
        JSObject o = new JSObject();
        o.put("ok", ok);
        call.resolve(o);
    }
}
