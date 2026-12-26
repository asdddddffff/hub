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

`node pruebas/fusion.js`, y con `xvfb-run -a node pruebas/…`: `enlace.js` (Android por WiFi), `nube.js` (iPhone y PC), `version.js` (actualización) `colores.js` (colores e idioma en la PC) y `safari.js` (motor WebKit, necesita `webkit2gtk-driver`). `node pruebas/voz.js` prueba el botón Hablar y `node pruebas/idiomas.js` avisa si algún texto quedó sin traducir.

## Dónde están los datos

- PC: `%APPDATA%\Hub\datos.json`, y una copia por día de los últimos 14 días en `copias\`.
- iPhone: dentro de la app.
