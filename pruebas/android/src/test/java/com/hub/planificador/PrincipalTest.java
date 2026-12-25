package com.hub.planificador;
import static org.junit.Assert.*;
import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.Config;import org.robolectric.shadows.*;
import android.webkit.*;
@RunWith(RobolectricTestRunner.class) @Config(sdk=34)
public class PrincipalTest {
  static WebResourceRequest q(String u){return new WebResourceRequest(){public android.net.Uri getUrl(){return android.net.Uri.parse(u);}public boolean isForMainFrame(){return true;}public boolean isRedirect(){return false;}public boolean hasGesture(){return false;}public String getMethod(){return "GET";}public java.util.Map<String,String> getRequestHeaders(){return new java.util.HashMap<>();}};}
  static Object llama(Object p,String n,Object... a)throws Exception{for(java.lang.reflect.Method m:p.getClass().getMethods())if(m.getName().equals(n)){assertNotNull(n,m.getAnnotation(JavascriptInterface.class));m.setAccessible(true);return m.invoke(p,a);}throw new AssertionError(n);}
  @Test public void anda()throws Exception{
    ActivityController<Principal> c=Robolectric.buildActivity(Principal.class).setup();Principal a=c.get();
    WebView w=(WebView)((android.view.ViewGroup)a.findViewById(android.R.id.content)).getChildAt(0);ShadowWebView s=Shadows.shadowOf(w);
    assertEquals("https://hub.app.local/index.html",s.getLastLoadedUrl());
    WebResourceResponse r=s.getWebViewClient().shouldInterceptRequest(w,q("https://hub.app.local/index.html"));
    String h=new String(Red.todo(r.getData()),"UTF-8");assertEquals("text/html",r.getMimeType());assertTrue(h.contains("<title>Hub</title>")&&h.contains("fcon"));
    assertEquals("font/woff2",s.getWebViewClient().shouldInterceptRequest(w,q("https://hub.app.local/fuentes/onest-latin-wght-normal.woff2")).getMimeType());
    assertEquals(404,s.getWebViewClient().shouldInterceptRequest(w,q("https://example.com/x")).getStatusCode());
    assertTrue(s.getWebViewClient().shouldOverrideUrlLoading(w,q("https://example.com/")));
    Object p=s.getJavascriptInterface("Nativo");assertNull(llama(p,"leer"));llama(p,"guardar","{\"ñ\":1}");assertEquals("{\"ñ\":1}",llama(p,"leer"));assertNotNull(llama(p,"nombre"));
    llama(p,"copiar","hola");Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();assertEquals("hola",((android.content.ClipboardManager)a.getSystemService("clipboard")).getPrimaryClip().getItemAt(0).getText().toString());
    llama(p,"pedir",7,"http://127.0.0.1:9/hub","x");Thread.sleep(1500);Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();assertEquals("__nat(7,{e:0,t:\"\"})",s.getLastEvaluatedJavascript());
    llama(p,"dictar");Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();android.content.Intent i=Shadows.shadowOf(a).getNextStartedActivityForResult().intent;assertEquals("es-AR",i.getStringExtra("android.speech.extra.LANGUAGE"));
    Shadows.shadowOf(a).receiveResult(i,-1,new android.content.Intent().putStringArrayListExtra("android.speech.extra.RESULTS",new java.util.ArrayList<>(java.util.List.of("comprar \"pan\""))));assertEquals("__dictado(\"comprar \\\"pan\\\"\")",s.getLastEvaluatedJavascript());
    a.onBackPressed();assertTrue(s.getLastEvaluatedJavascript().contains("__atras"));
    assertTrue(a.getDrawable(a.getApplicationInfo().icon) instanceof android.graphics.drawable.AdaptiveIconDrawable);assertEquals("Hub",a.getApplicationInfo().loadLabel(a.getPackageManager()).toString());
    c.pause().stop().destroy();
  }
}
