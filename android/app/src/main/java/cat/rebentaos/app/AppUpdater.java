package cat.rebentaos.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/** Only offers official Rebentaos releases, on explicit user action. */
final class AppUpdater {
    static final String RELEASE_API = "https://api.github.com/repos/rebentaos/rebentaos/releases/latest";
    static final String DOWNLOAD_ROOT = "https://github.com/rebentaos/rebentaos/releases/download/";
    static final String APK_MIME = "application/vnd.android.package-archive";
    static final long CHECK_INTERVAL = 15 * 60 * 1000L;
    static final long MAX_APK = 100L * 1024 * 1024;
    private static final Pattern TAG = Pattern.compile("apk-v([1-9][0-9]{0,9})");
    private static final Pattern TITLE = Pattern.compile("Rebentaos ([0-9]+\\.[0-9]+\\.[0-9]+)");

    private final Activity activity;
    private final SharedPreferences prefs;
    private final DownloadManager downloads;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Runnable poll = this::checkPending;
    private final long current;
    private final boolean spanish;
    private boolean active, closed, checking, readyShown;
    private long lastCheck = -CHECK_INTERVAL, offeredVersion;
    private Release available;
    private AlertDialog dialog;

    AppUpdater(Activity activity) {
        this.activity = activity;
        this.prefs = activity.getSharedPreferences("rebentaos_apk_updater", Context.MODE_PRIVATE);
        this.downloads = (DownloadManager)activity.getSystemService(Context.DOWNLOAD_SERVICE);
        this.current = installedVersion();
        this.spanish = !"ca".equals(activity.getResources().getConfiguration().getLocales().get(0).getLanguage());
    }

