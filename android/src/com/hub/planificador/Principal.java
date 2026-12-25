package com.hub.planificador;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.util.AtomicFile;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

public class Principal extends Activity {
    private static final String CASA = "hub.app.local";
    private WebView web;
    private AtomicFile datos;
    private final ExecutorService hilos = Executors.newFixedThreadPool(2);

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        datos = new AtomicFile(new File(getFilesDir(), "datos.json"));
        crear();
    }

    private void crear() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x21, 0x0E, 0x15));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        web.setWebViewClient(new Cliente());
        web.addJavascriptInterface(new Puente(), "Nativo");
        setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl("https://" + CASA + "/index.html");
    }

    /** Las pantallas salen de adentro de la app: nunca se pide nada a internet. */
    private final class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            String p = u.getPath();
            if (CASA.equals(u.getHost()) && p != null && !p.contains("..")) {
                try {
                    String tipo = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : "font/woff2";
                    return new WebResourceResponse(tipo, tipo.startsWith("text") ? "utf-8" : null, getAssets().open("web" + p));
                } catch (IOException e) {
                    // sigue abajo
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            return !CASA.equals(q.getUrl().getHost());
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v == web) {
                ((ViewGroup) v.getParent()).removeView(v);
                v.destroy();
                crear();
            }
            return true;
        }
    }

    private void js(final String codigo) {
        runOnUiThread(new Runnable() {
            @Override public void run() { if (!isDestroyed()) web.evaluateJavascript(codigo, null); }
        });
    }

    private final class Puente {
        @JavascriptInterface public String leer() {
            try { return new String(datos.readFully(), "UTF-8"); } catch (IOException e) { return null; }
        }

        @JavascriptInterface public void guardar(String s) {
            synchronized (datos) {
                FileOutputStream o = null;
                try {
                    o = datos.startWrite();
                    o.write(s.getBytes("UTF-8"));
                    datos.finishWrite(o);
                } catch (IOException e) {
                    if (o != null) datos.failWrite(o);
                    avisar("No pude guardar. Fijate si el celular tiene espacio.");
                }
            }
        }

        @JavascriptInterface public String nombre() { return Build.MODEL; }

        @JavascriptInterface public void copiar(final String t) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Hub", t));
                }
            });
        }

        @JavascriptInterface public void pedir(final int id, final String url, final String cuerpo) {
            hilos.execute(new Runnable() {
                @Override public void run() {
                    Red.Respuesta r = Red.pedir(url, cuerpo);
                    js("__nat(" + id + ",{e:" + r.estado + ",t:" + JSONObject.quote(r.texto) + "})");
                }
            });
        }

        @JavascriptInterface public void buscar(final int id, final int puerto) {
            hilos.execute(new Runnable() {
                @Override public void run() { js("__nat(" + id + ",{l:" + new JSONArray(Red.buscar(puerto)) + "})"); }
            });
        }

        @JavascriptInterface public void dictar() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-AR");
                    i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Contame qué tenés en la cabeza");
                    try { startActivityForResult(i, 7); } catch (Exception e) { avisar("Este celular no tiene dictado. Usá el micrófono del teclado."); }
                }
            });
        }
    }

    private void avisar(final String t) {
        runOnUiThread(new Runnable() {
            @Override public void run() { Toast.makeText(Principal.this, t, Toast.LENGTH_LONG).show(); }
        });
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        if (q != 7 || r != RESULT_OK || d == null) return;
        ArrayList<String> l = d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (l != null && !l.isEmpty()) js("__dictado(" + JSONObject.quote(l.get(0)) + ")");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.__atras?__atras():0", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"1".equals(v)) moveTaskToBack(true); }
        });
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }

    @Override protected void onResume() { super.onResume(); web.onResume(); }

    @Override protected void onDestroy() {
        hilos.shutdownNow();
        ((ViewGroup) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
