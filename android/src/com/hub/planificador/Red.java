package com.hub.planificador;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.Proxy;
import java.net.Socket;
import java.net.URL;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** Conexión directa con la PC. No usa nada de Android, así se puede probar aparte. */
final class Red {
    static final class Respuesta { int estado; String texto = ""; }

    static Respuesta pedir(String url, String cuerpo) {
        Respuesta r = new Respuesta();
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection(Proxy.NO_PROXY);
            c.setConnectTimeout(2500);
            c.setReadTimeout(12000);
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("Content-Type", "text/plain");
            byte[] b = cuerpo.getBytes("UTF-8");
            c.setFixedLengthStreamingMode(b.length);
            OutputStream o = c.getOutputStream();
            o.write(b);
            o.close();
            r.estado = c.getResponseCode();
            if (r.estado == 200) r.texto = new String(todo(c.getInputStream()), "UTF-8");
        } catch (Exception e) {
            r.estado = 0;
        } finally {
            if (c != null) c.disconnect();
        }
        return r;
    }

    static byte[] todo(InputStream i) throws java.io.IOException {
        try {
            ByteArrayOutputStream s = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            int n;
            while ((n = i.read(b)) > 0) {
                s.write(b, 0, n);
                if (s.size() > 40000000) throw new java.io.IOException("muy grande");
            }
            return s.toByteArray();
        } finally {
            i.close();
        }
    }

    /** Direcciones del mismo WiFi que tienen abierto ese puerto. */
    static List<String> buscar(final int puerto) {
        final List<String> hay = Collections.synchronizedList(new ArrayList<String>());
        ExecutorService e = Executors.newFixedThreadPool(64);
        for (final String ip : vecinos()) {
            e.execute(new Runnable() {
                @Override public void run() {
                    Socket s = new Socket(Proxy.NO_PROXY);
                    try {
                        s.connect(new InetSocketAddress(ip, puerto), 900);
                        hay.add(ip);
                    } catch (Exception x) {
                        // no contesta: no es la PC
                    } finally {
                        try { s.close(); } catch (Exception x) { /* nada */ }
                    }
                }
            });
        }
        e.shutdown();
        try { e.awaitTermination(12, TimeUnit.SECONDS); } catch (InterruptedException x) { Thread.currentThread().interrupt(); }
        e.shutdownNow();
        synchronized (hay) { return new ArrayList<String>(hay); }
    }

    static Set<String> vecinos() {
        Set<String> r = new LinkedHashSet<String>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback() || n.isPointToPoint()) continue;
                for (InterfaceAddress a : n.getInterfaceAddresses()) {
                    InetAddress d = a.getAddress();
                    if (!(d instanceof Inet4Address) || !d.isSiteLocalAddress()) continue;
                    byte[] b = d.getAddress();
                    String p = (b[0] & 255) + "." + (b[1] & 255) + "." + (b[2] & 255) + ".";
                    for (int i = 1; i < 255; i++) if (i != (b[3] & 255)) r.add(p + i);
                }
            }
        } catch (Exception e) {
            // sin red: lista vacía
        }
        return r;
    }

    private Red() { }
}
