# Mantenimiento de Sichuan Experience

Trabaja en este repositorio y en el material privado entregado expresamente para él. Remoto autorizado `https://github.com/sichuanexperience/sichuanexperience.github.io.git`. Comprueba el estado de Git, la rama y el remoto antes de modificar o publicar. Respeta cambios ajenos, permisos de GitHub y protecciones de rama. Usa una sesión autorizada de GitHub CLI. Mantén credenciales y correo personal fuera de salidas y commits.

## Acceso y publicación

- Sigue el [procedimiento de acceso del README](README.md#acceso-al-repositorio). La nota privada `documentacion-privada/ACCESO_REPOSITORIO.txt` identifica el clon de WSL y la cuenta administradora de este proyecto.
- Reutiliza la sesión de GitHub CLI y confirma la cuenta con `gh api user --jq '.login'` antes de enviar cambios. Usa el gestor de credenciales por comando. Si la sesión faltara, pide al titular que complete la autorización de dispositivo en WSL.

## Criterio editorial

- Trata Sichuan Experience como el recetario de consulta y la memoria culinaria personal del autor. Da prioridad al acceso rápido, a la utilidad al cocinar y a una voz cercana. El sitio público se comparte con personas de confianza y también es accesible para otros lectores.
- Consulta el expediente `ESTADO_DEL_ARTE_SICHUAN_EXPERIENCE_2026-12-06.md` en la carpeta privada `documentacion-privada/` del material, junto con posibles actualizaciones posteriores. Usa la síntesis vigente para resolver cambios y los anexos para recuperar el detalle histórico. Conserva el expediente y sus anexos fuera de Git.
- Escribe en español para lectores de una bitácora gastronómica. La voz en primera persona necesita respaldo del relato del autor. Usa caracteres chinos con `lang="zh-Hans"` y marca el pinyin con `lang="zh-Latn-pinyin"`.
- Mantén los identificadores R1–R9 y sus significados. Preserva las URL publicadas y distingue fecha de cocina, fecha de primera publicación y fecha de revisión. R7 y R9 están en el itinerario hasta que haya resultados documentados.
- Distingue probado, referencia, adaptación, documentado, propuesta y pendiente. Vincula cada afirmación relevante a una observación, fotografía, etiqueta o fuente pública verificable. Marca dosis estimadas y fórmulas orientativas. Comprueba nombres, enlaces y seguridad alimentaria antes de publicar.
- Conserva la dirección de revista gastronómica, con Newsreader, DM Sans, papel cálido y acentos de chile y oliva. Usa las plantillas existentes, pies informativos, texto alternativo y enlaces cruzados. Los datos estructurados Recipe requieren ingredientes y cuantificación suficientes y veraces.
- Consulta documentos, fotografías e informes completos fuera del repositorio. Usa extractos entregados por el propietario para futuras actualizaciones. Mantén la documentación original, los chats, los recibos, los ZIP y los datos personales fuera de Git y del artefacto.

## Fotografía

- Revisa cada toma, sus etiquetas, el fondo y los reflejos. Conserva los originales intactos. Usa solo derivados de autor aprobados y sin metadatos personales. Excluye capturas comerciales, recibos legibles y tomas con datos identificables.
- Usa fecha, relato y señales visibles para atribuir un plato. Deja una ejecución sin atribuir si la evidencia no cierra. Agrupa tomas redundantes sin borrar originales.
- Ajusta exposición, balance, encuadre y nitidez con moderación. Preserva el aspecto, el emplatado, las imperfecciones relevantes y el texto real de las etiquetas. Cualquier ilustración debe identificarse como tal. Conserva hash, atribución, recorte, ajustes y correspondencia en un manifiesto privado.
- Identifica en el pie toda recreación generativa sustancial. Reserva las fotos documentales para sustentar atribuciones, etiquetas y técnicas. Si un servicio externo resulta útil, usa una copia saneada y revisada del recurso autorizado.
- Prepara derivados responsivos con `scripts/prepare-photos.py` y registra alt y pie en el contenido. Revisa antes/después y en la página, también en móvil.

## Antes de publicar

- Usa Node de `.nvmrc` y el lockfile. Ejecuta `npm ci`, `npm run check`, `npm run build`, `npm test` y `npm run test:browser`. Revisa visualmente 360, 768 y 1440 px, navegación por teclado, lectura, búsqueda, impresión de una receta y privacidad.
- Examina los archivos exactos que van a Git y el artefacto `dist`. Ejecuta `node scripts/verify.mjs --stage` y revisa `git diff --cached --stat`, `git diff --cached --name-only` y `git diff --cached --check`. Guarda evidencias y trazas fuera del repositorio cuando contengan detalles privados.
- Publica con la autorización del propietario en `main` y con GitHub Actions como fuente de Pages. Comprueba la ejecución, confirma el estado HTTP y ejecuta `npm run verify:publication`. Registra SHA, cambios y alcance de las comprobaciones. Usa un commit de reversión para deshacer cambios públicos.
