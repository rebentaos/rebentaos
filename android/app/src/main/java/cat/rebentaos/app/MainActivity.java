package cat.rebentaos.app;

import android.app.Activity;
import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import com.google.firebase.messaging.FirebaseMessaging;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import java.io.OutputStream;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.common.api.ApiException;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String HOME = "https://rebentaos.github.io/rebentaos/";
    private static final int WINE = Color.rgb(53, 11, 23);
    private static final int LOADING_BG = Color.rgb(54, 52, 50);
    private static final int SAVE_IMAGE = 101, PUSH_PERMISSION = 102;
    private WebView web;
    private ProgressBar progress;
    private ImageView loadingPhoto;
    private int loadingGeneration;
    private final Runnable loadingTimeout = this::hideLoadingPhoto;
    private LinearLayout offline;
    private byte[] pendingImage;
    private boolean failed;
    private AppUpdater updater;
    private static final int PET_SIGN_IN = 103, PET_PHOTO = 104;
    private String petPhotoRequest;
    private boolean petSignInPending;
    private static final String PET_WEB_CLIENT = "142508429813-vj1jhlj8kn8a64m00j5b17050790rior.apps.googleusercontent.com";
    private boolean petPage() {
        return web != null && trusted(web.getUrl()) && "/rebentaos/rebentao.html".equals(Uri.parse(web.getUrl()).getPath());
    }
    private void petResult(String token, String error) {
        petSignInPending = false;
        if (!isDestroyed() && petPage()) {
            web.evaluateJavascript("window.rebentaosPetGoogleResult && window.rebentaosPetGoogleResult(" +
                (token == null ? "null" : JSONObject.quote(token)) + "," +
                (error == null ? "null" : JSONObject.quote(error)) + ")", null);
        }
    }
    private void petSignIn() {
        if (!petPage() || petSignInPending) return;
        petSignInPending = true;
        GoogleSignInOptions options = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(PET_WEB_CLIENT).requestEmail().build();
        GoogleSignInClient client = GoogleSignIn.getClient(this, options);
        client.signOut().addOnCompleteListener(this, task -> {
            if (!petPage() || isDestroyed()) { petSignInPending = false; return; }
            try { startActivityForResult(client.getSignInIntent(), PET_SIGN_IN); }
            catch (RuntimeException e) { petResult(null, "unavailable"); }
        });
    }

    // The system picker grants temporary access to exactly the selected image.
    // No broad gallery permission, file access or content access in WebView.
    private void petPhotoResult(String request, String image, String error) {
        if (!request.equals(petPhotoRequest)) return;
        petPhotoRequest = null;
        sendPetPhotoResult(request, image, error);
    }

    private void sendPetPhotoResult(String request, String image, String error) {
        if (!isDestroyed() && !isFinishing() && petPage()) {
            web.evaluateJavascript("window.rebentaosPetPhotoResult && window.rebentaosPetPhotoResult(" +
                JSONObject.quote(request) + "," +
                (image == null ? "null" : JSONObject.quote(image)) + "," +
                (error == null ? "null" : JSONObject.quote(error)) + ")", null);
        }
    }

    private void pickPetPhoto(String request) {
        if (!petPage() || request == null || !request.matches("[a-f0-9]{32}")) return;
        if (petPhotoRequest != null) {
            sendPetPhotoResult(request, null, "busy");
            return;
        }
        petPhotoRequest = request;
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                Intent picker = new Intent(MediaStore.ACTION_PICK_IMAGES);
                picker.setType("image/*");
                startActivityForResult(picker, PET_PHOTO);
                return;
            } catch (RuntimeException unavailable) {
                // Older or customized devices may need the system document picker.
            }
        }
        try {
            Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            picker.addCategory(Intent.CATEGORY_OPENABLE);
            picker.setType("image/*");
            picker.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(picker, PET_PHOTO);
        } catch (RuntimeException unavailable) {
            petPhotoResult(request, null, "unavailable");
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        RebentaosMessagingService.createChannel(this);
        getWindow().setStatusBarColor(WINE);
        getWindow().setNavigationBarColor(WINE);
        getWindow().getDecorView().setSystemUiVisibility(0);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(WINE);
        setContentView(root);

        web = new WebView(this);
        web.setBackgroundColor(WINE);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));

        // A bundled image is available immediately, even before the network connects.
        loadingPhoto = new ImageView(this);
        loadingPhoto.setBackgroundColor(LOADING_BG);
        loadingPhoto.setImageResource(R.drawable.carrega_rebentaos);
        loadingPhoto.setScaleType(ImageView.ScaleType.FIT_CENTER);
        loadingPhoto.setContentDescription("Carregant Rebentaos");
        loadingPhoto.setClickable(true);
        root.addView(loadingPhoto, new FrameLayout.LayoutParams(-1, -1));
        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(0xffe6a3b8));
        root.addView(progress, new FrameLayout.LayoutParams(-1, dp(3), Gravity.TOP));

        offline = new LinearLayout(this);
        offline.setOrientation(LinearLayout.VERTICAL);
        offline.setGravity(Gravity.CENTER);
        offline.setPadding(dp(24), dp(24), dp(24), dp(24));
        offline.setBackgroundColor(WINE);
        TextView title = new TextView(this);
        title.setText("REBENTAOS.");
        title.setTextColor(Color.WHITE);
        title.setTextSize(34);
        title.setGravity(Gravity.CENTER);
        title.setTypeface(null, android.graphics.Typeface.BOLD);
        offline.addView(title);
        TextView description = new TextView(this);
        description.setText("No s’ha pogut carregar la web.\nComprova la connexió i torna-ho a provar.");
        description.setTextColor(0xfff5f0e8);
        description.setTextSize(16);
        description.setGravity(Gravity.CENTER);
        description.setPadding(0, dp(12), 0, dp(18));
        offline.addView(description);
        Button retry = new Button(this);
        retry.setText("Torna-ho a provar");
        retry.setOnClickListener(v -> { failed = false; offline.setVisibility(View.GONE); showLoadingPhoto(); progress.setVisibility(View.VISIBLE); web.loadUrl(HOME); });
        offline.addView(retry);
        root.addView(offline, new FrameLayout.LayoutParams(-1, -1));
        offline.setVisibility(View.GONE);
        showLoadingPhoto();

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString()+" RebentaosAPK/2 PetGoogle/1 PetPhoto/1");
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        if (android.os.Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);

        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int value) {
                progress.setProgress(value);
                progress.setVisibility(value >= 100 || failed ? View.GONE : View.VISIBLE);
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;
                return handleNavigation(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleNavigation(url);
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                failed = false;
                offline.setVisibility(View.GONE);
                progress.setVisibility(View.VISIBLE);
                showLoadingPhoto();
            }
            @Override public void onPageCommitVisible(WebView view, String url) {
                if (!failed && url.equals(view.getUrl())) hideLoadingPhoto();
            }
            @Override public void onPageFinished(WebView view, String url) {
                // Fallback: wait until the finished page is ready to draw, not just downloaded.
                if (!failed && url.equals(view.getUrl()) && loadingPhoto.getVisibility() == View.VISIBLE) {
                    final int generation = loadingGeneration;
                    view.postVisualStateCallback(generation, new WebView.VisualStateCallback() {
                        @Override public void onComplete(long requestId) {
                            if (generation == loadingGeneration && !failed && !isDestroyed()) hideLoadingPhoto();
                        }
                    });
                }
                if (trusted(url)) {
                    if ("/rebentaos/notificacions.html".equals(Uri.parse(url).getPath())) reportPush();
                    // This is already an app. Remove the PWA installation prompts only in this WebView.
                    view.evaluateJavascript("(function(){if(document.getElementById('native-app-style'))return;var s=document.createElement('style');s.id='native-app-style';s.textContent='.pwa-install-btn{display:none!important}';document.head.appendChild(s);})();", null);
                }
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showOffline();
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame() && error.getStatusCode() >= 400) showOffline();
            }
        });
        web.setDownloadListener((url, agent, disposition, mime, length) -> {
            if (url != null && url.startsWith("data:image/png;base64,") && trusted(web.getUrl())) {
                savePng(url);
            } else if (url != null && (url.startsWith("https://") || url.startsWith("http://"))) {
                external(url);
            } else {
                Toast.makeText(this, "Obre el resultat al navegador per descarregar-lo.", Toast.LENGTH_LONG).show();
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
        if (state == null) handleNotificationIntent(getIntent());
        if (RebentaosMessagingService.optedIn(this)) {
            if (RebentaosMessagingService.permission(this))
                FirebaseMessaging.getInstance().subscribeToTopic(RebentaosMessagingService.TOPIC);
            else disablePush();
        }
        updater = new AppUpdater(this);
    }

    private void showLoadingPhoto() {
        loadingGeneration++;
        loadingPhoto.removeCallbacks(loadingTimeout);
        loadingPhoto.setVisibility(View.VISIBLE);
        getWindow().setStatusBarColor(LOADING_BG);
        getWindow().setNavigationBarColor(LOADING_BG);
        // Never block navigation forever if a WebView callback is missing.
        loadingPhoto.postDelayed(loadingTimeout, 20000);
    }

    private void hideLoadingPhoto() {
        if (loadingPhoto == null) return;
        loadingPhoto.removeCallbacks(loadingTimeout);
        loadingPhoto.setVisibility(View.GONE);
        getWindow().setStatusBarColor(WINE);
        getWindow().setNavigationBarColor(WINE);
    }

    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }

    private boolean trusted(String url) {
        if (url == null) return false;
        Uri uri = Uri.parse(url);
        String path = uri.getPath();
        return "https".equalsIgnoreCase(uri.getScheme()) &&
            "rebentaos.github.io".equalsIgnoreCase(uri.getHost()) &&
            (uri.getPort() == -1 || uri.getPort() == 443) &&
            path != null && (path.equals("/") || path.equals("/rebentaos") || path.startsWith("/rebentaos/"));
    }

    private boolean handleNavigation(String url) {
        if ("rebentaos://pet/google".equals(url)) { if (petPage()) petSignIn(); return true; }
        if (url.startsWith("rebentaos://pet/photo?")) {
            Uri request = Uri.parse(url);
            if (petPage() && "rebentaos".equals(request.getScheme()) &&
                "pet".equals(request.getHost()) && "/photo".equals(request.getPath())) {
                pickPetPhoto(request.getQueryParameter("request"));
            }
            return true;
        }
        if (pushPage() && "rebentaos://notifications/status".equals(url)) { reportPush(); return true; }
        if (pushPage() && "rebentaos://notifications/enable".equals(url)) { enablePush(); return true; }
        if (pushPage() && "rebentaos://notifications/disable".equals(url)) { disablePush(); return true; }
        // Google sign-in for the private panel must run in a real browser, not WebView.
        if (trusted(url) && url.contains("/admin-notificacions.html")) { external(url); return true; }
        if (trusted(url)) return false;
        if (url.startsWith("data:image/png;base64,") && trusted(web.getUrl())) { savePng(url); return true; }
        external(url);
        return true;
    }

    private boolean pushPage() {
        return web != null && trusted(web.getUrl()) && "/rebentaos/notificacions.html".equals(Uri.parse(web.getUrl()).getPath());
    }
    private void pushState(String state) {
        runOnUiThread(() -> {
            if (pushPage()) web.evaluateJavascript("window.rebentaosNativePushState && window.rebentaosNativePushState('"+state+"')",null);
        });
    }
    private void reportPush() {
        if (!RebentaosMessagingService.permission(this) && RebentaosMessagingService.optedIn(this)) { disablePush(); return; }
        pushState(RebentaosMessagingService.optedIn(this)?"active":"inactive");
    }
    private void enablePush() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PUSH_PERMISSION);
        } else if (RebentaosMessagingService.permission(this)) subscribePush();
        else pushState("denied");
    }
    private void subscribePush() {
        FirebaseMessaging.getInstance().setAutoInitEnabled(true);
        FirebaseMessaging.getInstance().subscribeToTopic(RebentaosMessagingService.TOPIC).addOnCompleteListener(t->{
            if(t.isSuccessful()) { RebentaosMessagingService.setOptedIn(this,true);pushState("active"); }
            else { FirebaseMessaging.getInstance().setAutoInitEnabled(false);pushState("error"); }
        });
    }
    private void disablePush() {
        // Keep permission under user control; remove the topic subscription and delete its token.
        RebentaosMessagingService.setOptedIn(this,false);
        FirebaseMessaging.getInstance().setAutoInitEnabled(false);
        FirebaseMessaging.getInstance().unsubscribeFromTopic(RebentaosMessagingService.TOPIC).addOnCompleteListener(t->
            FirebaseMessaging.getInstance().deleteToken().addOnCompleteListener(d->{
                if(t.isSuccessful()||d.isSuccessful())pushState("inactive");
                else { RebentaosMessagingService.setOptedIn(this,true);pushState("disable-error"); }
            })
        );
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results) {
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==PUSH_PERMISSION) {
            if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED&&RebentaosMessagingService.permission(this))subscribePush();
            else pushState("denied");
        }
    }
    private void handleNotificationIntent(Intent intent) {
        if(intent==null)return;
        String link=intent.getStringExtra("url");
        if(link==null)return;
        intent.removeExtra("url");
        Uri uri=Uri.parse(link);
        if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null)return;
        if(trusted(link))web.loadUrl(link);else external(link);
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent); setIntent(intent);handleNotificationIntent(intent);
    }

    private void external(String url) {
        Uri uri = Uri.parse(url);
        String scheme = uri.getScheme();
        if (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme) && !"mailto".equalsIgnoreCase(scheme) && !"whatsapp".equalsIgnoreCase(scheme)) return;
        try {
            Intent intent = new Intent("mailto".equalsIgnoreCase(scheme) ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, uri);
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(intent);
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, "No hi ha cap aplicació per obrir l’enllaç.", Toast.LENGTH_SHORT).show();
        }
    }

    private void savePng(String url) {
        if (url.length() > 14000000) return;
        try {
            byte[] data = Base64.decode(url.substring(url.indexOf(',') + 1), Base64.DEFAULT);
            if (data.length < 8 || data[0] != (byte)0x89 || data[1] != 80 || data[2] != 78 || data[3] != 71) return;
            pendingImage = data;
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("image/png");
            intent.putExtra(Intent.EXTRA_TITLE, "rebentaos-resultat.png");
            startActivityForResult(intent, SAVE_IMAGE);
        } catch (RuntimeException error) { pendingImage = null; }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PET_SIGN_IN) {
            if (!petSignInPending) return;
            if (resultCode != RESULT_OK || data == null) { petResult(null, "cancelled"); return; }
            try {
                String token = GoogleSignIn.getSignedInAccountFromIntent(data).getResult(ApiException.class).getIdToken();
                petResult(token, token == null ? "missing-token" : null);
            } catch (ApiException e) { petResult(null, "google-" + e.getStatusCode()); }
            return;
        }
        if (requestCode == PET_PHOTO) {
            final String request = petPhotoRequest;
            if (request == null) return;
            if (resultCode != RESULT_OK || data == null || data.getData() == null) {
                petPhotoResult(request, null, "cancelled");
                return;
            }
            final Uri selected = data.getData();
            if (!"content".equals(selected.getScheme())) {
                petPhotoResult(request, null, "invalid-photo");
                return;
            }
            // Decode in a background thread; never send the original file or URI to JS.
            new Thread(() -> {
                String image = null;
                try { image = PetPhoto.read(this, selected); }
                catch (Exception | OutOfMemoryError ignored) { }
                final String result = image;
                runOnUiThread(() -> petPhotoResult(request, result, result == null ? "invalid-photo" : null));
            }, "rebentaos-profile-photo").start();
            return;
        }
        if (requestCode != SAVE_IMAGE) return;
        if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingImage != null) {
            try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                if (out != null) { out.write(pendingImage); Toast.makeText(this, "Imatge desada!", Toast.LENGTH_SHORT).show(); }
            } catch (Exception exception) { Toast.makeText(this, "No s’ha pogut desar la imatge.", Toast.LENGTH_LONG).show(); }
        }
        pendingImage = null;
    }

    private void showOffline() {
        failed = true;
        hideLoadingPhoto();
        progress.setVisibility(View.GONE);
        offline.setVisibility(View.VISIBLE);
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) { offline.setVisibility(View.GONE); web.goBack(); }
        else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        web.saveState(state);
        super.onSaveInstanceState(state);
    }

    @Override protected void onResume() {
        super.onResume();
        if (updater != null) updater.resume();
    }

    @Override protected void onPause() {
        if (updater != null) updater.pause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        petPhotoRequest = null;
        if (updater != null) updater.close();
        if (loadingPhoto != null) loadingPhoto.removeCallbacks(loadingTimeout);
        ViewGroup parent=(ViewGroup)web.getParent();
        if(parent != null) parent.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
