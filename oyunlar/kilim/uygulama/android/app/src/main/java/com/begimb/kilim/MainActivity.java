package com.begimb.kilim;

import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

/** iPhone'daki gibi: oyun ekranın tamamını kaplar, telefonun yazı boyutu ayarı oyunu bozmaz, kenarda esneme olmaz. */
public class MainActivity extends BridgeActivity {

    private static final int GUVENLI_ALAN_VEREN_WEBVIEW = 140;
    private int ust, alt;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Çubukların arkasına sistemin yarı saydam perdesi de konmaz
        SystemBarStyle saydam = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT);
        EdgeToEdge.enable(this, saydam, saydam);
        gezinmeSimgeleri();
        if (bridge == null) return; // telefonda WebView yok
        WebView web = bridge.getWebView();
        web.getSettings().setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        if (webViewSurumu() < GUVENLI_ALAN_VEREN_WEBVIEW) tamEkran();
    }

    // Okunamazsa eski sayılır: payı biz yazarız, oyun yine doğru yerleşir
    private int webViewSurumu() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        try {
            return Integer.parseInt(p.versionName.split("\\D")[0]);
        } catch (RuntimeException e) {
            return 0;
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        gezinmeSimgeleri();
    }

    // Altta hep koyu ahşap var: gezinme simgeleri açık renk. Capacitor iki çubuğu aynı renge boyar; biz de sıraya girip ondan sonra değiştiririz.
    private void gezinmeSimgeleri() {
        View v = getWindow().getDecorView();
        v.post(() -> WindowCompat.getInsetsController(getWindow(), v).setAppearanceLightNavigationBars(false));
    }

    // Eski WebView güvenli alanı sayfaya bildirmez; Capacitor bu yüzden oyunu çubukların arasına alır, üstte ve altta düz renk kalır.
    // Onun yerine oyun tam ekran olur, payı (--u, --a; index.html) biz yazarız.
    private void tamEkran() {
        ViewCompat.setOnApplyWindowInsetsListener(getWindow().getDecorView(), (v, i) -> {
            Insets c = i.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int klavye = i.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            v.setPadding(0, 0, 0, klavye);
            ust = c.top;
            alt = Math.max(0, c.bottom - klavye);
            payYaz();
            return new WindowInsetsCompat.Builder(i)
                .setInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(), Insets.NONE)
                .build();
        });
        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageCommitVisible(WebView view, String url) {
                payYaz();
            }
        });
    }

    private void payYaz() {
        float d = getResources().getDisplayMetrics().density;
        bridge.getWebView().evaluateJavascript("for(const [k,v] of [['--u'," + (int) Math.ceil(ust / d) + "],['--a'," + (int) Math.ceil(alt / d) + "]])document.documentElement.style.setProperty(k,v+'px')", null);
    }
}
