# Sichuan Experience

Diario de aprendizaje de la cocina de Sichuan en Zaragoza. Sitio estático en español, con Astro, TypeScript, Markdown, Pagefind, RSS y GitHub Pages.

## Acceso al repositorio

Repositorio `sichuanexperience/sichuanexperience.github.io`, remoto HTTPS `https://github.com/sichuanexperience/sichuanexperience.github.io.git` y rama de publicación `main`. El repositorio y el sitio son públicos. El material editorial privado se guarda fuera del clon. [Repositorio](https://github.com/sichuanexperience/sichuanexperience.github.io) · [Sitio](https://sichuanexperience.github.io/)

En Windows, abre el clon desde la terminal WSL que se usa para el proyecto. Antes de editar o publicar, comprueba el estado del clon, el remoto y la cuenta activa de GitHub CLI.

```bash
git status --short --branch
git remote -v
gh auth status --hostname github.com --active --no-refresh
gh api user --jq '.login'
gh repo view sichuanexperience/sichuanexperience.github.io --json nameWithOwner,viewerPermission,defaultBranchRef
```

Reutiliza la sesión si corresponde a la cuenta autorizada y tiene permiso de escritura. Para ajustar la fuente de Pages, comprueba también el permiso de administración. Si el clon tiene cambios locales o el remoto ha avanzado, revísalos antes de integrar la actualización.

### Recuperar la sesión en WSL

Si GitHub CLI pierde la sesión, inicia el flujo desde WSL. El valor de `GH_BROWSER` se aplica solo al comando y evita que el lanzador de Chrome bloquee la espera.

```bash
GH_BROWSER=/bin/true gh auth login --hostname github.com --git-protocol https --web
```

Si GitHub CLI pregunta si debe configurar las credenciales de Git, elige **No** para usar el gestor indicado en el paso de envío. Pulsa Enter en esa terminal cuando se solicite y completa la autorización con la cuenta del proyecto en el navegador de Windows. Introduce el código temporal solo en GitHub. Espera la confirmación en WSL y repite las comprobaciones de cuenta y permiso. [Autenticación de GitHub CLI](https://cli.github.com/manual/gh_auth_login) · [Entrada del código en GitHub](https://github.com/login/device)

Si GitHub rechaza un envío que modifica archivos de `.github/workflows/` por falta del permiso `workflow`, el titular puede autorizarlo con `GH_BROWSER=/bin/true gh auth refresh --hostname github.com --scopes workflow`. Reserva ese permiso adicional para los cambios que lo requieran. [Permisos OAuth de GitHub](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps)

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
2. Sigue las comprobaciones de [acceso al repositorio](#acceso-al-repositorio). Pages debe usar **GitHub Actions** en [Settings → Pages](https://github.com/sichuanexperience/sichuanexperience.github.io/settings/pages). Comprueba el estado con `gh api repos/sichuanexperience/sichuanexperience.github.io/pages --jq '{build_type, status, html_url}'`. Para restablecer la fuente si figura `legacy`, ejecuta `gh api -X PUT repos/sichuanexperience/sichuanexperience.github.io/pages -f build_type=workflow` con permisos de administración.
3. Integra los cambios validados en `main` y envíalos al remoto autorizado. Este comando usa la sesión de GitHub CLI como gestor de credenciales para un solo envío.

   ```bash
   git -c credential.helper= \
     -c 'credential.https://github.com.helper=!gh auth git-credential' push origin main
   ```

4. La acción [Validar y publicar en Pages](.github/workflows/pages.yml) ejecuta las comprobaciones, empaqueta `dist` y publica desde `main`. Busca la ejecución del commit con `gh run list --workflow pages.yml --branch main --commit "$(git rev-parse HEAD)"`. Cuando termine, ejecuta `npm run verify:publication` para comprobar la edición desde el dominio público.

Ante una compilación fallida, revisa el primer error en la acción y reproduce con el mismo Node. Si compila y el dominio sirve una edición anterior, comprueba la fuente de Pages, el entorno `github-pages`, el SHA desplegado y las aprobaciones pendientes a nivel de repositorio. Para revertir una edición posterior, crea un `git revert SHA` y publica la reversión mediante el mismo flujo. Para retirar la primera edición completa, restablece desde Settings la fuente original de Pages en `main` y revierte los commits de la edición, del más reciente al inicial. Estas acciones preservan el historial.

[Guía de Astro para GitHub Pages](https://docs.astro.build/es/guides/deploy/github/) · [Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
