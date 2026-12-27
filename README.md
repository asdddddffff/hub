# Hub

Planificador personal para la PC (Windows) y el iPhone. También hay una versión para Android.

- **Página para el iPhone:** https://asdddddffff.github.io/hub/
- **Instalador para la PC:** https://asdddddffff.github.io/hub/pc/Hub-PC.zip

Los datos no están en este repositorio. Quedan en cada equipo y, si se conectan, viajan cifrados (AES-256) por el repositorio privado `hub-datos` de la misma cuenta. GitHub no tiene la llave.

## Carpetas

- `web/`: las pantallas, iguales en todos lados. `web/sinc.js` une y cifra los datos.
- `web/idiomas.js`: traducciones al inglés y al portugués. La clave es el texto en español.
- `pc/`: aplicación de Windows (Electron). `arranque.js` elige la versión más nueva que se haya bajado.
- `sitio/`: lo que convierte `web/` en la página del iPhone.
- `liviano/`: instalador de la PC, que baja Electron de su sitio oficial.
- `android/`: aplicación de Android. La firma no se sube.
- `docs/`: **se genera sola**, no se edita. Es lo que publica GitHub Pages.
- `pruebas/`: ver abajo.

## Sacar una versión nueva

1. Subí el número en `web/version.js` y en `pc/package.json`. Tienen que ser iguales.
2. `cd pc && npm install && cd .. && node sitio/armar.js`
3. Subí los cambios a `main`.

La PC busca versiones al abrir y cada 3 horas, comprueba la descarga y la usa al reabrir. Si la nueva falla dos veces, vuelve a la instalada. El iPhone se actualiza al abrir la app.

Si cambia el número grande de Electron, hay que reinstalar la PC a mano: la app avisa y da el enlace. Actualizá también la versión y la suma en `liviano/Hub-PC/archivos/instalar.ps1`.

## Pruebas

`node pruebas/fusion.js`, y con `xvfb-run -a node pruebas/…`: `enlace.js` (Android por WiFi), `nube.js` (iPhone y PC), `version.js` (actualización) `colores.js` (colores e idioma en la PC) y `safari.js` (motor WebKit, necesita `webkit2gtk-driver`). `node pruebas/anio.js` prueba «Tu año», `node pruebas/clima.js` la temperatura, `node pruebas/mov.js` y `node pruebas/mov2.js` el movimiento, `node pruebas/dias.js` la temperatura de otros días, `node pruebas/widget.js` el widget del iPhone (`web/widget.js`, para Scriptable), `node pruebas/boton.js` el botón del widget y que se actualice solo, `node pruebas/cuadros.js` los cuadros para completar y el tacho, `node pruebas/lugares.js` que los avisos no se queden sin lugar, `node pruebas/avisos.js` y `avisos-pc.js` los recordatorios (`web/avisos.js`), `node pruebas/accesos.js` prueba los accesos directos de Windows, `node pruebas/voz.js` prueba el botón Hablar y `node pruebas/idiomas.js` avisa si algún texto quedó sin traducir.

`node pruebas/listado.js` prueba «Hacer listado» (las cosas para hacer que Claude saca de las notas). `node pruebas/claude.js` (teléfono) y `xvfb-run -a node pruebas/claude-pc.js` (PC) prueban el chat contra una API de mentira.

## Claude

Opcional: sin clave, Hub funciona igual y no manda nada. `web/claude.js` tiene las instrucciones, las herramientas y la vuelta de cada mensaje; la pantalla está en `web/index.html`; `web/claude-sdk.js` es el SDK oficial empaquetado (licencia al lado) y se carga recién al usarlo.

- La clave es de cada persona y de cada equipo. En la PC queda cifrada y solo la conoce `pc/main.js`; en el iPhone queda en la app. Nunca se sincroniza.
- El cerebro y las charlas son datos como los demás: se sincronizan cifrados.
- En la PC, cada archivo, programa o comando pide permiso con una ventana del sistema que la página no controla.
- Cada mes tiene un tope de gasto estimado, que se cambia en la pantalla del chat.

## Dónde están los datos

- PC: `%APPDATA%\Hub\datos.json`, y una copia por día de los últimos 14 días en `copias\`.
- iPhone: dentro de la app.

## Datos y código de terceros

Movimiento (`web/mov.js`): patrones de [transitions.dev](https://transitions.dev), de Jakub Antalik. Temperatura: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, gratis para uso no comercial). Ciudades: [GeoNames](https://www.geonames.org/) (CC BY 4.0). El lugar se reconoce en el propio equipo; a Open-Meteo solo le llega la ciudad más cercana.
