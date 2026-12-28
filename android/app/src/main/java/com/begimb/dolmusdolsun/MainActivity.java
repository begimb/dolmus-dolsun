package com.begimb.dolmusdolsun;

import android.graphics.Color;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Oyunun zemini hep koyu: simgeler açık renk, gezinme çubuğunun arkasında perde yok (iPhone gibi)
        EdgeToEdge.enable(this, SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT));
        // Telefonun yazı boyutu ayarı WebView'da oyunu büyütüp taşırıyor; iPhone'da bu ayar oyuna etki etmez
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
