<div align="center">

<a href="https://github.com/pianelli123-rgb/stickerador/releases/latest">
  <img src="./banner.svg" alt="Stickerador - Editor local para Windows" width="100%">
</a>

<br><br>

<img src="https://img.shields.io/github/v/release/pianelli123-rgb/stickerador?label=Versi%C3%B3n&color=10b981&labelColor=0b141a&style=for-the-badge" alt="Última versión">
&nbsp;
<img src="https://img.shields.io/github/downloads/pianelli123-rgb/stickerador/total?label=Descargas&color=0ea5e9&labelColor=0b141a&style=for-the-badge" alt="Descargas totales">
&nbsp;
<img src="https://img.shields.io/github/last-commit/pianelli123-rgb/stickerador?label=Actualizado&color=0d9488&labelColor=0b141a&style=for-the-badge" alt="Último cambio">

<br><br>

<p>
  <a href="#descargas"><b>Descargas</b></a> &nbsp;·&nbsp;
  <a href="#flujo"><b>Cómo funciona</b></a> &nbsp;·&nbsp;
  <a href="#funciones"><b>Qué trae</b></a> &nbsp;·&nbsp;
  <a href="#guia"><b>Guías y atajos</b></a> &nbsp;·&nbsp;
  <a href="#arquitectura"><b>Por dentro</b></a> &nbsp;·&nbsp;
  <a href="#faq"><b>FAQ</b></a>
</p>

</div>

---

<a id="descargas"></a>
## Descargas

<div align="center">

<a href="https://github.com/pianelli123-rgb/stickerador/releases/latest/download/Stickerador-Instalador.exe">
  <img src="./btn-instalador.svg" alt="Descargar Stickerador-Instalador.exe" width="350">
</a>
&nbsp;&nbsp;&nbsp;
<a href="https://github.com/pianelli123-rgb/stickerador/releases/download/emojis%2Fpack/emojis-pack.zip">
  <img src="./btn-pack.svg" alt="Descargar emojis-pack.zip" width="350">
</a>

<br>

<sub>El instalador baja siempre la versión marcada como <b>Latest</b> · Si preferís revisar notas de cada versión, entrá a <a href="https://github.com/pianelli123-rgb/stickerador/releases">Releases</a>.</sub>

</div>

> [!TIP]
> ¿Primera vez con Stickerador? Bajá el **Instalador**, ejecutalo y después usá **Opciones → Subir stickers** si sumás el pack `.zip`. Cuando termines de editar una imagen, apretá **`Ctrl + C`** y pegala directo en el chat sin guardar archivos intermedios.

---

<a id="flujo"></a>
## Del archivo crudo al envío en 4 pasos

Todo pasa dentro de tu máquina, en un único lienzo donde el comprobante, los tapados y los stickers se mueven y escalan siempre juntos:

```mermaid
flowchart LR
    A["📂 Abrir<br/>Imagen, PDF o .stk"] --> B["🔍 Detectar datos<br/>OCR offline (español)"]
    A --> C["🎨 Editar<br/>Blur, lápiz y stickers"]
    B --> D["👁️ Revisar<br/>Capas y vista previa"]
    C --> D
    D --> E["📦 Lote<br/>Aplicar plantilla"]
    D --> F["⚡ Compartir<br/>PNG, JPG o Ctrl+C"]
    E --> F
```

---

<a id="funciones"></a>
## Qué resuelve (y cómo)

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🔒 Tapado inteligente sin internet</h3>
      El botón <b>Detectar datos</b> corre OCR local en español para localizar fechas, horas, nombres, CUIT, CVU/CBU, alias, destino, banco, entidad receptora, PSP, número de operación y pie. Elegís qué marcar y lo complementás con difuminado (pincel o recuadro) y lápiz libre.
    </td>
    <td width="50%" valign="top">
      <h3>🧩 Capas, recorte y vista unificada</h3>
      Cada sticker y tapado aparece en el <b>Panel de capas</b> para seleccionarlo, subirlo, bajarlo o borrarlo sin pelear con el clic. El zoom (<code>Ctrl + ruedita</code>) y el movimiento desplazan solo la vista, sin desfasar jamás el archivo exportado. También recorta y rota 90°.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📋 Plantillas y lotes con vista previa</h3>
      Guardá una distribución una vez y aplicásela a varios comprobantes en cadena. Antes de guardar cada salida podés correr la detección de datos, aceptar, saltear o frenar el lote sin sorpresas.
    </td>
    <td width="50%" valign="top">
      <h3>💾 Proyectos .stk y recuperación real</h3>
      Guardá el trabajo editable como <code>.stk</code> para retomarlo otro día. Si cerrás la app por error con algo abierto, guarda el estado al momento y al volver te pregunta si querés seguir donde lo dejaste. Además guarda historial local.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🎭 Stickers a tu medida</h3>
      Subí tus propias imágenes o packs en carpeta, rotalas, espejalas, ajustales tamaño o distribuilas al azar sobre el lienzo. Todo queda guardado localmente para no volver a cargarlo cada vez que abrís el programa.
    </td>
    <td width="50%" valign="top">
      <h3>⚙️ Comportamiento de programa real</h3>
      Ventana que recuerda tamaño y posición, arranque sin pantallazo blanco, temas visuales, selector de idioma, menú nativo, aviso automático de actualizaciones y <b>selector de versiones</b> en <i>Opciones</i> para moverte entre releases (desde <code>v1.3.14</code>).
    </td>
  </tr>
</table>

