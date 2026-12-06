import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { load } from 'cheerio';

const mode = process.argv[2] ?? '--build';
const repository = process.cwd();
const webRoot = join(repository, 'dist');
const report = [];
const check = (condition, message) => { if (!condition) report.push(message); };
const textExtensions = new Set(['.astro', '.css', '.js', '.json', '.md', '.mjs', '.py', '.svg', '.ts', '.txt', '.xml', '.yaml', '.yml', '.html']);
const privateNames = /(?:^|\/)(?:documentacion-privada|fotografias-privadas|originales|private|privado|input|inputs)(?:\/|$)|(?:^|\/)(?:\.env[^/]*|inventario-imagenes\.csv|orden_codex[^/]*|estado_del_arte_sichuan_experience[^/]*|(?:base|actualizacion)_v[0-9][^/]*|.*manifiesto-privado.*|.*\.(?:zip|tar|7z|pem|key|sqlite))$/i;
const secrets = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|AKIA[A-Z0-9]{16}|sk-(?:proj-)?[A-Za-z0-9_-]{35,})\b/;
const privateLinks = /https?:\/\/(?:chatgpt\.com|chat\.openai\.com)\/(?:c|share)\//i;

async function listFiles(dir) {
  const members = await readdir(dir, { withFileTypes: true });
  const result = await Promise.all(members.map((entry) => {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) report.push(`Enlace simbólico inesperado: ${relative(repository, path)}`);
    return entry.isDirectory() ? listFiles(path) : path;
  }));
  return result.flat();
}

function trackedFiles() {
  const args = mode === '--stage'
    ? ['ls-files', '-z', '--cached']
    : ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
  return [...new Set(execFileSync('git', args, { encoding: 'utf8' }).split('\0').filter(Boolean))];
}