    private String tr(String ca, String es) { return spanish ? es : ca; }
    private long version(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }
    private long installedVersion() {
        try {
            return version(activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0));
        } catch (PackageManager.NameNotFoundException e) { return -1; }
    }

    static final class Release {
        final long code, size;
        final String name, url;
        Release(long code, long size, String name, String url) {
            this.code=code; this.size=size; this.name=name; this.url=url;
        }
    }

    static String officialUrl(long versionCode) {
        return DOWNLOAD_ROOT + "apk-v" + versionCode + "/Rebentaos.apk";
    }

    static Release parseRelease(String raw, long installed) throws Exception {
        JSONObject data = new JSONObject(raw);
        if (data.optBoolean("draft") || data.optBoolean("prerelease")) return null;
        Matcher tag = TAG.matcher(data.optString("tag_name"));
        if (!tag.matches()) return null;
        long code = Long.parseLong(tag.group(1));
        if (installed < 1 || code <= installed || code > 2100000000L) return null;
        Matcher title = TITLE.matcher(data.optString("name"));
        String name = title.matches() ? title.group(1) : Long.toString(code);
        String url = officialUrl(code);
        JSONArray assets = data.optJSONArray("assets");
        if (assets == null) return null;
        for (int i=0; i<assets.length(); i++) {
            JSONObject asset=assets.optJSONObject(i);
            if (asset == null || !"Rebentaos.apk".equals(asset.optString("name"))) continue;
            long size=asset.optLong("size", -1);
            if (size>0 && size<=MAX_APK && "uploaded".equals(asset.optString("state"))
                    && url.equals(asset.optString("browser_download_url"))) {
                return new Release(code,size,name,url);
            }
        }
        return null;
    }

    private Release fetchRelease() throws Exception {
        HttpURLConnection conn = (HttpURLConnection)new URL(RELEASE_API).openConnection();
        conn.setConnectTimeout(6000); conn.setReadTimeout(6000);
        conn.setInstanceFollowRedirects(false); conn.setUseCaches(false);
        conn.setRequestProperty("Accept","application/vnd.github+json");
        conn.setRequestProperty("User-Agent","Rebentaos-Android-Updater");
        try {
            if (conn.getResponseCode()!=200) return null;
            try (InputStream input=conn.getInputStream(); ByteArrayOutputStream output=new ByteArrayOutputStream()) {
                byte[] buffer=new byte[4096]; int n;
                while ((n=input.read(buffer))!=-1) {
                    if (output.size()+n>512*1024) return null;
                    output.write(buffer,0,n);
                }
                return parseRelease(new String(output.toByteArray(),StandardCharsets.UTF_8),current);
            }
        } finally { conn.disconnect(); }
    }

    void resume() {
        if (closed) return;
        active=true;
        if (pendingId() >= 0) { checkPending(); return; }
        if (available!=null && available.code>offeredVersion) { offer(available); return; }
        maybeCheck();
    }
    void pause() { active=false; ui.removeCallbacks(poll); }
    void close() {
        closed=true; pause();
        if (dialog!=null) dialog.dismiss();
    }

    private void maybeCheck() {
        long now=SystemClock.elapsedRealtime();
        if (!active||closed||checking||current<1||now-lastCheck<CHECK_INTERVAL) return;
        lastCheck=now; checking=true;
        new Thread(() -> {
            Release result=null;
            try { result=fetchRelease(); } catch(Exception ignored) { /* Network errors never block the app. */ }
            final Release found=result;
            ui.post(() -> {
                checking=false;
                if (closed) return;
                if (found!=null) available=found;
                if (active && pendingId()<0 && found!=null && found.code>offeredVersion) offer(found);
            });
        },"rebentaos-update-check").start();
    }

    private boolean canShow() {
        return active&&!closed&&!activity.isFinishing()&&!activity.isDestroyed()
            && (dialog==null||!dialog.isShowing());
    }

    private void offer(Release release) {
        if (!canShow()||release.code<=current) return;
        offeredVersion=release.code;
        dialog=new AlertDialog.Builder(activity)
            .setTitle(tr("Nova versió disponible","Nueva versión disponible"))
            .setMessage(tr("Rebentaos "+release.name+" ja està disponible. Descarrega-la i confirma l’actualització. No cal desinstal·lar l’app.",
                "Rebentaos "+release.name+" ya está disponible. Descárgala y confirma la actualización. No hace falta desinstalar la app."))
            .setNegativeButton(tr("Més tard","Más tarde"),null)
            .setPositiveButton(tr("Descarregar","Descargar"),(d,w)->startDownload(release))
            .show();
    }

    private long pendingId() { return prefs.getLong("id",-1); }
    private long pendingVersion() { return prefs.getLong("version",0); }
    private String filename(long code) { return "rebentaos-update-"+code+".apk"; }
    private File localFile(long code) {
        File dir=activity.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        return dir==null?null:new File(dir,filename(code));
    }
    private void clearPending() {
        long id=pendingId();
        if (downloads!=null&&id>=0) try { downloads.remove(id); } catch(RuntimeException ignored) {}
        prefs.edit().remove("id").remove("version").remove("size").remove("name").apply();
        readyShown=false;
        ui.removeCallbacks(poll);
    }

    private void startDownload(Release release) {
        if (release.code<=current||pendingId()>=0) return;
        if(downloads==null) { openBrowser(release.code); return; }
        try {
            File dest=localFile(release.code);
            if (dest==null) throw new IllegalStateException("No download directory");
            if (dest.exists()&&!dest.delete()) throw new IllegalStateException("Cannot replace old download");
            DownloadManager.Request request=new DownloadManager.Request(Uri.parse(release.url))
                .setTitle("Rebentaos "+release.name)
                .setDescription(tr("Descarregant actualització","Descargando actualización"))
                .setMimeType(APK_MIME)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                .setDestinationInExternalFilesDir(activity,Environment.DIRECTORY_DOWNLOADS,filename(release.code));
            long id=downloads.enqueue(request);
            prefs.edit().putLong("id",id).putLong("version",release.code).putLong("size",release.size)
                .putString("name",release.name).apply();
            readyShown=false;
            toast(tr("Descarregant l’actualització…","Descargando la actualización…"));
            ui.postDelayed(poll,700);
        } catch (Exception e) { openBrowser(release.code); }
    }

    private void checkPending() {
        ui.removeCallbacks(poll);
        if (closed) return;
        long id=pendingId(),code=pendingVersion();
        if (id<0) return;
        if (code<=current) { clearPending(); maybeCheck(); return; }
        if (!active) return;
        if(downloads==null) { clearPending(); return; }
        try (Cursor cursor=downloads.query(new DownloadManager.Query().setFilterById(id))) {
            if (cursor==null||!cursor.moveToFirst()) { clearPending(); return; }
            int status=cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
            if (status==DownloadManager.STATUS_SUCCESSFUL) {
                if (!readyShown && canShow()) showReady(code);
                else if(!readyShown) ui.postDelayed(poll,1000);
            } else if (status==DownloadManager.STATUS_FAILED) {
                clearPending();
                if (canShow()) dialog=new AlertDialog.Builder(activity)
                    .setTitle(tr("No s’ha pogut descarregar","No se ha podido descargar"))
                    .setMessage(tr("Pots descarregar l’actualització oficial amb el navegador.","Puedes descargar la actualización oficial con el navegador."))
                    .setNegativeButton(tr("Més tard","Más tarde"),null)
                    .setPositiveButton(tr("Obrir descàrrega","Abrir descarga"),(d,w)->openBrowser(code)).show();
            } else ui.postDelayed(poll,1200);
        } catch (Exception e) { clearPending(); }
    }

    private void showReady(long code) {
        readyShown=true;
        dialog=new AlertDialog.Builder(activity)
            .setTitle(tr("Actualització descarregada","Actualización descargada"))
            .setMessage(tr("Instal·la la nova versió de Rebentaos. Android et demanarà que ho confirmis.",
                "Instala la nueva versión de Rebentaos. Android te pedirá que lo confirmes."))
            .setNegativeButton(tr("Més tard","Más tarde"),null)
            .setPositiveButton(tr("Instal·lar","Instalar"),(d,w)->install(code)).show();
    }

    private boolean verifyPackage(long code) {
        // Never launch the installer for a different app or version, even if a download was replaced.
        try {
            File file=localFile(code);
            if (file==null||!file.isFile()||file.length()!=prefs.getLong("size",-1)) return false;
            PackageManager pm=activity.getPackageManager();
            PackageInfo incoming=pm.getPackageArchiveInfo(file.getAbsolutePath(),PackageManager.GET_SIGNATURES);
            PackageInfo installed=pm.getPackageInfo(activity.getPackageName(),PackageManager.GET_SIGNATURES);
            return incoming!=null && activity.getPackageName().equals(incoming.packageName)
                && version(incoming)==code && code>current
                && incoming.signatures!=null && incoming.signatures.length>0
                && Arrays.equals(incoming.signatures,installed.signatures);
        } catch (Exception e) { return false; }
    }

    private void install(long code) {
        // This method is reached only from the user's Install button.
        if (code!=pendingVersion() || pendingId()<0 || code<=current) return;
        if (!verifyPackage(code)) {
            clearPending();
            toast(tr("No es pot verificar l’APK. Torna a provar la descàrrega oficial.","No se puede verificar la APK. Vuelve a probar la descarga oficial."));
            return;
        }
        try {
            if (Build.VERSION.SDK_INT>=26 && !activity.getPackageManager().canRequestPackageInstalls()) {
                readyShown=false;
                toast(tr("Permet instal·lar actualitzacions des de Rebentaos i torna a l’app.","Permite instalar actualizaciones desde Rebentaos y vuelve a la app."));
                activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));
                return;
            }
            Uri uri=downloads.getUriForDownloadedFile(pendingId());
            if (uri==null) throw new IllegalStateException("Downloaded file unavailable");
            Intent installer=new Intent(Intent.ACTION_VIEW);
            installer.setDataAndType(uri,APK_MIME);
            installer.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.startActivity(installer);
        } catch (Exception e) { openBrowser(code); }
    }

    private void openBrowser(long versionCode) {
        // Fallback is still the exact official release URL, with no arbitrary redirects supplied by web content.
        if(versionCode<=current||versionCode>2100000000L)return;
        try {
            activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(officialUrl(versionCode))));
        } catch(Exception e) { toast(tr("No es pot obrir la descàrrega.","No se puede abrir la descarga.")); }
    }
    private void toast(String message) { Toast.makeText(activity,message,Toast.LENGTH_LONG).show(); }
}
