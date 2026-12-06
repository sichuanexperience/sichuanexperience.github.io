# Sichuan Experience

Diario de aprendizaje de la cocina de Sichuan en Zaragoza. Sitio estático en español, con Astro, TypeScript, Markdown, Pagefind, RSS y GitHub Pages.

## Desarrollo

Usa Node 22.23.5, fijado en `.nvmrc`, y npm 11.16.0. En WSL se puede utilizar el gestor de versiones habitual o un Node local aislado. Usa `npm ci` para respetar el lockfile.

```bash
npm ci
npm run dev
npm run check
npm run build
npm test
npm run preview
```

`build` compila Astro e indexa `dist` con Pagefind. El buscador se puede comprobar en la previsualización compilada. Si Astro está configurado para iniciar el servidor en segundo plano y quieres mantenerlo en la terminal, usa `ASTRO_PREVIEW_BACKGROUND=0 npm run preview`.

Para una comprobación completa en Chromium, ejecuta `npx playwright install chromium` una vez y luego `npm run test:browser`. También se puede usar Chrome instalado ejecutando `SICHUAN_CHROME=1 npm run test:browser`. `SICHUAN_QA_DIR` permite guardar capturas en una carpeta privada que ya exista.

## Contenido

- `src/content/` contiene las colecciones validadas según `src/content.config.ts`. Escribe una entrada en su colección en el estilo de las fichas que ya existen.
- Elige un ID estable, un slug, una descripción y referencias relacionadas. Registra por separado la fecha de elaboración cuando se conozca. Mantén la fecha de primera publicación y actualiza la de revisión al cambiar el contenido publicado.
- Usa como referencia `src/data/editorial.ts` para etiquetas y fuentes. Los enlaces relacionados se resuelven por ID, y las URL de las entradas tienen forma `/seccion/slug/`.
- Usa notas de alcance para separar cantidades propuestas de medidas históricas. Las fichas admiten raciones opcionales si se conoce la escala. Añade las atribuciones o el contexto al pie de foto.
- En las fichas, usa `miseEnPlace` para los pocos grupos de preparativos que conviene tener a mano antes de encender. Conserva el enlace `#ficha` cuando amplíes el relato o las secuencias de fotos.

## Derivados fotográficos

Examina la carpeta privada de material fuera del repositorio. Elige la toma y revisa indicios de identificación, texto legible, reflejos y datos personales antes de exportar.

Con Python 3.10+ y Pillow en un entorno aislado, prepara una lista JSON privada con objetos como este ejemplo. Las cuatro coordenadas son fracciones de los bordes izquierdo, superior, derecho e inferior, aplicadas tras corregir la orientación EXIF.

```json
[
  {
    "id": "ID PRIVADO",
    "key": "foto-aprobada",
    "article": "R6",
    "path": "etapa/foto.webp",
    "crop": [0.05, 0.06, 0.95, 0.94],
    "rotate": 0,
    "rgb": [1.0, 1.01, 1.02],
    "brightness": 1.04,
    "contrast": 1.02
  }
]
```

```bash
python3 scripts/prepare-photos.py /ruta/privada/originales /ruta/privada/seleccion.json /ruta/privada/manifiesto-privado.json
```

El script escribe WebP sin metadatos y actualiza `src/data/photos.json`. Usa claves nuevas para recursos nuevos y actualiza sus referencias y derivados si cambias la selección. Los derivados sin registro o las referencias sin archivo fallan en la validación. Compara los ajustes con el original, revisa el resultado en contexto y añade alt y pie en la entrada. Guarda selección y manifiesto fuera de Git.

La selección admite `midtones` para recuperar tonos medios, `denoise` como fracción de mezcla, `perspective` con las cuatro esquinas del plano recortado y `clean` para copiar puntos diminutos de una superficie desde la misma toma. Comprueba los textos de origen y los límites del ajuste antes de exportar. Los enlaces **Ampliar foto** muestran el derivado mayor únicamente cuando el lector lo solicita.

## Publicación y reversión

1. Revisa [AGENTS.md](AGENTS.md), compila, ejecuta ambas suites, inspecciona el conjunto previsto y valida el staging con `node scripts/verify.mjs --stage`.
2. Comprueba `gh auth status`, `git remote -v` y el acceso al repositorio indicado. Pages debe usar **GitHub Actions** en [Settings → Pages](https://github.com/sichuanexperience/sichuanexperience.github.io/settings/pages). Con permisos suficientes, comprueba el estado con `gh api repos/sichuanexperience/sichuanexperience.github.io/pages --jq '{build_type, status, html_url}'`. Para cambiar una fuente heredada, ejecuta `gh api -X PUT repos/sichuanexperience/sichuanexperience.github.io/pages -f build_type=workflow`.
3. Integra los cambios validados en `main` y envíalos al remoto autorizado. La acción [Validar y publicar en Pages](.github/workflows/pages.yml) ejecuta las comprobaciones, empaqueta `dist` y publica desde `main`. También se puede lanzar manualmente en esa rama desde Actions.
4. Consulta la ejecución de GitHub Actions y, cuando termine, ejecuta `npm run verify:publication`. Comprueba la portada, artículos, una fotografía, RSS, sitemap, Pagefind y la respuesta 404 en el dominio público. El mismo comando acepta una URL local como argumento.

Ante una compilación fallida, revisa el primer error en la acción y reproduce con el mismo Node. Si compila y el dominio sirve una edición anterior, comprueba la fuente de Pages, el entorno `github-pages`, el SHA desplegado y las aprobaciones pendientes a nivel de repositorio. Para revertir una edición posterior, crea un `git revert SHA` y publica la reversión mediante el mismo flujo. Para retirar la primera edición completa, restablece desde Settings la fuente original de Pages en `main` y revierte los commits de la edición, del más reciente al inicial. Estas acciones preservan el historial.

[Guía de Astro para GitHub Pages](https://docs.astro.build/es/guides/deploy/github/) · [Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
