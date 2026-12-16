
package com.mediclaunch.app;

import android.app.Activity;
import android.Manifest;
import android.os.Build;
import android.app.WallpaperManager;
import android.net.Uri;
import java.io.InputStream;
import java.io.File;
import java.io.FileOutputStream;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.view.WindowManager;
import android.view.View;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.provider.Settings;
import android.util.Base64;
import android.widget.Toast;
import android.view.Gravity;
import android.widget.FrameLayout;
import com.google.android.libraries.ads.mobile.sdk.MobileAds;
import com.google.android.libraries.ads.mobile.sdk.initialization.InitializationConfig;
import com.google.android.libraries.ads.mobile.sdk.banner.AdView;
import com.google.android.libraries.ads.mobile.sdk.banner.AdSize;
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAd;
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAdRequest;
import com.google.android.libraries.ads.mobile.sdk.common.AdLoadCallback;
import com.google.android.libraries.ads.mobile.sdk.common.LoadAdError;
import androidx.webkit.WebViewAssetLoader;
import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {

    private WebView webView;
    private WebViewAssetLoader assetLoader;
    private boolean webViewPageLoaded = false;
    private Intent pendingNotificationIntent;
    private static final int REQUEST_PICK_WALLPAPER = 4101;
    private String pendingWallpaperTarget = "home";

    private FrameLayout rootLayout;
    private FrameLayout adContainer;
    private AdView adView;
    private boolean adsSdkInitialized = false;
    private boolean adBannerRequested = false;
    private boolean adBannerLoadStarted = false;
    private boolean adBannerLoaded = false;

    private static final String ADMOB_APP_ID =
            "ca-app-pub-5550516375657869~2731603830";
    private static final String ADMOB_TEST_BANNER_UNIT_ID =
            "ca-app-pub-3940256099942544/9214589741";

    private void deliverPendingNotification() {
    if (webView == null || !webViewPageLoaded || pendingNotificationIntent == null) {
        return;
    }

    Intent intent = pendingNotificationIntent;
    pendingNotificationIntent = null;

    String requestId = intent.getStringExtra("requestId");
    String responseId = intent.getStringExtra("responseId");
    String notificationType = intent.getStringExtra("notificationType");

    if (!intent.getBooleanExtra("medic_notification", false)) {
        return;
    }

    try {
        JSONObject detail = new JSONObject();
        detail.put("requestId", requestId == null ? "" : requestId);
        detail.put("responseId", responseId == null ? "" : responseId);
        detail.put("type", notificationType == null ? "" : notificationType);

        String javascript =
                "window.dispatchEvent(new CustomEvent('medic-notification-open'," +
                "{detail:" + detail.toString() + "}));";

        webView.evaluateJavascript(javascript, null);

    } catch (Exception e) {
        e.printStackTrace();
    }
}
    public class MedicBridge {

        @JavascriptInterface
        public String getInstalledApps() {
            JSONArray apps = new JSONArray();

            try {
                PackageManager pm = getPackageManager();

                Intent intent = new Intent(Intent.ACTION_MAIN);
                intent.addCategory(Intent.CATEGORY_LAUNCHER);

                List<ResolveInfo> installedApps =
                        pm.queryIntentActivities(intent, 0);

                Collections.sort(installedApps, new Comparator<ResolveInfo>() {
                    @Override
                    public int compare(ResolveInfo a, ResolveInfo b) {
                        return a.loadLabel(pm).toString()
                                .compareToIgnoreCase(b.loadLabel(pm).toString());
                    }
                });

                for (ResolveInfo app : installedApps) {
                    String packageName = app.activityInfo.packageName;

                    if (packageName.equals(getPackageName())) {
                        continue;
                    }

                    JSONObject item = new JSONObject();

                    item.put("name", app.loadLabel(pm).toString());
                    item.put("packageName", packageName);
                    item.put("icon", getAppIcon(app));

                    apps.put(item);
                }

            } catch (Exception e) {
                e.printStackTrace();
            }

            return apps.toString();
        }

        private String getAppIcon(ResolveInfo app) {
            try {
                Drawable drawable = app.loadIcon(getPackageManager());

                int size = 96;
                Bitmap bitmap = Bitmap.createBitmap(
                        size, size, Bitmap.Config.ARGB_8888
                );

                Canvas canvas = new Canvas(bitmap);
                drawable.setBounds(0, 0, size, size);
                drawable.draw(canvas);

                ByteArrayOutputStream output =
                        new ByteArrayOutputStream();

                bitmap.compress(Bitmap.CompressFormat.PNG, 100, output);

                String encoded = Base64.encodeToString(
                        output.toByteArray(),
                        Base64.NO_WRAP
                );

                bitmap.recycle();

                return "data:image/png;base64," + encoded;

            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public boolean launchApp(String packageName) {
            try {
                Intent launchIntent =
                        getPackageManager().getLaunchIntentForPackage(packageName);

                if (launchIntent == null) {
                    return false;
                }

                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(launchIntent);

                return true;

            } catch (Exception e) {
                e.printStackTrace();
                return false;
            }
        }

        @JavascriptInterface
        public void openHomeSettings() {
            try {
                Intent intent = new Intent(Settings.ACTION_HOME_SETTINGS);
                startActivity(intent);
            } catch (Exception e) {
                Intent intent =
                        new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS);
                startActivity(intent);
            }
        }

        @JavascriptInterface
         public boolean isAndroid() {
             return true;
         }

         @JavascriptInterface
         public void showAdMobBanner() {
             runOnUiThread(() -> {
                 adBannerRequested = true;
                 if (adsSdkInitialized) {
                     if (adBannerLoaded) {
                         showAdMobBannerView();
                     } else {
                         loadAdMobBannerIfNeeded();
                     }
                 }
             });
         }

         @JavascriptInterface
         public void hideAdMobBanner() {
             runOnUiThread(() -> {
                 adBannerRequested = false;
                 hideAdMobBannerView();
             });
         }

	        @JavascriptInterface
        public String getFcmToken() {
            return getSharedPreferences("medic_launch_fcm", MODE_PRIVATE)
                    .getString("fcm_token", "");
        }
        @JavascriptInterface
        public void pickWallpaper(String target) {
            runOnUiThread(() -> {
                String selectedTarget = target == null ? "home" : target.toLowerCase();

                if (!selectedTarget.equals("home")
                        && !selectedTarget.equals("lock")
                        && !selectedTarget.equals("both")) {
                    return;
                }

                pendingWallpaperTarget = selectedTarget;

                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");

                try {
                    startActivityForResult(intent, REQUEST_PICK_WALLPAPER);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }
        @JavascriptInterface
        public void setBuiltInWallpaper(String wallpaperId, String target) {
            String selectedTarget = target == null ? "home" : target.toLowerCase();

            if (!selectedTarget.equals("home")
                    && !selectedTarget.equals("lock")
                    && !selectedTarget.equals("both")) {
                return;
            }

            String fileName;
            switch (wallpaperId) {
                case "clinical-flow": fileName = "wallpaper_clinical_flow_1794832210629.jpg"; break;
                case "clinical-white": fileName = "wallpaper_clinical_white_1794832212069.jpg"; break;
                case "midnight-doctor": fileName = "wallpaper_midnight_doctor_1794832209818.jpg"; break;
                case "pharmacy-botanical": fileName = "wallpaper_pharmacy_botanical_1794839434505.jpg"; break;
                case "neon-bioluminescent": fileName = "wallpaper_neon_bioluminescent_1794839435262.jpg"; break;
                case "pastel-maternal": fileName = "wallpaper_pastel_maternal_1794839434573.jpg"; break;
                case "lagos-twilight": fileName = "wallpaper_lagos_twilight_1794839435830.jpg"; break;
                case "molecular-pearl": fileName = "wallpaper_molecular_pearl_1794839436522.jpg"; break;
                case "blood-cells": fileName = "medical_blood_cells_1794840797060.jpg"; break;
                case "blood-lab": fileName = "medical_blood_lab_1794840797824.jpg"; break;
                case "hospital-sunlit": fileName = "hospital_corridor_sunlit_1794840799302.jpg"; break;
                case "hospital-icu-night": fileName = "hospital_icu_night_1794840798476.jpg"; break;
                case "rx-pharmacy-glass": fileName = "rx_pharmacy_mortar_1794840800070.jpg"; break;
                case "rx-capsules": fileName = "rx_capsules_clinical_1794840799809.jpg"; break;
                default: return;
            }

            final int flags;
            if ("lock".equals(selectedTarget)) {
                flags = WallpaperManager.FLAG_LOCK;
            } else if ("both".equals(selectedTarget)) {
                flags = WallpaperManager.FLAG_SYSTEM | WallpaperManager.FLAG_LOCK;
            } else {
                flags = WallpaperManager.FLAG_SYSTEM;
            }

            new Thread(() -> {
                try (InputStream inputStream = getAssets().open("wallpapers/" + fileName)) {
                    WallpaperManager.getInstance(MainActivity.this)
                            .setStream(inputStream, null, true, flags);
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "Wallpaper applied successfully", Toast.LENGTH_SHORT).show());
                } catch (Exception e) {
                    e.printStackTrace();
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "Unable to apply wallpaper", Toast.LENGTH_LONG).show());
                }
            }).start();
        }


        @JavascriptInterface
        public void setSelectedPhotoWallpaper(String target) {
            String selectedTarget = target == null ? "home" : target.toLowerCase();

            if (!selectedTarget.equals("home")
                    && !selectedTarget.equals("lock")
                    && !selectedTarget.equals("both")) {
                return;
            }

            File savedPhoto = new File(getFilesDir(), "selected-wallpaper");

            if (!savedPhoto.exists() || savedPhoto.length() == 0) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "Please choose a photo first", Toast.LENGTH_SHORT).show());
                return;
            }

            final int flags;
            if ("lock".equals(selectedTarget)) {
                flags = WallpaperManager.FLAG_LOCK;
            } else if ("both".equals(selectedTarget)) {
                flags = WallpaperManager.FLAG_SYSTEM | WallpaperManager.FLAG_LOCK;
            } else {
                flags = WallpaperManager.FLAG_SYSTEM;
            }

            new Thread(() -> {
                try (InputStream inputStream = new java.io.FileInputStream(savedPhoto)) {
                    WallpaperManager.getInstance(MainActivity.this)
                            .setStream(inputStream, null, true, flags);

                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "Your photo wallpaper has been applied",
                            Toast.LENGTH_LONG).show());

                } catch (Exception e) {
                    e.printStackTrace();
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "Unable to apply selected photo",
                            Toast.LENGTH_LONG).show());
                }
            }).start();
        }

    }

    private void initializeAdMobSdk() {
        new Thread(() -> {
            try {
                MobileAds.initialize(
                        MainActivity.this,
                        new InitializationConfig.Builder(ADMOB_APP_ID).build(),
                        initializationStatus -> runOnUiThread(() -> {
                            adsSdkInitialized = true;
                            if (adBannerRequested) {
                                loadAdMobBannerIfNeeded();
                            }
                        })
                );
            } catch (Exception e) {
                e.printStackTrace();
            }
        }, "MedicLaunch-AdMob-Init").start();
    }

    private void loadAdMobBannerIfNeeded() {
        if (!adsSdkInitialized || !adBannerRequested || adBannerLoadStarted) {
            return;
        }

        adBannerLoadStarted = true;

        if (adView == null) {
            adView = new AdView(this);
            FrameLayout.LayoutParams adViewParams = new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.WRAP_CONTENT,
                    Gravity.CENTER
            );
            adContainer.addView(adView, adViewParams);
        }

        android.util.DisplayMetrics metrics = getResources().getDisplayMetrics();
        int widthDp = Math.max(1, (int) (metrics.widthPixels / metrics.density));
        AdSize adSize = AdSize.getLargeAnchoredAdaptiveBannerAdSize(this, widthDp);
        BannerAdRequest adRequest =
                new BannerAdRequest.Builder(ADMOB_TEST_BANNER_UNIT_ID, adSize).build();

        adView.loadAd(adRequest, new AdLoadCallback<BannerAd>() {
            @Override
            public void onAdLoaded(BannerAd bannerAd) {
                adBannerLoaded = true;
                if (adBannerRequested) {
                    showAdMobBannerView();
                }
            }

            @Override
            public void onAdFailedToLoad(LoadAdError adError) {
                android.util.Log.w("MedicLaunchAds",
                        "Test banner failed to load: " + adError);
                adBannerLoaded = false;
                adBannerLoadStarted = false;
                hideAdMobBannerView();
            }
        });
    }

    private void showAdMobBannerView() {
        if (!adBannerRequested || !adBannerLoaded || adContainer == null) {
            return;
        }

        adContainer.setVisibility(View.VISIBLE);
        adContainer.post(() -> {
            if (!adBannerRequested || webView == null || adContainer == null) {
                return;
            }

            int bannerHeight = adContainer.getMeasuredHeight();
            FrameLayout.LayoutParams params =
                    (FrameLayout.LayoutParams) webView.getLayoutParams();
            params.bottomMargin = bannerHeight;
            webView.setLayoutParams(params);
        });
    }

    private void hideAdMobBannerView() {
        if (adContainer != null) {
            adContainer.setVisibility(View.GONE);
        }

        if (webView != null && webView.getLayoutParams() instanceof FrameLayout.LayoutParams) {
            FrameLayout.LayoutParams params =
                    (FrameLayout.LayoutParams) webView.getLayoutParams();
            params.bottomMargin = 0;
            webView.setLayoutParams(params);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
if (getIntent() != null &&
        getIntent().getBooleanExtra("medic_notification", false)) {
    pendingNotificationIntent = getIntent();
}
FirebaseMessaging.getInstance().getToken()
        .addOnSuccessListener(token -> {
            getSharedPreferences("medic_launch_fcm", MODE_PRIVATE)
                    .edit()
                    .putString("fcm_token", token)
                    .apply();

            if (webView != null) {
                webView.evaluateJavascript(
                        "window.dispatchEvent(new Event('medic-fcm-token-ready'));",
                        null
                );
            }
        });
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(
                    new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    1001
            );
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER);
        getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));

        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler(
                        "/assets/",
                        new WebViewAssetLoader.AssetsPathHandler(this)
                )
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.TRANSPARENT);
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);

        webView.addJavascriptInterface(
                new MedicBridge(),
                "MedicLauncher"
        );

        webView.setWebViewClient(new WebViewClient() {
	@Override
public void onPageFinished(WebView view, String url) {
    super.onPageFinished(view, url);

    if (url.equals("https://appassets.androidplatform.net/assets/www/index.html")) {
        webViewPageLoaded = true;

        webView.evaluateJavascript(
                "window.dispatchEvent(new Event('medic-fcm-token-ready'));",
                null
        );

        deliverPendingNotification();
    }
}
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("tel".equalsIgnoreCase(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_DIAL, uri)); }
                    catch (Exception e) { Toast.makeText(MainActivity.this, "No phone dialler is available", Toast.LENGTH_LONG).show(); }
                    return true;
                }
                return false;
            }

            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(
                    WebView view,
                    WebResourceRequest request
            ) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }
        });

        webView.setWebChromeClient(new WebChromeClient());

        rootLayout = new FrameLayout(this);

        FrameLayout.LayoutParams webViewParams = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        );
        rootLayout.addView(webView, webViewParams);

        adContainer = new FrameLayout(this);
        adContainer.setBackgroundColor(Color.WHITE);
        adContainer.setVisibility(View.GONE);

        FrameLayout.LayoutParams adContainerParams = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL
        );
        rootLayout.addView(adContainer, adContainerParams);

        setContentView(rootLayout);
        initializeAdMobSdk();

        webView.loadUrl(
                "https://appassets.androidplatform.net/assets/www/index.html"
        );
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode != REQUEST_PICK_WALLPAPER) {
            return;
        }

        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            return;
        }

        Uri selectedUri = data.getData();
        File savedPhoto = new File(getFilesDir(), "selected-wallpaper");

        try (InputStream inputStream = getContentResolver().openInputStream(selectedUri);
             FileOutputStream outputStream = new FileOutputStream(savedPhoto)) {

            if (inputStream == null) {
                throw new IllegalStateException("Unable to open selected image");
            }

            byte[] buffer = new byte[8192];
            int count;

            while ((count = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, count);
            }

            outputStream.flush();

            BitmapFactory.Options options = new BitmapFactory.Options();
            options.inSampleSize = 4;

            Bitmap previewBitmap = BitmapFactory.decodeFile(
                    savedPhoto.getAbsolutePath(), options);

            if (previewBitmap == null) {
                throw new IllegalStateException("Selected file is not a supported image");
            }

            ByteArrayOutputStream previewOutput = new ByteArrayOutputStream();
            previewBitmap.compress(Bitmap.CompressFormat.JPEG, 78, previewOutput);
            previewBitmap.recycle();

            String previewBase64 = Base64.encodeToString(
                    previewOutput.toByteArray(), Base64.NO_WRAP);

            String javascript =
                    "window.dispatchEvent(new CustomEvent('medic-wallpaper-photo-selected'," +
                    "{detail:{preview:'data:image/jpeg;base64," + previewBase64 + "'}}));";

            if (webView != null) {
                webView.evaluateJavascript(javascript, null);
            }

            Toast.makeText(this, "Photo ready to preview", Toast.LENGTH_SHORT).show();

        } catch (Exception e) {
            e.printStackTrace();
            Toast.makeText(this, "Unable to load selected photo", Toast.LENGTH_LONG).show();
        }
    }
    @Override
protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);

    if (intent != null &&
            intent.getBooleanExtra("medic_notification", false)) {
        pendingNotificationIntent = intent;
    }

    if (webView != null) {
        webView.evaluateJavascript(
                "window.dispatchEvent(new Event('medic-launch-home'));",
                null
        );

        deliverPendingNotification();
    }
}
    @Override
    public void onBackPressed() {
    if (webView != null) {
        webView.evaluateJavascript(
            "window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));",
            null
        );
    }
}

    @Override
    protected void onDestroy() {
        if (adView != null) {
            if (adView.getParent() instanceof android.view.ViewGroup) {
                ((android.view.ViewGroup) adView.getParent()).removeView(adView);
            }
            adView.destroy();
            adView = null;
        }

        if (webView != null) {
            webView.destroy();
            webView = null;
        }

        super.onDestroy();
    }
}
