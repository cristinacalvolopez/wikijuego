'use strict';
/* Wikijuego — lógica del juego.
   Usa la API pública de la Wikipedia en español (CORS con origin=*), sin servidor propio. */
(() => {

/* ---------- Datos ---------- */
const API = 'https://es.wikipedia.org/w/api.php';
const WIKI = 'https://es.wikipedia.org/wiki/';
const LS_PARTIDAS = 'wikijuego.partidas.v1';
const LS_AJUSTES = 'wikijuego.ajustes.v1';
const LS_VISTO = 'wikijuego.ayudaVista.v1';
const LS_NOMBRE = 'wikijuego.nombre.v1';
const ASIG_OTRA = 'Otra';
const EPOCA = Date.UTC(2026, 0, 1); // reto nº 1

const AREAS = {
  'Ciencias sociales': ['Sociología','Max Weber','Émile Durkheim','Karl Marx','Pierre Bourdieu','Simone de Beauvoir','Antropología','Psicología','Economía','Democracia','Feminismo','Michel Foucault','Zygmunt Bauman','Globalización','Ciencia política','Clase social'],
  'Ciencia': ['Fotosíntesis','Ácido desoxirribonucleico','Mitocondria','Charles Darwin','Isaac Newton','Albert Einstein','Marie Curie','Sistema solar','Tabla periódica de los elementos','Volcán','Agujero negro','Vacuna','Evolución biológica','Átomo'],
  'Historia': ['Imperio romano','Revolución francesa','Segunda Guerra Mundial','Edad Media','Revolución Industrial','Antiguo Egipto','Al-Ándalus','Guerra civil española','Imperio incaico','Ilustración','Renacimiento','Guerra Fría'],
  'Arte y literatura': ['Miguel de Cervantes','Don Quijote de la Mancha','Pablo Picasso','Leonardo da Vinci','Frida Kahlo','Gabriel García Márquez','Federico García Lorca','Diego Velázquez','Ludwig van Beethoven','Wolfgang Amadeus Mozart','Barroco','Impresionismo'],
  'Filosofía': ['Filosofía','Platón','Aristóteles','Immanuel Kant','Friedrich Nietzsche','Hannah Arendt','Ética','Existencialismo','Sócrates','René Descartes','Epistemología'],
  'Geografía': ['Río Amazonas','Monte Everest','Océano Pacífico','Sahara','Japón','México','Salamanca','Islandia','Cordillera de los Andes','Mar Mediterráneo','Antártida'],
};
// Inicios de los retos nº 1 a 355 (se conservan para que esos retos no cambien).
const INICIOS_DIARIOS = ['Croqueta','Pingüino','Bicicleta','Tomate','Ajedrez','Jazz','Café','Faro','Paraguas','Gato','Origami','Tren','Abeja','Queso','Ópera','Baloncesto','Chocolate','Reloj','Guitarra','Telescopio','Pizza','Dinosaurio','Mariposa','Papel','Sushi','Flamenco','Carnaval','Robot','Patata','Ballena','Globo aerostático','Cometa','Helado','Tango','Volcán','Sello postal','Calcetín','Piano','Fútbol','Arcoíris'];
// Inicios del reto diario desde el nº 356. Cambiar esta lista reordena los retos futuros (no los pasados).
const INICIOS = [
  'Croqueta', 'Pingüino', 'Bicicleta', 'Tomate', 'Ajedrez', 'Jazz', 'Café', 'Faro',
  'Paraguas', 'Gato', 'Origami', 'Tren', 'Abeja', 'Queso', 'Ópera', 'Baloncesto',
  'Chocolate', 'Reloj', 'Guitarra', 'Telescopio', 'Pizza', 'Dinosaurio', 'Mariposa', 'Papel',
  'Sushi', 'Flamenco', 'Carnaval', 'Robot', 'Patata', 'Ballena', 'Globo aerostático', 'Cometa',
  'Helado', 'Tango', 'Volcán', 'Sello postal', 'Calcetín', 'Piano', 'Fútbol', 'Arcoíris',
  'Tortilla de patatas', 'Paella', 'Gazpacho', 'Aceite de oliva', 'Pan', 'Vino', 'Cerveza', 'Té',
  'Miel', 'Arroz', 'Maíz', 'Cacao', 'Plátano', 'Fresa', 'Aguacate', 'Ajo',
  'Cebolla', 'Pimiento', 'Lechuga', 'Zanahoria', 'Huevo (alimento)', 'Leche', 'Mantequilla', 'Azúcar',
  'Sal', 'Pimienta negra', 'Canela', 'Vainilla', 'Hamburguesa', 'Taco', 'Empanada', 'Churro',
  'Turrón', 'Sandía', 'Coco', 'Manzana', 'Uva', 'Limón', 'Palomitas de maíz', 'Galleta',
  'Yogur', 'Jamón serrano', 'Perro', 'Caballo', 'Vaca', 'Oveja', 'Cerdo', 'Gallina',
  'Pato', 'Águila', 'Loro', 'Delfín', 'Tiburón', 'Pulpo', 'Tortuga', 'Cocodrilo',
  'Serpiente', 'Rana', 'Hormiga', 'Araña', 'Caracol', 'Lobo', 'Zorro', 'Oso',
  'León', 'Tigre', 'Elefante', 'Jirafa', 'Cebra', 'Canguro', 'Koala', 'Panda gigante',
  'Camello', 'Murciélago', 'Conejo', 'Erizo', 'Pavo real', 'Mosquito', 'Caballito de mar', 'Estrella de mar',
  'Hipopótamo', 'Gorila', 'Colibrí', 'Lápiz', 'Bolígrafo', 'Libro', 'Gafas', 'Sombrero',
  'Zapato', 'Tijeras', 'Martillo', 'Llave', 'Candado', 'Espejo', 'Lámpara incandescente', 'Teléfono móvil',
  'Televisión', 'Radio (medio de comunicación)', 'Cámara fotográfica', 'Brújula', 'Mapa', 'Globo terráqueo', 'Silla', 'Cama',
  'Escalera', 'Ventana', 'Puerta', 'Ascensor', 'Paracaídas', 'Submarino', 'Avión', 'Barco',
  'Automóvil', 'Motocicleta', 'Monopatín', 'Cohete', 'Satélite artificial', 'Semáforo', 'Puente', 'Castillo',
  'Molino de viento', 'Iglú', 'Rascacielos', 'Mochila', 'Bañera', 'Microondas', 'Lavadora', 'Peine',
  'Cepillo de dientes', 'Jabón', 'Perfume', 'Corbata', 'Pantalón vaquero', 'Bufanda', 'Moneda', 'Billete de banco',
  'Tarjeta de crédito', 'Ordenador personal', 'Teclado (informática)', 'Ratón (informática)', 'Auriculares', 'Altavoz', 'Videojuego', 'Cine',
  'Circo', 'Teatro', 'Ilusionismo', 'Payaso', 'Títere', 'Historieta', 'Animación', 'Muñeca',
  'Yoyó', 'Cubo de Rubik', 'Rompecabezas', 'Dominó', 'Parchís', 'Baraja española', 'Lotería', 'Tenis',
  'Natación', 'Ciclismo', 'Esquí', 'Surf', 'Boxeo', 'Atletismo', 'Golf', 'Balonmano',
  'Voleibol', 'Rugby', 'Yoga', 'Karate', 'Escalada', 'Fórmula 1', 'Juegos Olímpicos', 'Barbie',
  'Tetris', 'Pokémon', 'Parque de atracciones', 'Montaña rusa', 'Fuegos artificiales', 'Cometa (juguete)', 'Escondite', 'Ping-pong',
  'Nube', 'Lluvia', 'Nieve', 'Rayo', 'Tornado', 'Huracán', 'Desierto', 'Selva',
  'Montaña', 'Río', 'Lago', 'Isla', 'Playa', 'Cueva', 'Glaciar', 'Géiser',
  'Cascada', 'Bosque', 'Girasol', 'Rosa', 'Cactaceae', 'Árbol', 'Bambú', 'Diamante',
  'Oro', 'Arena', 'Fuego', 'Hielo', 'Viento', 'Luna', 'Sol', 'Eclipse',
  'Aurora polar', 'Terremoto', 'Tsunami', 'Coral', 'Musgo', 'Tulipán', 'Olivo', 'Pino',
  'Violín', 'Batería (instrumento musical)', 'Flauta', 'Trompeta', 'Saxofón', 'Acordeón', 'Gaita', 'Castañuelas',
  'Reguetón', 'Rock', 'Salsa (género musical)', 'Ballet', 'Coro', 'Arpa', 'Karaoke', 'Disco de vinilo',
  'Navidad', 'Halloween', 'Cumpleaños', 'Boda', 'Zombi', 'Vampiro', 'Dragón', 'Unicornio',
  'Piratería', 'Ninja', 'Samurái', 'Vikingo', 'Fantasma', 'Brujería', 'Superhéroe', 'Emoji',
  'Correo electrónico', 'Bitcoin', 'Selfi', 'Reyes Magos', 'Ratoncito Pérez', 'Fallas', 'Tomatina', 'Día de Muertos',
  'Año Nuevo chino', 'Feria de Abril',
];
const RETO_V2 = 356; // desde aquí: listas barajadas y recorridas en orden, sin repetir hasta agotarlas
const AREA_TODAS = 'Todas';

const NS_PROHIBIDOS = /^(archivo|file|imagen|image|categoría|category|especial|special|ayuda|help|wikipedia|wp|plantilla|template|portal|usuario|usuaria|user|discusión|talk|mediawiki|módulo|module|wikiproyecto|[a-záéíóú]+ discusión)\s*:/i;
const NOMBRE_MODO = {diario:'Reto del día', limite:'Clics limitados', minimo:'Mínimo de clics', tiempo:'Contrarreloj'};

/* ---------- Utilidades ---------- */
const $ = id => document.getElementById(id);
const norm = t => (t || '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enlaceWiki = t => WIKI + encodeURIComponent(t.replace(/ /g, '_'));
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pct = x => x.toLocaleString('es-ES', {maximumFractionDigits: 0}) + '%';

function lsLeer(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } }
function lsGuardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }

function hoyNum() {
  const d = new Date();
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCA) / 864e5) + 1;
}
function rng(semilla) { // mulberry32
  let a = semilla >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const esDesambig = p => !!p.pageprops && "disambiguation" in p.pageprops;
const b64e = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const azar = arr => arr[Math.floor(Math.random() * arr.length)];

let avisoT;
function aviso(txt) {
  const el = $('aviso'); el.textContent = txt; el.hidden = false;
  clearTimeout(avisoT); avisoT = setTimeout(() => { el.hidden = true; }, 2600);
}

function confirmar(txt, si = 'Sí') {
  const d = $('dlgConfirmar');
  $('dlgConfirmarTxt').textContent = txt; $('dlgSi').textContent = si;
  d.showModal();
  return new Promise(res => {
    const fin = v => { d.close(); $('dlgSi').onclick = $('dlgNo').onclick = null; res(v); };
    $('dlgSi').onclick = () => fin(true);
    $('dlgNo').onclick = () => fin(false);
    d.oncancel = () => fin(false);
  });
}

/* ---------- API de Wikipedia ---------- */
async function api(params) {
  const u = new URL(API);
  for (const [k, v] of Object.entries({format: 'json', formatversion: 2, origin: '*', ...params})) u.searchParams.set(k, v);
  const r = await fetch(u);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  if (j.error) throw new Error(j.error.info);
  return j;
}

async function infoPagina(titulo) {
  const j = await api({action: 'query', titles: titulo, redirects: 1, prop: 'extracts|pageimages|pageprops', exintro: 1, explaintext: 1, exsentences: 2, pithumbsize: 200, ppprop: 'disambiguation'});
  const p = j.query.pages[0];
  if (!p || p.missing || p.invalid) return null;
  return {title: p.title, extract: p.extract || '', thumb: p.thumbnail?.source || '', desambig: esDesambig(p)};
}

async function resumenes(titulos) { // una frase por artículo, para el repaso
  const out = {};
  for (let i = 0; i < titulos.length; i += 20) {
    const lote = titulos.slice(i, i + 20);
    const j = await api({action: 'query', titles: lote.join('|'), prop: 'extracts', exintro: 1, explaintext: 1, exsentences: 1, exlimit: 20});
    for (const p of j.query.pages) out[norm(p.title)] = p.extract || '';
  }
  return out;
}

async function inicioAlAzar(evitar) {
  for (let i = 0; i < 5; i++) {
    const j = await api({action: 'query', generator: 'random', grnnamespace: 0, grnlimit: 20, prop: 'info|pageprops', ppprop: 'disambiguation'});
    const ok = j.query.pages.filter(p => !esDesambig(p) && p.length > 6000 && norm(p.title) !== norm(evitar));
    if (ok.length) return azar(ok).title;
  }
  throw new Error('No se encontró un artículo de inicio');
}

async function cargarArticulo(titulo) {
  const j = await api({action: 'parse', page: titulo, redirects: 1, prop: 'text', disableeditsection: 1, disabletoc: 1, disablelimitreport: 1});
  return {title: j.parse.title, html: j.parse.text};
}

/* ---------- Estado ---------- */
let aj = Object.assign({modo: 'limite', maxClics: 10, minutos: 3, tipoDestino: 'azar', area: AREA_TODAS, destinoElegido: ''}, lsLeer(LS_AJUSTES, {}));
let destinoSel = null;      // {title, extract, thumb, area}
let reto = null;            // {num, inicio, destino}
let juego = null;           // partida en curso
let ultima = null;          // última partida terminada
let pestana = 'diario';

const guardarAjustes = () => lsGuardar(LS_AJUSTES, aj);
const partidas = () => lsLeer(LS_PARTIDAS, []);

/* ---------- Vistas ---------- */
function mostrar(v) {
  for (const s of document.querySelectorAll('.vista')) s.hidden = s.id !== 'v-' + v;
  window.scrollTo(0, 0);
}

/* ---------- Reto del día ---------- */
function barajar(arr, semilla) {
  const r = rng(semilla), a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function calcularReto() {
  const num = hoyNum();
  const todos = Object.values(AREAS).flat();
  if (num >= RETO_V2) {
    const k = num - RETO_V2, inis = barajar(INICIOS, 20261221), dests = barajar(todos, 1221);
    const inicio = inis[k % inis.length];
    let destino = dests[k % dests.length];
    if (norm(destino) === norm(inicio)) destino = dests[(k + 1) % dests.length];
    return {num, inicio, destino};
  }
  const r = rng(num * 7919);
  const inicio = INICIOS_DIARIOS[Math.floor(r() * INICIOS_DIARIOS.length)];
  let destino = todos[Math.floor(r() * todos.length)];
  if (norm(destino) === norm(inicio)) destino = todos[(todos.indexOf(destino) + 1) % todos.length];
  return {num, inicio, destino};
}

function partidaDiaria(num) { return partidas().find(p => p.modo === 'diario' && p.reto === num); }

function pintarReto() {
  reto = calcularReto();
  $('retoNum').textContent = 'Reto del día · nº ' + reto.num;
  $('retoIni').textContent = reto.inicio.replace(/ \(.*\)$/, '');
  $('retoFin').textContent = reto.destino.replace(/ \(.*\)$/, '');
  const hecha = partidaDiaria(reto.num);
  if (hecha) {
    $('retoTxt').textContent = hecha.gano ? `Hecho en ${hecha.clics} clics. Vuelve mañana para un reto nuevo.` : 'Hoy no pudo ser. Vuelve mañana para un reto nuevo.';
    $('jugarReto').textContent = 'Ver mi resultado';
  } else {
    $('retoTxt').textContent = 'El mismo camino para todo el mundo. Gana quien llegue con menos clics.';
    $('jugarReto').textContent = 'Jugar el reto';
  }
}

/* ---------- Ajustes (partida libre) ---------- */
function pintarAjustes() {
  document.querySelector(`input[name=modo][value=${aj.modo}]`).checked = true;
  document.querySelector(`input[name=tipoDestino][value=${aj.tipoDestino}]`).checked = true;
  $('maxClicsTxt').textContent = aj.maxClics;
  $('minutosTxt').textContent = aj.minutos;
  $('optLimite').hidden = aj.modo !== 'limite';
  $('optTiempo').hidden = aj.modo !== 'tiempo';
  $('optMinimo').hidden = aj.modo !== 'minimo';
  const elegir = aj.tipoDestino === 'elegir';
  $('areas').hidden = elegir;
  $('buscador').hidden = !elegir;
  $('otroDestino').hidden = elegir;
  $('areas').innerHTML = [AREA_TODAS, ...Object.keys(AREAS)].map(a =>
    `<label><input type="radio" name="area" value="${esc(a)}"${a === aj.area ? ' checked' : ''}><span>${esc(a)}</span></label>`).join('');
}

function pintarFicha(d, msg, f = $('ficha')) {
  if (!d) { f.className = 'ficha vacia'; f.textContent = msg || ''; return; }
  f.className = 'ficha';
  f.innerHTML = (d.thumb ? `<img src="${esc(d.thumb)}" alt="">` : '') +
    `<div>${d.area ? `<div class="area">${esc(d.area)}</div>` : ''}<b>${esc(d.title)}</b><p>${esc(d.extract)}</p></div>`;
}

let sorteoId = 0;
async function sortearDestino() {
  const id = ++sorteoId;
  pintarFicha(null, 'Sorteando un destino…');
  const area = aj.area === AREA_TODAS ? azar(Object.keys(AREAS)) : aj.area;
  const lista = [...AREAS[area]].sort(() => Math.random() - .5);
  for (const t of lista) {
    if (destinoSel && norm(t) === norm(destinoSel.title)) continue;
    try {
      const d = await infoPagina(t);
      if (id !== sorteoId) return;
      if (d && !d.desambig) { destinoSel = {...d, area}; pintarFicha(destinoSel); return; }
    } catch { break; }
  }
  if (id === sorteoId) { destinoSel = null; pintarFicha(null, 'No se pudo conectar con Wikipedia. Revisa tu conexión.'); }
}

async function elegirDestino(titulo) {
  pintarFicha(null, 'Cargando…');
  $('sugerencias').hidden = true;
  try {
    const d = await infoPagina(titulo);
    if (!d) { destinoSel = null; pintarFicha(null, 'Ese artículo no existe.'); return; }
    if (d.desambig) { destinoSel = null; pintarFicha(null, `«${d.title}» es una página de desambiguación. Elige un artículo más concreto.`); return; }
    destinoSel = d; aj.destinoElegido = d.title; guardarAjustes();
    $('q').value = d.title;
    pintarFicha(d);
  } catch { pintarFicha(null, 'No se pudo conectar con Wikipedia.'); }
}

let buscaT, buscaId = 0;
function buscar(q, ul = $('sugerencias')) {
  clearTimeout(buscaT);
  if (q.trim().length < 2) { ul.hidden = true; return; }
  buscaT = setTimeout(async () => {
    const id = ++buscaId;
    try {
      const j = await api({action: 'query', generator: 'prefixsearch', gpssearch: q, gpslimit: 8, gpsnamespace: 0, prop: 'description', redirects: 1});
      if (id !== buscaId) return;
      const ps = (j.query?.pages || []).sort((a, b) => a.index - b.index);
      ul.innerHTML = ps.length
        ? ps.map(p => `<li><button type="button" data-t="${esc(p.title)}">${esc(p.title)}${p.description ? `<small>${esc(p.description)}</small>` : ''}</button></li>`).join('')
        : '<li><button type="button" disabled>Sin resultados</button></li>';
      ul.hidden = false;
    } catch { ul.hidden = true; }
  }, 220);
}

/* ---------- Partida ---------- */
function tiempo() { return juego.acum + (juego.desde != null ? performance.now() - juego.desde : 0); }
function pausar() { if (juego && juego.desde != null) { juego.acum += performance.now() - juego.desde; juego.desde = null; } }
function reanudar() { if (juego && juego.fase === 'jugando' && juego.reloj && juego.desde == null) juego.desde = performance.now(); }

function cargando(on) {
  if (juego) { juego.cargando = on; on ? pausar() : reanudar(); }
  $('cargando').hidden = !on;
}

async function empezar({modo, inicio, destino, reto: num, revancha, maxClics, minutos, clase}) {
  juego = {
    modo, reto: num || null,
    maxClics: modo === 'limite' ? (maxClics || aj.maxClics) : null,
    limiteMs: modo === 'tiempo' ? (minutos || aj.minutos) * 60000 : null,
    clase: clase || null,
    destino, inicio: null, ruta: [], clics: 0, acum: 0, desde: null,
    reloj: false, fase: 'jugando', salidas: 0, cargando: false, revancha: !!revancha,
  };
  mostrar('juego');
  $('hudDestino').textContent = destino.title;
  $('artTitulo').textContent = inicio ? '' : 'Buscando un artículo al azar…';
  $('artCuerpo').innerHTML = ''; $('rutaActual').textContent = '';
  pintarHud();
  let titulo = inicio;
  try {
    if (!titulo) { cargando(true); titulo = await inicioAlAzar(destino.title); }
  } catch {
    cargando(false); juego = null; aviso('No se pudo conectar con Wikipedia.'); mostrar('inicio'); return;
  }
  const ok = await ir(titulo);
  if (!ok) { juego = null; mostrar('inicio'); return; }
  juego.inicio = juego.actual;
  juego.reloj = true; reanudar();
  juego.intervalo = setInterval(tic, 200);
  history.pushState({wj: 1}, '');
}

async function ir(titulo) {
  cargando(true);
  try {
    const art = await cargarArticulo(titulo);
    if (!juego || juego.fase !== 'jugando') return false;
    juego.actual = art.title;
    juego.ruta.push(art.title);
    pintarArticulo(art);
    return true;
  } catch {
    aviso(`No se pudo cargar «${titulo}». Prueba otro enlace.`);
    return false;
  } finally { cargando(false); }
}

async function saltar(t) {
  if (!juego || juego.fase !== 'jugando' || juego.cargando) return;
  juego.clics++; pintarHud(true);
  const ok = await ir(t);
  if (!juego) return;
  if (!ok) { juego.clics--; pintarHud(); return; }
  pintarHud();
  if (norm(juego.actual) === norm(juego.destino.title)) return terminar(true);
  if (juego.modo === 'limite' && juego.clics >= juego.maxClics) return terminar(false, 'Te has quedado sin clics.');
}

function tic() {
  if (!juego || juego.fase !== 'jugando') return;
  const t = tiempo();
  if (juego.modo === 'tiempo') {
    const resta = juego.limiteMs - t;
    $('hudTiempo').textContent = mmss(resta);
    $('hudTiempo').parentElement.classList.toggle('urgente', resta < 20000);
    if (resta <= 0) terminar(false, 'Se acabó el tiempo.');
  } else $('hudTiempo').textContent = mmss(t);
}

function pintarHud(nuevo) {
  const c = $('casillas'), n = juego.clics;
  const total = juego.modo === 'limite' ? juego.maxClics : Math.max(n + 1, 8);
  let h = '';
  for (let i = 0; i < total; i++) {
    const cls = i < n ? 'c-paso' + (i === n - 1 && nuevo ? ' nuevo' : '') : (i === n ? 'c-ultimo' : '');
    h += `<i class="${cls}">${i < n ? i + 1 : ''}</i>`;
  }
  c.innerHTML = h;
  c.scrollLeft = c.scrollWidth;
  $('hudTiempoEt').textContent = juego.modo === 'tiempo' ? 'Quedan' : 'Tiempo';
  if (juego.modo === 'tiempo' && !juego.reloj) $('hudTiempo').textContent = mmss(juego.limiteMs);
  if (juego.modo !== 'tiempo' && !juego.reloj) $('hudTiempo').textContent = '0:00';
}

function destinoEnlace(a) {
  const href = a.getAttribute('href') || '';
  if (!href.startsWith('/wiki/')) return null;
  if (a.classList.contains('new') || a.classList.contains('extiw') || a.classList.contains('external')) return null;
  let t;
  try { t = norm(decodeURIComponent(href.slice(6).split('#')[0])); } catch { return null; }
  if (!t || NS_PROHIBIDOS.test(t) || norm(t) === norm(juego.actual)) return null;
  return t;
}

function pintarArticulo(art) {
  $('artTitulo').textContent = art.title;
  const r = juego.ruta;
  $('rutaActual').textContent = r.length > 1 ? r.slice(Math.max(0, r.length - 4), -1).join(' → ') + ' →' : 'Inicio';
  const c = $('artCuerpo');
  c.innerHTML = art.html;
  c.querySelectorAll('.mw-editsection, .navbar, link, meta').forEach(e => e.remove());
  c.querySelectorAll('img').forEach(img => {
    for (const at of ['src', 'srcset']) { const v = img.getAttribute(at); if (v) img.setAttribute(at, v.replace(/(^|\s|,)\/\//g, '$1https://')); }
    img.loading = 'lazy'; img.draggable = false;
  });
  c.querySelectorAll('.navbox').forEach(nb => { // plantillas de navegación, plegadas
    if (nb.parentElement.closest('.navbox, .navbox-plegable')) return;
    const d = document.createElement('details'); d.className = 'navbox-plegable';
    const s = document.createElement('summary');
    s.textContent = (nb.querySelector('.navbox-title')?.textContent || 'Más enlaces').trim();
    nb.replaceWith(d); d.append(s, nb);
  });
  c.querySelectorAll('a').forEach(a => {
    a.draggable = false;
    const t = destinoEnlace(a);
    if (t) { a.className = 'ok'; a.dataset.t = t; }
    else if ((a.getAttribute('href') || '').startsWith('#')) a.className = 'ancla';
    else a.className = 'no';
    a.removeAttribute('title');
  });
  ocultarDeBusqueda(c);
  window.scrollTo(0, 0);
}

/* El buscador del navegador (Cmd/Ctrl+F, también desde el menú) no encuentra texto
   generado por CSS. Cada nodo de texto del artículo pasa a un <span data-w> que se
   pinta con ::before, así que se lee igual pero no se puede buscar ni copiar. */
function ocultarDeBusqueda(raiz) {
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest('style, script') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodos = [];
  while (w.nextNode()) nodos.push(w.currentNode);
  for (const n of nodos) {
    const s = document.createElement('span');
    s.className = 'g'; s.dataset.w = n.nodeValue;
    n.replaceWith(s);
  }
}

async function rendirse() {
  if (!juego || juego.fase !== 'jugando') return;
  if (await confirmar('¿Seguro que quieres rendirte?', 'Rendirme')) terminar(false, 'Te has rendido.');
}

function comparar(a, b) { // menor es mejor
  return a.modo === 'tiempo' ? (a.ms - b.ms) || (a.clics - b.clics) : (a.clics - b.clics) || (a.ms - b.ms);
}
const claveModo = p => p.modo + (p.modo === 'limite' ? '-' + p.maxClics : p.modo === 'tiempo' ? '-' + p.minutos : '');

function terminar(gano, motivo) {
  if (!juego || juego.fase !== 'jugando') return;
  pausar(); juego.fase = 'fin'; clearInterval(juego.intervalo);
  const ms = juego.modo === 'tiempo' && !gano && !motivo?.includes('rendido') ? juego.limiteMs : tiempo();
  const p = {
    id: Date.now(), fecha: new Date().toISOString(), modo: juego.modo, reto: juego.reto,
    maxClics: juego.maxClics, minutos: juego.limiteMs ? juego.limiteMs / 60000 : null,
    inicio: juego.inicio, destino: juego.destino.title, clics: juego.clics, ms: Math.round(ms),
    ruta: [...juego.ruta], gano, salidas: juego.salidas, motivo: motivo || '', clase: juego.clase,
  };
  const todas = partidas();
  const previas = todas.filter(x => x.gano && !x.clase && claveModo(x) === claveModo(p));
  const mejorPrev = previas.sort(comparar)[0];
  p.record = gano && !p.clase && (!mejorPrev || comparar(p, mejorPrev) < 0);
  if (!(p.modo === 'diario' && partidaDiaria(p.reto))) { todas.push(p); lsGuardar(LS_PARTIDAS, todas); }
  ultima = {p, destino: juego.destino};
  juego = null;
  pintarFinal(p);
  mostrar('final');
}

/* ---------- Final ---------- */
function textoAjuste(p) {
  if (p.clase) return 'Reto de clase · ' + [p.clase.a, textoModo(p)].filter(Boolean).join(' · ');
  return p.modo === 'limite' ? `${NOMBRE_MODO.limite} · ${p.maxClics}` :
         p.modo === 'tiempo' ? `${NOMBRE_MODO.tiempo} · ${p.minutos} min` :
         p.modo === 'diario' ? `${NOMBRE_MODO.diario} · nº ${p.reto}` : NOMBRE_MODO.minimo;
}

function textoModo(p) {
  return p.modo === 'limite' ? `máximo ${p.maxClics} clics` : p.modo === 'tiempo' ? `${p.minutos} min` : 'mínimo de clics';
}

function cuadrosHtml(p) {
  let h = '';
  for (let i = 0; i < p.clics; i++) h += `<i class="${i === p.clics - 1 && p.gano ? 'c-meta' : 'c-paso'}"></i>`;
  if (p.modo === 'limite' && !p.gano) for (let i = p.clics; i < p.maxClics; i++) h += '<i></i>';
  return h || '<i></i>';
}

async function pintarFinal(p) {
  $('finalModo').textContent = textoAjuste(p);
  $('finalTitulo').textContent = p.gano ? (p.clics <= 3 ? '¡Brillante!' : p.clics <= 6 ? '¡Conseguido!' : '¡Llegaste!') : 'Esta vez no';
  $('finalSub').textContent = p.gano ? `De «${p.inicio}» a «${p.destino}»` : `${p.motivo} El destino era «${p.destino}».`;
  $('finalSello').hidden = !p.record;
  $('finalCuadros').innerHTML = cuadrosHtml(p);
  $('finalCifras').innerHTML = [
    [p.clics, 'clics'], [mmss(p.ms), 'tiempo'], [p.ruta.length, 'artículos leídos'], [p.salidas, 'salidas de la pestaña'],
  ].map(([v, e]) => `<div><b>${esc(v)}</b><span>${esc(e)}</span></div>`).join('');
  $('revancha').hidden = p.modo === 'diario';
  $('copiar').textContent = p.clase ? 'Copiar resultado para enviar' : 'Compartir resultado';

  const ruta = p.gano ? p.ruta : [...p.ruta, p.destino];
  const li = (t, i, res) => {
    const meta = norm(t) === norm(p.destino);
    const noVisitado = !p.gano && i === ruta.length - 1;
    return `<li class="${meta && p.gano ? 'meta' : ''}"><div><a href="${enlaceWiki(t)}" target="_blank" rel="noopener">${esc(t)}</a>${noVisitado ? ' <small class="nota">(destino, no alcanzado)</small>' : ''}${res != null ? `<p>${esc(res)}</p>` : ''}</div></li>`;
  };
  $('finalRepaso').innerHTML = ruta.map((t, i) => li(t, i, null)).join('');
  try {
    const r = await resumenes(ruta);
    if (ultima?.p !== p) return;
    $('finalRepaso').innerHTML = ruta.map((t, i) => li(t, i, r[norm(t)] || '')).join('');
  } catch { /* sin resúmenes */ }
}

function textoCompartir(p) {
  if (p.clase) {
    const nombre = lsLeer(LS_NOMBRE, '');
    return [
      `Wikijuego · ${p.clase.t || 'Reto de clase'}${p.clase.a ? ` (${p.clase.a})` : ''}`,
      nombre ? `Nombre: ${nombre}` : '',
      `${p.inicio} → ${p.destino} (${textoModo(p)})`,
      p.gano ? `Conseguido en ${p.clics} clics · ${mmss(p.ms)}` : `No conseguido (${p.clics} clics · ${mmss(p.ms)})`,
      `Ruta: ${p.ruta.join(' → ')}`,
      `Salidas de la pestaña: ${p.salidas}`,
    ].filter(Boolean).join('\n');
  }
  const cuadros = Array.from({length: p.clics}, (_, i) => i === p.clics - 1 && p.gano ? '🟩' : '⬜').join('') || '⬛';
  const cab = p.modo === 'diario' ? `Wikijuego nº ${p.reto}` : `Wikijuego · ${textoAjuste(p)}`;
  const res = p.gano ? `${p.clics} clics · ${mmss(p.ms)}` : 'No llegué';
  return `${cab}\n${p.inicio} → ${p.destino}\n${res}\n${cuadros}\n${location.href.split('#')[0]}`;
}

async function compartir() {
  if (!ultima) return;
  const txt = textoCompartir(ultima.p);
  try { await navigator.clipboard.writeText(txt); aviso('Resultado copiado'); }
  catch { aviso('No se pudo copiar'); }
}

/* ---------- Estadísticas ---------- */
function racha(lista) {
  const ganados = new Set(lista.filter(p => p.gano).map(p => p.reto));
  let actual = 0, max = 0, run = 0, prev = null;
  for (const n of [...ganados].sort((a, b) => a - b)) {
    run = prev != null && n === prev + 1 ? run + 1 : 1;
    max = Math.max(max, run); prev = n;
  }
  const hoy = hoyNum();
  for (let n = ganados.has(hoy) ? hoy : hoy - 1; ganados.has(n); n--) actual++;
  return {actual, max};
}

function pintarRecords() {
  document.querySelectorAll('.pestanas button').forEach(b => b.setAttribute('aria-selected', b.dataset.modo === pestana));
  const lista = partidas().filter(p => p.modo === pestana && !p.clase);
  const ganadas = lista.filter(p => p.gano);
  const cifras = [[lista.length, 'jugadas'], [lista.length ? pct(ganadas.length / lista.length * 100) : '—', 'victorias']];
  if (pestana === 'diario') { const r = racha(lista); cifras.push([r.actual, 'racha actual'], [r.max, 'mejor racha']); }
  else {
    const mejor = [...ganadas].sort(comparar)[0];
    cifras.push([mejor ? (pestana === 'tiempo' ? mmss(mejor.ms) : mejor.clics) : '—', pestana === 'tiempo' ? 'mejor tiempo' : 'menos clics']);
    cifras.push([ganadas.length ? (ganadas.reduce((s, p) => s + p.clics, 0) / ganadas.length).toLocaleString('es-ES', {maximumFractionDigits: 1}) : '—', 'clics de media']);
  }
  $('recCifras').innerHTML = cifras.map(([v, e]) => `<div><b>${esc(v)}</b><span>${esc(e)}</span></div>`).join('');

  // Distribución de clics (como un histograma de intentos)
  if (!ganadas.length) $('recDist').innerHTML = '<p class="vacio">Aún no hay partidas ganadas en este modo.</p>';
  else {
    const maxC = Math.max(...ganadas.map(p => p.clics));
    const cuenta = Array(maxC + 1).fill(0); ganadas.forEach(p => cuenta[p.clics]++);
    const top = Math.max(...cuenta);
    const ult = ultima?.p.modo === pestana && ultima.p.gano ? ultima.p.clics : -1;
    const desde = Math.max(1, Math.min(...ganadas.map(p => p.clics)));
    let h = '';
    for (let c = desde; c <= maxC; c++) h += `<div><span>${c}</span><i class="${c === ult ? 'hoy' : ''}" style="width:${Math.max(7, cuenta[c] / top * 100)}%">${cuenta[c]}</i></div>`;
    $('recDist').innerHTML = h;
  }

  const mejores = [...ganadas].sort(comparar).slice(0, 10);
  $('recTabla').innerHTML = mejores.length ? `<table class="tabla"><tbody>${mejores.map((p, i) => `<tr>
      <td>${i + 1}</td>
      <td>${esc(p.inicio)} → ${esc(p.destino)}<small>${esc(textoAjuste(p))} · ${new Date(p.fecha).toLocaleDateString('es-ES')}</small></td>
      <td class="n">${p.clics} clics<small>${mmss(p.ms)}</small></td></tr>`).join('')}</tbody></table>`
    : '<p class="vacio">Tus mejores partidas aparecerán aquí.</p>';
}

/* ---------- Eventos ---------- */
function abrirRecords() {
  if (juego && juego.fase === 'jugando') { aviso('Termina o ríndete antes de salir de la partida.'); return; }
  pintarRecords(); mostrar('records');
}
function irInicio() {
  if (juego && juego.fase === 'jugando') { aviso('Termina o ríndete antes de salir de la partida.'); return; }
  if (location.search) history.replaceState(null, '', location.pathname);
  pintarReto(); mostrar('inicio');
}

$('btnInicio').onclick = irInicio;
$('btnRecords').onclick = abrirRecords;
$('finalRecords').onclick = () => { pestana = ultima?.p.modo || pestana; abrirRecords(); };
$('btnAyuda').onclick = () => $('dlgAyuda').showModal();
$('rendirse').onclick = rendirse;
$('copiar').onclick = compartir;
$('otraPartida').onclick = irInicio;

$('verDestino').onclick = () => {
  const d = juego?.destino; if (!d) return;
  $('dlgDestinoCont').innerHTML = `<div class="ficha">${d.thumb ? `<img src="${esc(d.thumb)}" alt="">` : ''}<div>${d.area ? `<div class="area">${esc(d.area)}</div>` : ''}<b>${esc(d.title)}</b><p>${esc(d.extract)}</p></div></div>`;
  $('dlgDestino').showModal();
};

$('jugarReto').onclick = async () => {
  const hecha = partidaDiaria(reto.num);
  if (hecha) { ultima = {p: hecha}; pintarFinal(hecha); mostrar('final'); return; }
  $('jugarReto').disabled = true;
  try {
    const d = await infoPagina(reto.destino);
    if (!d) throw new Error('destino');
    await empezar({modo: 'diario', inicio: reto.inicio, destino: d, reto: reto.num});
  } catch { aviso('No se pudo conectar con Wikipedia.'); }
  finally { $('jugarReto').disabled = false; }
};

$('revancha').onclick = () => {
  if (!ultima?.destino) return;
  const p = ultima.p;
  empezar({modo: p.modo, inicio: p.inicio, destino: ultima.destino, revancha: true, maxClics: p.maxClics, minutos: p.minutos, clase: p.clase});
};

$('ajustes').addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'modo') aj.modo = t.value;
  if (t.name === 'tipoDestino') {
    aj.tipoDestino = t.value; destinoSel = null;
    if (t.value === 'azar') sortearDestino();
    else if (aj.destinoElegido) elegirDestino(aj.destinoElegido);
    else pintarFicha(null, 'Busca el artículo al que quieres llegar.');
  }
  if (t.name === 'area') { aj.area = t.value; sortearDestino(); }
  guardarAjustes(); pintarAjustes();
});
document.querySelectorAll('.paso').forEach(el => el.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const vals = el.dataset.valores.split(',').map(Number), campo = el.dataset.campo;
  const obj = el.dataset.obj === 'cr' ? cr : aj;
  const i = Math.min(vals.length - 1, Math.max(0, vals.indexOf(obj[campo]) + Number(b.dataset.d)));
  obj[campo] = vals[i];
  if (obj === cr) pintarCrear(); else { guardarAjustes(); pintarAjustes(); }
}));
$('otroDestino').onclick = sortearDestino;
$('q').addEventListener('input', e => buscar(e.target.value));
$('q').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); const b = $('sugerencias').querySelector('button[data-t]'); if (b) elegirDestino(b.dataset.t); }
});
$('sugerencias').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) elegirDestino(b.dataset.t); });
document.addEventListener('click', e => { const dentro = e.target.closest('.buscador'); document.querySelectorAll('.sugerencias').forEach(ul => { if (!dentro || !dentro.contains(ul)) ul.hidden = true; }); });

