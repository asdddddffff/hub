package com.hub.planificador;
/** Prueba la conexión del celular contra un servidor: ProbarRed <puerto> */
public class ProbarRed {
    public static void main(String[] a) {
        int p = Integer.parseInt(a[0]);
        long t = System.currentTimeMillis();
        java.util.List<String> l = Red.buscar(p);
        System.out.println("buscar " + l + " en " + (System.currentTimeMillis() - t) + " ms, vecinos " + Red.vecinos().size());
        Red.Respuesta r = Red.pedir("http://127.0.0.1:" + p + "/hub", "ñandú");
        System.out.println("eco " + r.estado + " " + r.texto);
        System.out.println("mala " + Red.pedir("http://127.0.0.1:" + p + "/mal", "x").estado + ", cerrada " + Red.pedir("http://127.0.0.1:9/hub", "x").estado);
    }
}