function webp(data, name) {
  check(data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP', `Formato inesperado: ${name}`);
  check(data.length >= 12 && data.readUInt32LE(4) + 8 === data.length, `RIFF truncado: ${name}`);
  for (let offset = 12; offset + 8 <= data.length;) {
    const chunk = data.toString('ascii', offset, offset + 4);
    check(['VP8 ', 'VP8L', 'VP8X', 'ALPH'].includes(chunk), `Bloque de metadatos o animación en ${name}: ${chunk}`);
    const size = data.readUInt32LE(offset + 4);
    offset += size + (size % 2) + 8;
    check(offset <= data.length, `Bloque truncado: ${name}`);
  }
}

async function privacy(names, cwd, read) {
  for (const name of names) {
    check(!privateNames.test(name), `Ruta privada: ${name}`);
    if (/\.(?:webp|avif|jpe?g|png)$/i.test(name)) {
      check(/^((public\/)?images\/[a-z0-9-]+-[0-9]+\.webp)$/.test(name), `Imagen ajena a la selección editorial: ${name}`);
      if (name.endsWith('.webp')) webp(await read(name), name);
    } else if (textExtensions.has(extname(name)) && name !== 'package-lock.json') {
      const content = (await read(name)).toString('utf8');
      check(!secrets.test(content), `Posible credencial en ${name}`);
      check(!privateLinks.test(content) || name === 'scripts/verify.mjs', `Enlace de conversación privada en ${name}`);
    }
    if (cwd) check(!(await lstat(join(cwd, name))).isSymbolicLink(), `Enlace simbólico: ${name}`);
  }
}

const names = trackedFiles();
if (mode === '--stage') {
  await privacy(names, null, async (name) => execFileSync('git', ['show', `:${name}`], { maxBuffer: 8 * 1024 * 1024 }));
} else {
  await privacy(names, repository, (name) => readFile(join(repository, name)));
}

if (mode === '--build') {
  const files = (await listFiles(webRoot)).map((file) => relative(webRoot, file));
  const fileSet = new Set(files);
  await privacy(files, webRoot, (name) => readFile(join(webRoot, name)));

  const pages = new Map();
  for (const file of files.filter((name) => name.endsWith('.html'))) pages.set(file, load(await readFile(join(webRoot, file), 'utf8')));
  const origin = 'https://sichuanexperience.github.io';
  function target(value, base, label) {
    if (!value) return;
    const url = new URL(value, base);
    if (url.origin !== origin) return;
    const path = decodeURIComponent(url.pathname.slice(1));
    const file = [path, `${path.replace(/\/$/, '')}/index.html`.replace(/^\//, '')].find((item) => fileSet.has(item));
    check(file, `Referencia rota en ${label}: ${value}`);
    if (url.hash && file && pages.has(file)) {
      const id = decodeURIComponent(url.hash.slice(1));
      check(pages.get(file)('[id]').toArray().some((el) => el.attribs.id === id), `Ancla rota en ${label}: ${value}`);
    }
  }

  const metadata = new Map();
  const socialTitles = new Set();
  for (const [file, $] of pages) {
    const base = `${origin}/${file.replace(/index\.html$/, '')}`;
    const canonical = $('link[rel="canonical"]').attr('href');
    if (!['404.html', 'buscar/index.html'].includes(file)) check(canonical === base, `Canonical inesperada: ${file}`);
    check($('html').attr('lang') === 'es-ES', `Idioma incorrecto: ${file}`);
    check($('h1').length === 1 && $('main').length === 1, `Estructura HTML incorrecta: ${file}`);
    const IDs = $('[id]').toArray().map((el) => el.attribs.id);
    check(new Set(IDs).size === IDs.length, `IDs de HTML repetidos: ${file}`);
    const description = $('meta[name="description"]').attr('content');
    const title = $('title').text();
    check(description?.length >= 35 && !metadata.has(description), `Metadescripción ausente o repetida: ${file}`);
    check(title && !socialTitles.has(title), `Título ausente o repetido: ${file}`);
    metadata.set(description, file);
    socialTitles.add(title);
    for (const element of $('a[href], link[href], script[src], img[src]').toArray()) {
      target(element.attribs.href ?? element.attribs.src, base, file);
    }
    target($('meta[property="og:image"]').attr('content'), base, file);
    for (const image of $('img').toArray()) {
      const { alt, width, height, srcset, src } = image.attribs;
      check(alt !== undefined && +width > 0 && +height > 0, `Atributos de imagen incompletos: ${file}`);
      if (src?.startsWith('/images/')) {
        check(alt?.length >= 12 && srcset, `Fotografía sin texto alternativo o tamaños: ${file}`);
        for (const item of (srcset ?? '').split(',')) target(item.trim().split(/\s+/)[0], base, file);
      }
    }
  }

  const registry = JSON.parse(await readFile('src/data/photos.json', 'utf8'));
  const publishedImages = new Set();
  for (const [key, photo] of Object.entries(registry)) {
    check(photo.widths.at(-1) === photo.width && photo.height > 0, `Dimensiones registradas incorrectas: ${key}`);
    for (const width of photo.widths) {
      const name = `images/${key}-${width}.webp`;
      check(fileSet.has(name), `Derivado ausente: ${name}`);
      publishedImages.add(name);
    }
  }
  for (const name of files.filter((name) => name.startsWith('images/'))) check(publishedImages.has(name), `Derivado no registrado: ${name}`);

  const editorial = await readFile('src/data/editorial.ts', 'utf8');
  const sourceIds = new Set([...editorial.matchAll(/^  '([a-z0-9-]+)': \{ title:/gm)].map(([, id]) => id));
  const articleIds = new Map();
  const relations = new Map();
  for (const source of names.filter((name) => /^src\/content\/.*\.md$/.test(name))) {
    const [, section] = /^src\/content\/([^/]+)/.exec(source);
    const front = (await readFile(source, 'utf8')).split('\n---\n')[0];
    const value = (key) => front.match(new RegExp(`^${key}: ['"]?([^'"\\n]+)`, 'm'))?.[1];
    const id = value('id');
    const slug = value('slug');
    check(id && !articleIds.has(id), `Identificador repetido o ausente: ${source}`);
    const entryUrl = `/${section}/${slug}/`;
    check(![...articleIds.values()].includes(entryUrl), `Ruta duplicada: ${entryUrl}`);
    articleIds.set(id, entryUrl);
    const published = value('publishedAt');
    const updated = value('updatedAt');
    check(published && updated && updated >= published, `Fechas de edición inválidas: ${source}`);
    check(!value('cookedAt') || value('cookedAt') <= published, `Fecha de cocina posterior a edición: ${source}`);
    const rendered = pages.get(`${section}/${slug}/index.html`);
    check(rendered, `Entrada ausente del build: ${entryUrl}`);
    if (rendered) {
      check(rendered('article[data-pagefind-body]').length === 1, `Entrada no indexable: ${entryUrl}`);
      check(rendered('.recipe-card').length === (section === 'recetas' ? 1 : 0), `Ficha inesperada: ${entryUrl}`);
      const blocks = rendered('script[type="application/ld+json"]');
      check(blocks.length === 1 && JSON.parse(blocks.text())['@type'] === 'BlogPosting', `Datos estructurados incorrectos: ${entryUrl}`);
    }
    const array = (key) => [...(value(key) ?? '').matchAll(/[A-Za-z0-9-]+/g)].map(([item]) => item);
    relations.set(id, array('related'));
    for (const reference of array('sources')) check(sourceIds.has(reference), `Fuente sin registrar en ${id}: ${reference}`);
    for (const tag of array('tags')) check(fileSet.has(`etiquetas/${tag}/index.html`), `Etiqueta sin página en ${id}: ${tag}`);
  }
  for (const [id, links] of relations) {
    for (const link of links) check(link !== id && articleIds.has(link), `Relación inválida: ${id} → ${link}`);
  }
  for (const file of ['404.html', 'rss.xml', 'sitemap-index.xml', 'sitemap-0.xml', 'robots.txt', 'pagefind/pagefind.js']) check(fileSet.has(file), `Falta artefacto: ${file}`);
  if (existsSync(join(webRoot, 'rss.xml'))) {
    const xml = load(await readFile(join(webRoot, 'rss.xml'), 'utf8'), { xml: true });
    check(xml('item').length === articleIds.size, 'RSS incompleto');
    for (const [, path] of articleIds) check(xml('item link').toArray().some((node) => xml(node).text() === origin + path), `Falta en RSS: ${path}`);
  }
  if (existsSync(join(webRoot, 'sitemap-0.xml'))) {
    const xml = load(await readFile(join(webRoot, 'sitemap-0.xml'), 'utf8'), { xml: true });
    const urls = xml('loc').toArray().map((node) => xml(node).text());
    for (const [, path] of articleIds) check(urls.includes(origin + path), `Falta en sitemap: ${path}`);
    check(!urls.some((url) => /\/buscar\/|\/404(?:\/|\.html)/.test(url)), 'Sitemap contiene páginas no indexables');
  }
  if (existsSync(join(webRoot, 'pagefind/pagefind-entry.json'))) {
    const index = JSON.parse(await readFile(join(webRoot, 'pagefind/pagefind-entry.json'), 'utf8'));
    check(index.languages?.['es-es']?.page_count >= articleIds.size, 'Pagefind no contiene todas las entradas en español');
  }
  console.info(`${articleIds.size} entradas, ${pages.size} páginas HTML, ${Object.keys(registry).length} fotos y ${publishedImages.size} derivados revisados.`);
}

assert.equal(report.length, 0, report.join('\n'));
console.info(mode === '--stage' ? 'Privacidad validada en los archivos preparados para Git.' : 'Validación completada.');