$('ajustes').addEventListener('submit', e => {
  e.preventDefault();
  if (!destinoSel) { aviso(aj.tipoDestino === 'elegir' ? 'Elige primero un destino.' : 'Espera a que se sortee el destino.'); return; }
  empezar({modo: aj.modo, destino: destinoSel});
});

// Clics dentro del artículo: solo valen los enlaces a otros artículos
const cuerpo = $('artCuerpo');
cuerpo.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  e.preventDefault();
  if (a.classList.contains('ancla')) {
    try { document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))?.scrollIntoView({behavior: 'smooth'}); } catch { /* id inválido */ }
    return;
  }
  if (a.classList.contains('ok') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) saltar(a.dataset.t);
});
cuerpo.addEventListener('auxclick', e => { if (e.target.closest('a')) e.preventDefault(); });
cuerpo.addEventListener('contextmenu', e => { if (e.target.closest('a')) e.preventDefault(); });

// Sin buscar en la página: se interceptan los atajos (el texto ya es invisible para el buscador)
addEventListener('keydown', e => {
  if (!juego || juego.fase !== 'jugando') return;
  const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
  if ((mod && (k === 'f' || k === 'g')) || e.key === 'F3' || (e.key === '/' && !e.target.closest('input, textarea'))) {
    e.preventDefault();
    aviso('Buscar en la página no está permitido durante la partida.');
  }
}, true);

