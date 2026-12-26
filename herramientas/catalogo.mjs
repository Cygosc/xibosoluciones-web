// Arma las páginas /juegos/ y /apps/ (las que abren los botones "Juegos" y "Aplicaciones" de todas las APK).
// Para sumar una app o cambiar su estado: editá la lista de abajo y corré  node herramientas/catalogo.mjs
// estado: 'play' = pública en Google Play (botón de descarga) · 'prueba' = se pide acceso por WhatsApp · 'desarrollo' = sin botón
import { readFileSync, writeFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url);

const JUEGOS = [
  { n: 'Karen Cat Rescue', cat: 'Juego de rescate', ico: 'karen-icon.png', id: 'com.karencatrescue.game', estado: 'play', d: 'Rescatá a los gatos encerrados en la casa de Karen y esquivá las macetas que tira desde la terraza. Basado en una historia real.' },
  { n: 'Karen Cat Defense', cat: 'Defensa de torres', ico: 'defense-icon.png', id: 'ar.cygosc.karencatdefense', estado: 'play', d: 'Ratas y pájaros quieren el depósito de comida. Armá tu escuadrón de gatos, mejoralo y defendé 20 ciudades con sus jefes.' },
  { n: 'Karen Cat Ovillos', cat: 'Puzle', ico: 'ovillos-icon.png', id: 'ar.cygosc.karencatovillos', estado: 'prueba', d: 'Karen teje cuadros y los gatos del refugio los destejen. Elegí al gato justo para que tire de su ovillo en 120 niveles.' },
  { n: 'Karen Cat Zombis', cat: 'Defensa por oleadas', ico: 'zombis-icon.png', id: 'ar.cygosc.karencatzombis', estado: 'prueba', d: 'Arturo y sus hermanas defienden la terraza de oleadas de zombis. Equipá a cada gato, mejorá la base y vencé a los jefes.' },
  { n: 'Ludo Karen Cat', cat: 'Juego de mesa online', ico: 'ludo-icon.png', id: 'com.xibosoluciones.ludokarencat', estado: 'desarrollo', d: 'El Ludo de siempre, con gatos. Creá una sala, pasales el código a tus amigos y jueguen de 2 a 4, solos o en equipos.' },
  { n: 'Karen: El Misterio de las Medias', cat: 'Juego de reflejos', ico: 'medias-icon.png', id: '', estado: 'desarrollo', d: 'En el barrio desaparecen medias, siempre una de cada par. Armá pares contra reloj y descubrí qué esconde el lavarropas.' },
];
const APPS = [
  { n: 'PesoTrack', cat: 'Finanzas personales', ico: 'pesotrack-icon.png', id: 'com.cygosc.pesotrack', estado: 'play', d: 'Anotá gastos y cuotas en segundos, armá presupuestos y mirá tu plata en pesos y en dólar blue actualizado.' },
  { n: 'Cortes CABA', cat: 'Ciudad y movilidad', ico: 'cortes-icon.png', id: 'ar.cygosc.cortescaba', estado: 'play', d: 'Mapa de calles cortadas en Buenos Aires por partidos, recitales, marchas y obras, con horarios y avisos.' },
  { n: 'Recitales AR', cat: 'Música y eventos', ico: 'recitales-icon.png', id: 'ar.cygosc.recitalesar', estado: 'prueba', d: 'Recitales y festivales de toda la Argentina con fecha, lugar y link a las entradas. Seguí a tus bandas y recibí avisos.' },
  { n: 'Relojes y Diagnóstico ELM327', cat: 'Autos', ico: 'relojes-icon.png', id: 'ar.cygosc.relojesobd', estado: 'prueba', d: 'Conectá tu escáner ELM327 y mirá en el celular temperatura, RPM, batería y los códigos de error explicados.' },
  { n: 'Xibo Archivos', cat: 'Herramientas', ico: 'archivos-icon.svg', id: 'ar.cygosc.xiboarchivos', estado: 'desarrollo', d: 'Administrador de archivos con visor de imágenes, video, música, texto y PDF incorporado. Con papelera y ZIP.' },
];