> [!IMPORTANT]
> **Dos reglas antes de enviar nada:**
> 1. **El OCR es una ayuda, no una garantía.** Revisá visualmente el resultado antes de compartirlo, porque alguna tipografía o captura borrosa puede esquivar la detección.
> 2. **Nunca mandes un `.stk` a otra persona.** Los proyectos editables y la recuperación automática conservan la imagen original sin tapar. Compartí siempre la imagen exportada (**PNG** o **JPG**).

---

<a id="guia"></a>
## Guías rápidas, atajos y detalles

<details open>
<summary><b>🚀 Instalación, carga del pack y desinstalación</b></summary>
<br>

1. Bajá **`Stickerador-Instalador.exe`** desde el botón de arriba y ejecutalo.
2. Si aparece el aviso *"Windows protegió su PC"* (SmartScreen), tocá **Más información** → **Ejecutar de todas formas**.
3. **Para sumar el pack de stickers:** descargá y descomprimí **`emojis-pack.zip`**. En la app abrí **Stickers → Subir stickers** y elegí los archivos de la carpeta.
4. **Actualizaciones y versiones:** la app avisa sola cuando sale un release nuevo. Para probar o volver a una versión anterior, abrí **Opciones → Versiones**.
5. **Desinstalar:** dentro de la app, entrá a **Opciones → Desinstalar Stickerador**.

</details>

<details>
<summary><b>⌨️ Mapa completo de atajos de teclado</b></summary>
<br>

| Categoría | Atajo | Acción |
| :--- | :--- | :--- |
| **Archivo** | `Ctrl + O` | Abrir imagen o PDF |
| **Proyecto** | `Ctrl + S` | Guardar proyecto editable `.stk` |
| **Proyecto** | `Ctrl + Shift + O` | Abrir proyecto `.stk` |
| **Exportar** | `Ctrl + E` | Exportar como PNG |
| **Exportar** | `Ctrl + Shift + E` | Exportar como JPG |
| **Portapapeles** | `Ctrl + C` | Copiar imagen lista para pegar |
| **Edición** | `Ctrl + Z` / `Ctrl + Y` | Deshacer / rehacer |
| **Edición** | `Flechas` / `Shift + Flechas` | Mover el elemento elegido (preciso / rápido) |
| **Edición** | `Supr` | Eliminar el sticker o elemento elegido |
| **Vista** | `Ctrl + ruedita` | Zoom unificado sobre el lienzo |
| **Vista** | `Ctrl + 0` | Centrar y encuadrar vista |

</details>

<details>
<summary><b>🔍 Qué campos detecta el OCR offline</b></summary>
<br>

El motor (`tesseract.js` + modelo de español empaquetado) lee la imagen localmente y te propone recuadros para tapar en los siguientes campos antes de confirmar:

* Fechas y horas
* Nombres y datos de destino
* CUIT y CVU / CBU
* Alias, banco y entidad receptora
* Línea de PSP, número de operación y pie de página

Vos decidís con casillas cuáles dejar tapados y cuáles desmarcar antes de aplicar el difuminado.

</details>

<a id="arquitectura"></a>
<details>
<summary><b>🛠️ Cómo funciona por dentro (privacidad y arquitectura)</b></summary>
<br>

* **Motor de escritorio:** Electron + menú nativo + `electron-updater` apuntando directo a GitHub Releases (`latest.yml` + `blockmap` para actualizaciones diferenciales).
* **Procesamiento visual:** Canvas 2D local con transformación de vista separada de la exportación (el zoom no degrada ni corre coordenadas).
* **OCR sin nube:** `tesseract.js` con el paquete de idioma `@tesseract.js-data/spa` incluido dentro del instalador — cero llamadas a APIs externas.
* **Persistencia local:** proyectos en `.stk`, historial de trabajos en `IndexedDB` del propio equipo y estado de recuperación guardado en disco ante cierres.
* **Cero telemetría:** ninguna imagen, captura ni PDF sale de tu PC.

</details>

<a id="faq"></a>
<details>
<summary><b>❓ Preguntas frecuentes</b></summary>
<br>

* **¿Necesito internet para usar Stickerador?**
  No. Todo el editor, el OCR, las plantillas y los proyectos corren 100% sin conexión. Solo usa internet si tocás **Buscar actualizaciones** o cambiás de versión en **Opciones → Versiones**.

* **¿Por qué Windows muestra *"Windows protegió su PC"* al instalar?**
  Porque el instalador no tiene un certificado pago de firma de código de Microsoft. Es habitual en proyectos independientes publicados en GitHub.

* **¿Por qué el instalador pesa ~136 MB?**
  Porque empaqueta el entorno de escritorio (Electron) junto con el motor OCR y el diccionario en español para que funcione offline apenas lo instalás, sin bajar componentes extra.

* **¿Cuál es la diferencia entre guardar `.stk` y exportar PNG/JPG?**
  El **`.stk`** es tu archivo de trabajo (conserva la imagen original y todas las capas para seguir editando). **PNG/JPG** aplana todo con los tapados aplicados: ese es el archivo seguro para enviar.

* **¿Puedo volver a una versión vieja si algo cambia?**
  Sí. En **Opciones → Versiones** ves la lista de releases publicados desde `v1.3.14` con la instalada marcada.

</details>

---

<div align="center">

<sub><b>Stickerador</b> · Hecho para Windows · Procesamiento 100% local</sub><br>
<sub><a href="https://github.com/pianelli123-rgb/stickerador/releases">Todas las versiones</a> · <a href="https://github.com/pianelli123-rgb/stickerador/releases/tag/emojis%2Fpack">Pack de stickers</a> · <a href="https://github.com/pianelli123-rgb/stickerador/issues">Reportar un error o sugerencia</a></sub>

</div>