// Sin vuelta atrás
addEventListener('popstate', () => {
  if (juego && juego.fase === 'jugando') { history.pushState({wj: 1}, ''); aviso('No se puede volver atrás.'); }
});
addEventListener('beforeunload', e => { if (juego && juego.fase === 'jugando') { e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('visibilitychange', () => { if (document.hidden && juego && juego.fase === 'jugando') juego.salidas++; });

document.querySelectorAll('.pestanas button').forEach(b => b.onclick = () => { pestana = b.dataset.modo; pintarRecords(); });
$('borrar').onclick = async () => {
  if (await confirmar('Se borrarán todas tus partidas y récords de este navegador. ¿Continuar?', 'Borrar')) {
    lsGuardar(LS_PARTIDAS, []); pintarRecords(); pintarReto(); aviso('Datos borrados');
  }
};

/* ---------- Retos de clase ---------- */
const cr = {asig: Object.keys(AREAS)[0], modo: 'limite', maxClics: 10, minutos: 3, ini: null, fin: null};
let claseActual = null;

function pintarCrear() {
  $('crAsig').innerHTML = [...Object.keys(AREAS), ASIG_OTRA].map(a =>
    `<label><input type="radio" name="crAsig" value="${esc(a)}"${a === cr.asig ? ' checked' : ''}><span>${esc(a)}</span></label>`).join('');
  $('crAsigOtra').hidden = cr.asig !== ASIG_OTRA;
  document.querySelector(`input[name=crModo][value=${cr.modo}]`).checked = true;
  $('crOptLimite').hidden = cr.modo !== 'limite';
  $('crOptTiempo').hidden = cr.modo !== 'tiempo';
  $('crmaxClicsTxt').textContent = cr.maxClics;
  $('crminutosTxt').textContent = cr.minutos;
}

async function elegirCr(cual, titulo) {
  const f = $(cual === 'ini' ? 'crIniFicha' : 'crFinFicha');
  $(cual === 'ini' ? 'crIniSug' : 'crFinSug').hidden = true;
  pintarFicha(null, 'Cargando…', f);
  try {
    const d = await infoPagina(titulo);
    if (!d) { cr[cual] = null; pintarFicha(null, 'Ese artículo no existe.', f); return; }
    if (d.desambig) { cr[cual] = null; pintarFicha(null, `«${d.title}» es una página de desambiguación. Elige un artículo más concreto.`, f); return; }
    cr[cual] = d;
    $(cual === 'ini' ? 'crIniQ' : 'crFinQ').value = d.title;
    pintarFicha(d, '', f);
  } catch { pintarFicha(null, 'No se pudo conectar con Wikipedia.', f); }
  $('crResultado').hidden = true;
}

function datosCr() {
  const asig = cr.asig === ASIG_OTRA ? $('crAsigOtra').value.trim() : cr.asig;
  const o = {v: 1, i: cr.ini.title, d: cr.fin.title, m: cr.modo};
  if (asig) o.a = asig;
  const t = $('crTitulo').value.trim(); if (t) o.t = t;
  if (cr.modo === 'limite') o.n = cr.maxClics;
  if (cr.modo === 'tiempo') o.n = cr.minutos;
  return o;
}

function leerClase(param) {
  try {
    const o = b64d(param);
    const txt = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
    const c = {i: txt(o.i, 255), d: txt(o.d, 255), m: o.m, a: txt(o.a, 40), t: txt(o.t, 80), n: Number(o.n)};
    if (!c.i || !c.d || !['limite', 'minimo', 'tiempo'].includes(c.m)) return null;
    if (c.m === 'limite') c.n = Math.min(50, Math.max(1, Math.round(c.n) || 10));
    if (c.m === 'tiempo') c.n = Math.min(60, Math.max(1, Math.round(c.n) || 3));
    return c;
  } catch { return null; }
}

function abrirClase(c) {
  claseActual = c;
  $('claseAsig').textContent = c.a ? 'Reto de clase · ' + c.a : 'Reto de clase';
  $('claseTitulo').textContent = c.t || 'Reto de clase';
  $('claseIni').textContent = c.i;
  $('claseFin').textContent = c.d;
  $('claseModo').textContent = c.m === 'limite' ? `Llega con ${c.n} clics como máximo.` :
    c.m === 'tiempo' ? `Tienes ${c.n} minutos para llegar.` : 'Llega con el menor número de clics posible.';
  $('claseNombre').value = lsLeer(LS_NOMBRE, '');
  mostrar('clase');
}

$('irCrear').onclick = () => { pintarCrear(); mostrar('crear'); };
$('crear').addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'crAsig') cr.asig = t.value;
  if (t.name === 'crModo') cr.modo = t.value;
  if (t.name === 'crAsig' || t.name === 'crModo') { pintarCrear(); $('crResultado').hidden = true; }
});
for (const cual of ['ini', 'fin']) {
  const q = $(cual === 'ini' ? 'crIniQ' : 'crFinQ'), ul = $(cual === 'ini' ? 'crIniSug' : 'crFinSug');
  q.addEventListener('input', () => buscar(q.value, ul));
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = ul.querySelector('button[data-t]'); if (b) elegirCr(cual, b.dataset.t); } });
  ul.addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) elegirCr(cual, b.dataset.t); });
}
$('crIniAzar').onclick = async () => {
  pintarFicha(null, 'Buscando un artículo al azar…', $('crIniFicha'));
  try { elegirCr('ini', await inicioAlAzar(cr.fin?.title)); }
  catch { pintarFicha(null, 'No se pudo conectar con Wikipedia.', $('crIniFicha')); }
};
$('crear').addEventListener('submit', e => {
  e.preventDefault();
  if (!cr.ini || !cr.fin) { aviso('Elige el artículo de inicio y el de destino.'); return; }
  if (norm(cr.ini.title) === norm(cr.fin.title)) { aviso('El inicio y el destino deben ser distintos.'); return; }
  $('crEnlace').value = location.origin + location.pathname + '?clase=' + b64e(datosCr());
  $('crResultado').hidden = false;
  $('crEnlace').scrollIntoView({behavior: 'smooth', block: 'center'});
});
$('crCopiar').onclick = async () => {
  try { await navigator.clipboard.writeText($('crEnlace').value); aviso('Enlace copiado'); }
  catch { $('crEnlace').select(); aviso('Selecciona y copia el enlace'); }
};
$('crProbar').onclick = () => { const c = leerClase($('crEnlace').value.split('clase=')[1] || ''); if (c) abrirClase(c); };
$('claseEmpezar').onclick = async () => {
  const c = claseActual; if (!c) return;
  lsGuardar(LS_NOMBRE, $('claseNombre').value.trim());
  $('claseEmpezar').disabled = true;
  try {
    const d = await infoPagina(c.d);
    if (!d) { aviso('El artículo de destino de este reto ya no existe.'); return; }
    await empezar({modo: c.m, inicio: c.i, destino: {...d, area: c.a}, maxClics: c.m === 'limite' ? c.n : null, minutos: c.m === 'tiempo' ? c.n : null, clase: {t: c.t, a: c.a}});
  } catch { aviso('No se pudo conectar con Wikipedia.'); }
  finally { $('claseEmpezar').disabled = false; }
};

/* ---------- Arranque ---------- */
pintarReto();
pintarAjustes();
if (aj.tipoDestino === 'elegir' && aj.destinoElegido) elegirDestino(aj.destinoElegido);
else if (aj.tipoDestino === 'elegir') pintarFicha(null, 'Busca el artículo al que quieres llegar.');
else sortearDestino();
const claseParam = new URLSearchParams(location.search).get('clase');
const claseUrl = claseParam && leerClase(claseParam);
if (claseUrl) abrirClase(claseUrl);
else if (claseParam) aviso('El enlace del reto no es válido.');
if (!lsLeer(LS_VISTO, false)) { $('dlgAyuda').showModal(); lsGuardar(LS_VISTO, true); }

})();
