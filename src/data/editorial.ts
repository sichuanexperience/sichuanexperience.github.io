import { getCollection, type CollectionEntry } from 'astro:content';

export const title = 'Sichuan Experience';
export const descriptor = 'Comprender una cocina. Descubrir sus posibilidades.';
export const description = 'Diario de aprendizaje de la cocina de Sichuan en Zaragoza. Recetas probadas, técnica doméstica y una despensa entre dos cocinas.';
export const edition = 'Diciembre de 2026';
export const repertorio = ['R1', 'R2', 'R4', 'R6'] as const;
export const compras = ['D8', 'D5', 'D6', 'P2'] as const;

export const sections = {
  recetas: { name: 'Recetas', lead: 'Platos de referencia y adaptaciones de casa. Cada ficha recoge la secuencia, el punto buscado y lo que cambió al repetir.' },
  diario: { name: 'Diario', lead: 'El orden de las pruebas, las decisiones que cambiaron un plato y las preguntas que siguen abiertas.' },
  tecnicas: { name: 'Técnicas', lead: 'El trabajo que sucede antes de encender la placa y las decisiones que se toman en el último minuto.' },
  despensa: { name: 'Despensa', lead: 'Pastas fermentadas, especias, encurtidos y producto de mercado, leídos desde lo que hacen en la sartén.' },
  laboratorio: { name: 'Laboratorio de sabores', lead: 'Perfiles, referencias externas y pruebas por hacer en mi cocina de Zaragoza.' },
  reflexiones: { name: 'Reflexiones', lead: 'Notas sobre lo que se aprende al repetir un plato y lo que se descubre al desviarse de él.' },
} as const;

export type Section = keyof typeof sections;
export type Entry = CollectionEntry<Section>;
export const sectionKeys = Object.keys(sections) as Section[];
export const statuses = {
  probado: 'Probado', referencia: 'Referencia de casa', adaptacion: 'Adaptación de casa',
  propuesta: 'En pruebas', documentado: 'Documentado', pendiente: 'Pendiente',
  restaurante: 'Probado fuera de casa', investigacion: 'Investigación y referencias externas',
} as const;
export const tags = {
  arroz: 'Arroz', cerdo: 'Cerdo', chile: 'Chile', fermentados: 'Fermentados', fideos: 'Fideos',
  induccion: 'Inducción', ligazon: 'Ligazón', mercado: 'Mercado', 'pimienta-sichuan': 'Pimienta de Sichuan',
  vapor: 'Vapor', 'perfiles-de-sabor': 'Perfiles de sabor', restaurante: 'Restaurante',
  pollo: 'Pollo', salteado: 'Salteado', tofu: 'Tofu', variantes: 'Variantes',
  'corte-a-cuchillo': 'Corte a cuchillo', 'mise-en-place': 'Mise en place', 'verduras-conservadas': 'Verduras conservadas',
} as const;
export type Tag = keyof typeof tags;

