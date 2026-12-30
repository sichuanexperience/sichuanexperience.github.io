import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  ['/', 'portada'],
  ['/recetas/mapo-tofu/', 'mapo-tofu'],
  ['/tecnicas/tandas-y-almidon/', 'tecnica'],
  ['/despensa/fermentados-y-encurtidos/', 'despensa'],
  ['/compras/', 'compras'],
  ['/diario/el-sabor-del-oriente/', 'restaurante'],
  ['/laboratorio/perfiles-con-doubanjiang/', 'perfiles'],
  ['/recetas/panceta-con-meigancai-al-vapor/', 'panceta-al-vapor'],
  ['/tecnicas/agua-en-el-marinado/', 'marinado'],
] as const;

for (const width of [360, 768, 1440]) {
  for (const [url, name] of pages) {
    test(`${name} a ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('response', (response) => { if (!response.ok()) errors.push(`${response.status()} ${response.url()}`); });
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (url === '/') {
        const cover = await page.locator('.cover-photo img').boundingBox();
        expect(cover).not.toBeNull();
        expect(cover!.width / cover!.height).toBeGreaterThan(0.9);
      }
      if (name === 'despensa' && width === 360) {
        const comparison = page.getByRole('region', { name: 'Comparativa de fermentados' });
        await expect(comparison.getByRole('table')).toBeVisible();
        expect(await comparison.evaluate((region) => region.scrollWidth > region.clientWidth)).toBe(true);
        await comparison.focus();
        await expect(comparison).toBeFocused();
      }
      await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations).toEqual([]);
      expect(errors).toEqual([]);
      if (process.env.SICHUAN_QA_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${process.env.SICHUAN_QA_DIR}/${name}-${width}.png`, fullPage: true });
      }
    });
  }
}
test('portada, navegación por teclado y ficha imprimible', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('link', { name: 'Leer la historia del Gong Bao' }).click();
  await expect(page).toHaveURL('/recetas/gong-bao/');
  await page.getByRole('link', { name: 'Ir a la ficha' }).click();
  await expect(page.getByRole('heading', { name: 'Ingredientes' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Imprimir' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).not.toBeVisible();
  await expect(page.getByRole('heading', { name: 'Preparación' })).toBeVisible();
});
test('búsqueda, etiquetas y glosario', async ({ page }) => {
  await page.goto('/buscar/');
  const field = page.getByRole('searchbox', { name: 'Texto de búsqueda' });
  await field.fill('mapo tofu');
  await field.press('Enter');
  await expect(page.locator('#buscar-resultados')).toContainText('Mapo tofu, al cuarto intento');
  await expect(page.getByRole('status')).toContainText(/resultado/);
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole('link', { name: 'Mapo tofu, al cuarto intento', exact: true }).click();
  await expect(page).toHaveURL('/recetas/mapo-tofu/');
  await page.getByRole('navigation', { name: 'Etiquetas del artículo' }).getByRole('link', { name: 'Tofu', exact: true }).click();
  await expect(page).toHaveURL('/etiquetas/tofu/');
  await expect(page.getByRole('link', { name: 'Mapo tofu, al cuarto intento', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Glosario', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Glosario', level: 1 })).toBeVisible();
});
test('ruta inexistente conserva el estado HTTP 404', async ({ page }) => {
  const response = await page.goto('/pagina-ausente/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
});

test('recetario rápido y secuencia fotográfica', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Abrir el recetario' }).click();
  await expect(page.getByRole('heading', { name: 'Repertorio de casa', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ficha de cocina de Secreto con pimiento y puerro' })).toBeVisible();
  await page.getByRole('link', { name: 'Ficha de cocina de Mapo tofu, al cuarto intento' }).click();
  await expect(page).toHaveURL('/recetas/mapo-tofu/#ficha');
  await expect(page.getByRole('heading', { name: 'Preparación' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Antes de encender' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Secuencias fotográficas' }).getByRole('link', { name: 'Del picado al tofu' }).click();
  await expect(page).toHaveURL('/recetas/mapo-tofu/#mapo-entre-pruebas');
  const sequence = page.getByRole('region', { name: 'Del picado al tofu' });
  await expect(sequence.getByRole('img')).toHaveCount(3);
  await expect(sequence.locator('img[loading="lazy"]')).toHaveCount(3);
  await page.emulateMedia({ media: 'print' });
  await expect(sequence).not.toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ingredientes' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Antes de encender' })).toBeVisible();
});

test('índice de ingredientes y nuevas entradas en Pagefind', async ({ page }) => {
  await page.goto('/ingredientes/');
  await page.getByRole('link', { name: 'Vinagre negro', exact: true }).click();
  await expect(page).toHaveURL('/despensa/vinagre-negro-y-hua-tiao/#vinagre-negro');
  await expect(page.getByRole('heading', { name: 'Vinagre negro, el borde del agridulce' })).toBeVisible();
  await page.getByRole('link', { name: 'Buscar' }).click();
  const field = page.getByRole('searchbox', { name: 'Texto de búsqueda' });
  await field.fill('yongxing');
  await field.press('Enter');
  await expect(page.locator('#buscar-resultados')).toContainText('Una cesta pequeña en Yongxing');
  await page.getByRole('link', { name: 'Una cesta pequeña en Yongxing', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Formatos que merece la pena comparar' })).toBeVisible();
});

test('ampliación de una etiqueta y retorno del foco', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/despensa/chiles-secos-y-encurtidos/#chiles-comparados');
  const picture = page.getByRole('link', { name: /Ampliar foto: Tarro de tapa amarilla/ });
  const dialog = page.getByRole('dialog', { name: 'Fotografía ampliada' });
  await expect(dialog).not.toBeVisible();
  await picture.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeFocused();
  const img = dialog.getByRole('img', { name: /Tarro de tapa amarilla/ });
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(dialog).toContainText('Lameizi de Hunan');
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(audit.violations).toEqual([]);
  if (process.env.SICHUAN_QA_DIR) {
    await page.screenshot({ path: `${process.env.SICHUAN_QA_DIR}/visor-360.png` });
  }
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(picture).toBeFocused();
});

test('el enlace a la foto completa también funciona sin JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto('/despensa/chiles-secos-y-encurtidos/');
    const picture = page.getByRole('link', { name: /Ampliar foto: Tarro de tapa amarilla/ });
    const url = await picture.getAttribute('href');
    expect(url).toMatch(/^\/images\/lameizi-chile-picado-[0-9]+\.webp$/);
    const response = await page.request.get(url!);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/webp');
  } finally {
    await page.close();
  }
});