const BADGE = { play: ['ok', 'Disponible'], prueba: ['test', 'En prueba'], desarrollo: ['dev', 'En desarrollo'] };
function boton(a, medio) {
  if (a.estado === 'play') return `<a class="btn btn--descargar" href="https://play.google.com/store/apps/details?id=${a.id}&amp;referrer=utm_source%3Dweb%26utm_medium%3D${medio}" target="_blank" rel="noopener">↓ Descargar gratis en Google Play</a>`;
  if (a.estado === 'prueba') {
    const txt = encodeURIComponent(`Hola! Quiero probar antes del lanzamiento ${a.n}. Mi mail de Google Play es: `).replace(/'/g, '%27');
    return `<a class="btn btn--prueba" href="https://wa.me/5491164583428?text=${txt}" target="_blank" rel="noopener">Pedir acceso de prueba</a>`;
  }
  return `<p class="app__pronto">Todavía no se puede descargar. Muy pronto.</p>`;
}
const tarjeta = (a, medio) => `
      <article class="app${a.estado === 'play' ? '' : ' app--prueba'}">
        <div class="app__head">
          <img class="app__icon" src="../assets/apps/${a.ico}" alt="" width="64" height="64">
          <div><h2>${a.n}</h2><p class="app__cat">${a.cat}</p></div>
          <span class="badge badge--${BADGE[a.estado][0]}">${BADGE[a.estado][1]}</span>
        </div>
        <p class="app__desc">${a.d}</p>
        ${boton(a, medio)}
      </article>`;

const inicio = readFileSync(new URL('index.html', raiz), 'utf8').replace(/\r\n/g, '\n');
const fuera = s => s.replace(/(src|href)="(assets|css|js)\//g, '$1="../$2/').replace(/href="#/g, 'href="../#').replace(/href="(juegos|apps)\/"/g, 'href="../$1/"');
const corte = (a, b) => { const i = inicio.indexOf(a), j = inicio.indexOf(b, i); if (i < 0 || j < 0) throw Error('No encuentro ' + a + ' en index.html'); return fuera(inicio.slice(i, j + b.length)); };
const analytics = corte('<!-- Etiqueta de Google', '</script>\n  <script>') + corte('\n    window.dataLayer', '</script>');
const fuentes = corte('<link rel="preconnect" href="https://fonts.googleapis.com">', 'rel="stylesheet">') + '\n  ' + corte('<link rel="stylesheet" href="css/', '>');

function pagina(dir, lista, { titulo, h1, bajada, desc }) {
  const html = `<!doctype html>
<!-- Página generada por herramientas/catalogo.mjs: no editar a mano -->
<html lang="es-AR">
<head>
  ${analytics}
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${titulo}</title>
  <meta name="description" content="${desc}">
  <meta property="og:title" content="${titulo}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="https://xibosoluciones.com/assets/logo/xibo-soluciones.png">
  <meta property="og:url" content="https://xibosoluciones.com/${dir}/">
  <link rel="canonical" href="https://xibosoluciones.com/${dir}/">
  <meta name="theme-color" content="#05577B">
  <link rel="icon" href="../assets/logo/isotipo.svg" type="image/svg+xml">
  ${fuentes}
</head>
<body>
${corte('<header class="top">', '</header>').replace('href="../#inicio"', 'href="../"')}
<main>
<section class="sec catalogo">
  <div class="wrap">
    <nav class="solapas" aria-label="Catálogo">
      <a href="../juegos/"${dir === 'juegos' ? ' aria-current="page"' : ''}>Juegos</a>
      <a href="../apps/"${dir === 'apps' ? ' aria-current="page"' : ''}>Aplicaciones</a>
    </nav>
    <h1 class="sec__t">${h1}</h1>
    <p class="sec__sub">${bajada}</p>
    <div class="apps">${lista.map(a => tarjeta(a, dir)).join('\n')}
    </div>
  </div>
</section>
</main>
${corte('<footer class="pie">', '</footer>')}
<script src="../js/main.js?v=3"></script>
</body>
</html>
`;
  writeFileSync(new URL(dir + '/index.html', raiz), html);
}
pagina('juegos', JUEGOS, { titulo: 'Juegos para Android · Xibo Soluciones', h1: 'Todos nuestros juegos', bajada: 'Gatos, estrategia y puzles para Android. Descargá los que ya están y pedí acceso a los que vienen.', desc: 'Todos los juegos de Xibo Soluciones para Android: Karen Cat Rescue, Karen Cat Defense, Ovillos, Zombis, Ludo y más.' });
pagina('apps', APPS, { titulo: 'Aplicaciones para Android · Xibo Soluciones', h1: 'Todas nuestras aplicaciones', bajada: 'Herramientas simples para el día a día. Descargá las que ya están y pedí acceso a las que vienen.', desc: 'Todas las aplicaciones de Xibo Soluciones para Android: PesoTrack, Cortes CABA, Recitales AR, Relojes ELM327 y Xibo Archivos.' });
console.log('Listo: juegos/index.html y apps/index.html');