export const sources = {
  'norma-sichuan': { title: 'Sichuan · 中国川菜烹饪技术用语及菜名翻译规范', url: 'https://dbba.sacinfo.org.cn/portal/online/a01d40a2349a74b006818e3c58f39c80', note: 'Norma regional DB51/T 2502–2018 sobre términos y traducción de nombres de platos. Su anexo recoge perfiles compuestos frecuentes.', lang: 'zh-Hans' },
  'normas-escol': { title: 'Sichuan Online · 川菜复合味型二十四味型', url: 'https://sichuan.scol.com.cn/amsc/202510/83141334.html', note: 'Reportaje de 2025 sobre la presentación de una serie de normas asociativas de veinticuatro perfiles.', lang: 'zh-Hans' },
  'libro-perfiles': { title: 'Du Li y Chen Zuming (eds.) · 味之道——川菜味型与调味料研究', url: 'https://search.megbook.com.tw/mall/detail.jsp?proID=3765637', note: 'Ficha de librería de la edición impresa de Sichuan Science and Technology Press, 2022, ISBN 9787572705540.', lang: 'zh-Hant' },
  'you-chengdu-douban': { title: 'YOU Chengdu en The Paper · 重新打量郫县豆瓣', url: 'https://www.thepaper.cn/newsDetail_forward_23271673', note: 'Reportaje sobre el lugar de la pasta en Pixian y cómo conviven tradición e industria.', lang: 'zh-Hans' },
  'oriente-zaragoza': { title: 'Enjoy Zaragoza · Restaurantes chinos en Zaragoza: qué pedir en cada uno', url: 'https://www.enjoyzaragoza.es/restaurantes-chinos-qingqing/', note: 'Reportaje local que identifica El Sabor del Oriente y su dirección en Delicias.', lang: 'es' },
  'chen-mapo': { title: 'Museo digital del Ministerio de Comercio de China · 陈麻婆', url: 'https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/f7ab3a6e7ea0426d8fd104fc7c93df79', note: 'Ficha dedicada a Chen Mapo Tofu de Chengdu como referencia histórica y visual.', lang: 'zh-Hans' },
  'wang-tofu-casero': { title: 'Wang Gang · 家常豆腐', url: 'https://www.youtube.com/watch?v=Lj8BtNeDuaM', note: 'Demostración de tofu casero para observar el dorado y cómo se reúne con la salsa.', lang: 'zh-Hans' },
  'wang-paojiao': { title: 'Wang Gang · 泡椒鸭杂', url: 'https://www.youtube.com/watch?v=_-N4588fSsI', note: 'Casquería de pato que permite observar el tratamiento del chile encurtido.', lang: 'zh-Hans' },
  'dunlop-berenjena': { title: 'Fuchsia Dunlop · Fish-Fragrant Eggplant', url: 'https://andrewzimmern.com/recipes/fuchsia-dunlops-fish-fragrant-eggplant/', note: 'En Andrew Zimmern, útil para estudiar el equilibrio del aliño yuxiang.', lang: 'en' },
  'wang-berenjena-poco-aceite': { title: 'Wang Gang · 少油型鱼香茄子', url: 'https://www.youtube.com/watch?v=bJLjJ-qF89I', note: 'Berenjena yuxiang con menos aceite para observar cómo ablanda la pulpa antes de acabar la salsa.', lang: 'zh-Hans' },
  'mala-coliflor': { title: 'Taylor Holliday · Mala Dry Pot With Cauliflower, Snap Peas and Bacon', url: 'https://blog.themalamarket.com/mala-dry-pot-with-cauliflower-snap-peas-and-bacon-gan-guo-caihua/', note: 'Receta del blog comercial de The Mala Market para estudiar una olla seca con coliflor.', lang: 'en' },
  'wang-ternera-ganbian': { title: 'Wang Gang · 干煸牛肉丝', url: 'https://www.youtube.com/watch?v=2QWAC-aWMLg', note: 'Tiras de ternera salteadas en seco. Interesa seguir la pérdida de humedad de la carne.', lang: 'zh-Hans' },
  'wang-ternera-ganbian-otra': { title: 'Wang Gang · 干煸牛肉丝, segunda demostración', url: 'https://www.youtube.com/watch?v=musiLNtEyRY', note: 'Otra versión de ternera en seco, con atención a la textura de las tiras.', lang: 'zh-Hans' },
  'dunlop-trucha': { title: 'Fuchsia Dunlop · Braised Trout in Chilli Bean Sauce', url: 'https://www.epicurious.com/recipes/food/views/braised-trout-in-chilli-bean-sauce-em-dou-ban-yu-em-51147400', note: 'Receta de trucha publicada con permiso en Epicurious. Interesa la reducción de la salsa con douban.', lang: 'en' },
  'wang-carpa-douban': { title: 'Wang Gang · 豆瓣烧鲤鱼', url: 'https://www.youtube.com/watch?v=usdCdWAAqhc', note: 'Carpa preparada con pasta de habas fermentadas. Otro modo de observar cuánto jugo se deja en el guiso.', lang: 'zh-Hans' },
  'wang-berenjena-guisada': { title: 'Wang Gang · 川味烧茄子', url: 'https://www.youtube.com/watch?v=0seR92vpTMc', note: 'Berenjena guisada al estilo sichuanés para observar una textura especialmente tierna.', lang: 'zh-Hans' },
  'wang-cerdo-vapor': { title: 'Wang Gang · 粉蒸肉', url: 'https://www.youtube.com/watch?v=uSCrUWrnkF0', note: 'Cerdo al vapor con arroz tostado y molido. Una técnica para estudiar después de la panceta montada.', lang: 'zh-Hans' },
  'wang-gong-bao': { title: 'Wang Gang · Gong Bao', url: 'https://www.youtube.com/watch?v=wEkVkT6IU9M', note: 'Demostración del cocinero 美食作家王刚. Referencia para la secuencia de un Gong Bao de Sichuan.', lang: 'zh-Hans' },
  'wang-mapo': { title: 'Wang Gang · Mapo tofu', url: 'https://www.youtube.com/watch?v=KpnLLhBVIjk', note: 'Vídeo de referencia para trabajar el chile con huajiao y ligar la salsa por etapas.', lang: 'zh-Hans' },
  'wang-hormigas': { title: 'Wang Gang · Hormigas trepando al árbol', url: 'https://www.bilibili.com/video/BV1J14y117ba/', note: 'Publicación de 美食作家王刚 en Bilibili; contraste con los verdes y los fideos de la versión doméstica.', lang: 'zh-Hans' },
  'wang-cerdo': { title: 'Wang Gang · Cerdo salteado desde crudo', url: 'https://www.youtube.com/watch?v=dhtWr2PL2dc', note: 'Demostración doméstica de 盐煎肉, útil para distinguir la cocción directa de la doble cocción en agua y sartén.', lang: 'zh-Hans' },
  'awei-tallarines': { title: 'Awei · Cinco tallarines salteados', url: 'https://www.youtube.com/watch?v=H-8SvL0e52w', note: 'Demostración de 万能工具人阿伟 que ayudó a organizar marinado y preparación previa de los fideos.', lang: 'zh-Hans' },
  'chuka-arroz': { title: 'Chūka Hitosuji · Arroz frito con cerdo dos veces cocinado', url: 'https://www.youtube.com/watch?v=WVclrTmsEi8', note: 'Versión del canal 中華一筋 que declara su inspiración en Chen Kenichi y sirvió de punto de partida para R1.', lang: 'ja' },
  'nhs-arroz': { title: 'NHS · Conservación y recalentado del arroz cocido', url: 'https://www.nhs.uk/live-well/eat-well/food-types/starchy-foods-and-carbohydrates/#rice-and-grains', note: 'Guía para enfriar, refrigerar y recalentar arroz.', lang: 'en' },
  'aesan-arroz': { title: 'AESAN · Bacillus cereus en alimentos', url: 'https://aesan.gob.es/fr/dam/jcr%3A42f74eae-c50a-4b56-abca-22c0b76f7561/Intoxicaci%C3%B3n%20y%20toxiinfecci%C3%B3n%20por%20Bacillus%20cereus.pdf', note: 'Ficha técnica sobre el riesgo y su prevención.', lang: 'es' },
  'usda-temperatura': { title: 'USDA FSIS · Temperaturas internas de cocción', url: 'https://ask.fsis.usda.gov/article/What-is-a-safe-internal-temperature-for-cooking-meat-and-poultry', note: 'Tabla de temperaturas de referencia para aves y carne, según tipo de corte.', lang: 'en' },
  'usda-marinado': { title: 'USDA FSIS · Marinado de carnes y aves', url: 'https://ask.fsis.usda.gov/article/Cu%C3%A1nto-tiempo-se-pueden-marinar-carnes-y-aves', note: 'Recomendaciones de refrigeración durante el marinado.', lang: 'es' },
  'pixian-ig': { title: 'Ministerio de Comercio de China · 郫县豆瓣', url: 'https://ipr.mofcom.gov.cn/hwwq_2/chn_eu_gi/chn/chn-cat-02-1.6.html', note: 'Registro de denominaciones en el acuerdo de indicaciones geográficas China–UE.', lang: 'zh-Hans' },
  'pixian-elaboracion': { title: 'Misión de China ante la UE · La pasta de Pixian', url: 'https://eu.china-mission.gov.cn/ssht/ddbz20210609/202212/t20221220_10992596.htm', note: 'Describe las materias primas y la elaboración documentada de la pasta de Pixian.', lang: 'zh-Hans' },
  'debuyer-campesina': { title: 'De Buyer · Sartén honda Mineral B de 24 cm', url: 'https://www.debuyer.com/en/steel-country-pan-mineral-b-1467.html', note: 'Ficha de la sartén de acero al carbono y su base de inducción.', lang: 'en' },
} as const;
export type Source = keyof typeof sources;

export async function entries(): Promise<Entry[]> {
  const values = (await Promise.all(sectionKeys.map((key) => getCollection(key)))).flat();
  return values.sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt) || a.data.id.localeCompare(b.data.id, 'es', { numeric: true }));
}

export const urlFor = (entry: Entry) => `/${entry.collection}/${entry.data.slug}/`;
export const displayDate = (date: string) => new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));

export function selection(all: Entry[], ids: readonly string[]): Entry[] {
  const index = new Map(all.map((entry) => [entry.data.id, entry]));
  return ids.map((id) => {
    const entry = index.get(id);
    if (!entry) throw new Error(`Entrada no encontrada: ${id}`);
    return entry;
  });
}
