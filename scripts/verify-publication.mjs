import assert from 'node:assert/strict';

const base = new URL(process.argv[2] ?? 'https://sichuanexperience.github.io/');
const paths = [
  ['/', 'Leer la historia del Gong Bao'],
  ['/diario/el-sabor-del-oriente/', 'Probado fuera de casa'],
  ['/diario/compras-de-diciembre/', '25,23 €'],
  ['/laboratorio/', 'Laboratorio de sabores'],
  ['/laboratorio/perfiles-con-doubanjiang/', 'Cantidades propuestas para los ensayos'],
  ['/laboratorio/referencias-y-recetas-por-explorar/', 'Referencias y recetas por explorar'],
  ['/recetas/cerdo-yuxiang/', 'R7'],
  ['/recetas/judias-verdes-ganbian/', 'R9'],
  ['/recetas/berenjena-al-vapor/', 'R11'],
  ['/recetas/panceta-con-meigancai-al-vapor/', 'Antes de cocinar al vapor'],
  ['/despensa/fuzhu-y-embutido/', 'Fúzhú y embutido de cinco aromas'],
  ['/tecnicas/vaporera-de-bambu/', 'La cazuela de 19 centímetros'],
  ['/images/coliflor-delicias-640.webp', 'image/webp'],
  ['/recetas/gong-bao/', 'Gong Bao en dos tiempos'],
  ['/recetas/mapo-tofu/', 'Mapo tofu, al cuarto intento'],
  ['/recetas/secreto-con-pimiento-y-puerro/', 'Secreto con pimiento y puerro'],
  ['/tecnicas/tandas-y-almidon/', 'El último minuto empieza'],
  ['/repertorio/', 'Repertorio de casa'],
  ['/ingredientes/', 'Índice de ingredientes'],
  ['/compras/', 'Una cesta pequeña en Yongxing'],
  ['/tecnicas/agua-en-el-marinado/', 'El agua antes de la maicena'],
  ['/despensa/chiles-secos-y-encurtidos/', 'id="foto-ampliada"'],
  ['/images/gong-bao-2-800.webp', 'image/webp'],
  ['/images/yongxing-cesta-640.webp', 'image/webp'],
  ['/rss.xml', '<rss'],
  ['/sitemap-index.xml', '<sitemapindex'],
  ['/pagefind/pagefind.js', 'javascript'],
];
const results = await Promise.allSettled(paths.map(async ([path, marker]) => {
  const url = new URL(path, base);
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  assert.equal(response.status, 200, `${path} HTTP ${response.status}`);
  const mime = response.headers.get('content-type') ?? '';
  if (marker === 'image/webp' || marker === 'javascript') {
    assert.ok(mime.includes(marker), `${path} tipo de recurso incorrecto`);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.length > 500, `${path} recurso vacío`);
    if (marker === 'image/webp') assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  } else {
    assert.ok((await response.text()).includes(marker), `${path} HTTP 200, sin el contenido de la edición`);
  }
  console.info(`200 ${url}`);
}));
for (const result of results) if (result.status === 'rejected') console.error(result.reason.message);
assert.ok(results.every((result) => result.status === 'fulfilled'), 'La edición aún no está servida por completo.');
const missing = await fetch(new URL('/comprobacion-pagina-no-encontrada/', base), { signal: AbortSignal.timeout(12000) });
assert.equal(missing.status, 404);
assert.ok((await missing.text()).includes('Página no encontrada'));
console.info('404 de la edición servida correctamente.');
