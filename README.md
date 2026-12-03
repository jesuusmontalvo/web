# Mi portafolio

Portafolio personal — https://jesuusmontalvo.github.io/web/

Sitio estático (HTML + CSS + JavaScript sin frameworks), publicado con GitHub Pages.

## Estructura

```
web/
├── index.html          # Contenido de todas las secciones
├── styles.css          # Estilos (tokens de tema claro/oscuro al inicio)
├── script.js           # Tema, canvas del hero, navegación, pestañas, diagramas
├── i18n.js             # Traducción al español (botón EN | ES)
├── icon.jpeg           # Favicon / imagen para redes
├── assets/
│   ├── icons/          # Íconos SVG de herramientas (locales, sin CDN)
│   └── cv/             # Aquí va tu CV en PDF (ver abajo)
└── googlefc8c….html    # Verificación de Google Search Console (no borrar)
```

> **Zona protegida:** el bloque `.section-with-canvas` y la sección "2. HERO" de
> `script.js` contienen la animación original de la red neuronal. No cambies sus
> valores (`maxnodos`, `maxDistancia`, velocidades, colores) salvo que quieras
> cambiar su aspecto.

## Cómo cambiar el CV

Los botones de **CV** (barra de navegación, hero y contacto) apuntan a
`assets/cv/Jesus-Montalvo-CV.pdf`. **Mientras ese archivo no exista, los botones se
ocultan solos**, así que el sitio nunca muestra un enlace roto.

1. Exporta tu CV de Word a PDF (en Word: *Archivo → Guardar como → PDF*).
   El sitio es público: considera quitar tu número de teléfono antes de exportar.
2. Renómbralo exactamente `Jesus-Montalvo-CV.pdf`.
3. Cópialo a la carpeta `assets/cv/` (créala si no existe).
4. Publica:
   ```powershell
   git add assets/cv/Jesus-Montalvo-CV.pdf
   git commit -m "Actualizar CV"
   git push
   ```

Para **actualizarlo** después, reemplaza el archivo con el mismo nombre y repite el
paso 4. Si el navegador sigue mostrando la versión vieja, recarga con `Ctrl + F5`.

¿Quieres usar otro nombre de archivo? Busca `Jesus-Montalvo-CV.pdf` en `index.html`
(aparece 3 veces) y reemplázalo en las tres.

## Cómo añadir certificaciones

La sección *Certifications* está dentro de **05 Education** y permanece **oculta
mientras no haya ninguna**. En cuanto añades la primera, aparecen solos el bloque y
el título "& certifications".

En `index.html`, busca `<ul class="cert-list"></ul>` y pon una `<li>` por
certificación **dentro** de esa lista:

```html
<ul class="cert-list">
  <li class="cert">
    <img src="assets/icons/certificate.svg" alt="">
    <div>
      <h4>Microsoft Certified: Fabric Data Engineer Associate (DP-700)</h4>
      <p>Microsoft · 2027</p>
      <a href="https://learn.microsoft.com/api/credentials/share/..." target="_blank" rel="noopener">Verify credential</a>
    </div>
  </li>
</ul>
```

- `h4`: nombre oficial de la certificación.
- `p`: emisor y año.
- `a`: enlace de verificación (Credly, Microsoft Learn, Coursera…). Si no tienes, borra esa línea.
- Para mostrar el logo del emisor, cambia `certificate.svg` por un ícono de
  `assets/icons/` (por ejemplo `azure.svg`).

Hay una plantilla igual en un comentario justo encima del bloque, en `index.html`.

## Idioma (EN | ES)

Por defecto el sitio se muestra **en español y en modo claro**. Si el visitante elige
otro idioma o tema, su elección se recuerda en su navegador.

El texto base está en inglés en `index.html` y la versión en español sale de
`i18n.js`, que son pares `"texto en inglés": "texto en español"`. El botón **EN | ES**
(junto al de tema) cambia entre ambos. Enlaces directos: `…/web/?lang=en` (inglés) o
`…/web/?lang=es` (español).

Para cambiar los valores por defecto: el idioma está en `i18n.js` (`let lang = 'es'`) y
en el script del `<head>` de `index.html`; el tema en `script.js` (`initialTheme`) y en el
script justo después de `<body>`.

- **Cambias un texto en `index.html`:** busca el texto viejo en `i18n.js` y
  actualiza la clave (la parte izquierda) y su traducción.
- **Añades un texto nuevo** (por ejemplo, una certificación): agrega su par en `i18n.js`.
  Si no lo haces, en español se mostrará en inglés; no se rompe nada.
- Para ver qué textos no tienen traducción, abre la consola del navegador
  (F12) y ejecuta `__i18nMissing()`.

## Cómo añadir un ícono de herramienta

1. Guarda el SVG en `assets/icons/nombre.svg`.
   Fuentes recomendadas: [Devicon](https://devicon.dev) o [Iconify](https://icon-sets.iconify.design)
   (descarga en `https://api.iconify.design/<set>/<icono>.svg`).
2. Úsalo en una etiqueta: `<li class="chip"><img src="assets/icons/nombre.svg" alt="">Nombre</li>`.
3. Si el logo es oscuro, cambia su color en el SVG por un tono medio (p. ej. `#8b949e`)
   para que se vea en los temas claro y oscuro.

Niveles de las etiquetas en *Technical skills*: `chip--core`, `chip--pro`,
`chip--fam`, `chip--lab` (proyectos personales) o sin clase (herramienta usada dentro
de un proyecto).

## Desarrollo local

```powershell
python -m http.server 8000
# abre http://localhost:8000
```

Abrir `index.html` con doble clic también funciona, pero en ese modo los botones de CV
se ocultan, porque el navegador no puede comprobar si el PDF existe.

## Créditos de íconos

- [Devicon](https://github.com/devicons/devicon) — MIT
- [Simple Icons](https://simpleicons.org) — CC0
- [SVG Logos](https://github.com/gilbarbara/logos) — CC0
- [Tabler Icons](https://tabler.io/icons) — MIT
- [vscode-icons](https://github.com/vscode-icons/vscode-icons) — MIT

Las marcas y logotipos pertenecen a sus respectivos dueños y se usan solo para
identificar las tecnologías utilizadas.
