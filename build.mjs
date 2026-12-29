// Turns content.mjs into plain HTML pages in site/. No dependencies.  Run: node build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import c from './content.mjs';

const out = new URL('./site/', import.meta.url);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

// width and height of a png, jpg or webp, so the page never jumps while pictures load
function size(name) {
  const url = new URL('images/' + name, out);
  if (!existsSync(url)) throw new Error(`Picture not found: site/images/${name}`);
  const b = readFileSync(url);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i < b.length;) {
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`Use png, jpg or webp for ${name}`);
}
const img = (name, alt, extra = '') => { const [w, h] = size(name); return `<img src="images/${esc(name)}" width="${w}" height="${h}" alt="${esc(alt)}" ${extra}>`; };

const logo = `<svg viewBox="-2 0 200 94" role="img" aria-label="${esc(c.name)}"><path d="M14 14C12 30 9 46 13 55C16 62 24 61 30 54C40 44 52 26 51 14C50 5 41 6 40 18C38 40 40 62 38 80C37 88 30 86 33 78C36 70 48 64 56 56M4 31C20 28 38 34 56 32M86 36C78 30 64 36 63 49C62 60 72 63 80 53C84 47 87 40 87 35C86 44 84 56 90 60C95 62 101 55 104 36C103 46 104 57 112 58C121 58 127 46 129 35C128 52 127 74 117 84C110 90 104 84 110 76C117 67 134 64 143 55M168 36C160 30 146 36 145 49C144 60 154 63 162 53C166 47 169 40 169 35C168 44 166 56 172 60C178 62 187 57 193 48"/></svg>`;
const icons = {
  Instagram: '<path d="M8.2 3.6C5 3.7 3.6 5.2 3.6 8.3v7.6c0 3 1.5 4.5 4.6 4.5h7.7c3 0 4.5-1.5 4.5-4.6V8.2c0-3-1.5-4.6-4.5-4.6zM12 8.2a3.8 3.8 0 1 0 .1 7.6 3.8 3.8 0 0 0-.1-7.6zM16.9 6.9v.2"/>',
  LinkedIn: '<path d="M8.2 3.6C5 3.7 3.6 5.2 3.6 8.3v7.6c0 3 1.5 4.5 4.6 4.5h7.7c3 0 4.5-1.5 4.5-4.6V8.2c0-3-1.5-4.6-4.5-4.6zM8 10.6v5.6M8 7.6v.1M11.7 16.2v-5.6M11.7 13c.2-1.700 1.200-2.500 2.400-2.400 1.400.1 2 1 2 2.500v3.100"/>',
};
const social = label => c.social.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener"${label ? '' : ` aria-label="${esc(s.name)}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${icons[s.name] || '<path d="M5 12h14M13 6l6 6-6 6"/>'}</svg>${label ? esc(s.name) : ''}</a>`).join('');

// a wavy painted edge, like the coloured base of a house wall
const edge = () => { let d = 'M0 30V14'; for (let x = 40; x <= 1600; x += 40) d += `Q${x - 20} ${(9 + Math.sin(x * .021) * 5 + Math.sin(x * .067) * 3).toFixed(1)} ${x} ${(12 + Math.sin(x * .034) * 4).toFixed(1)}`; return `<svg class="edge" viewBox="0 0 1600 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V30Z"/></svg>`; };

const windowLink = k => `<a class="window" href="${k.slug}.html" style="--shutter:${k.shutter}">
      <span class="opening"><span class="view">${img(k.cover, '', 'loading="lazy"')}</span><i class="leaf"></i><i class="leaf right"></i></span>
      <span class="label">${esc(k.title)}</span></a>`;

function page(file, { title, colour, body, cls = '', here = '', head = '' }) {
  const nav = [['index.html#work', 'Work', 'work'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']]
    .map(([h, t, k]) => `<a href="${h}"${here === k ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  writeFileSync(new URL(file, out), `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(c.description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(new URL(file === 'index.html' ? '' : file, c.url))}">
<meta property="og:image" content="${esc(new URL('images/' + c.shareImage, c.url))}">
<meta name="twitter:card" content="summary_large_image">${c.draft ? '\n<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="${colour}">
<link rel="icon" href="images/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&amp;family=Mansalva&amp;display=swap">
<link rel="stylesheet" href="style.css">
${head}</head>
<body class="${cls}" style="--page:${colour}">
<a class="skip" href="#main">Skip to content</a>
<header><a class="logo" href="index.html">${logo}</a><nav aria-label="Main">${nav}</nav><div class="social">${social()}</div></header>
<main id="main">
${body}
</main>
<footer>${edge()}<div><a class="logo" href="index.html">${logo}</a><nav aria-label="Footer">${nav}</nav><div class="social">${social()}</div>${c.draft ? '<p>Sample pictures and text, for preview. The real ones will replace them.</p>' : ''}</div></footer>
<script src="main.js"></script>
</body>
</html>
`);
}

page('index.html', {
  title: c.name, colour: '#f6c9bd', cls: 'home',
  head: `<link rel="preload" as="image" href="images/${c.home.image}" imagesrcset="images/${c.home.imageSmall} 1400w, images/${c.home.image} 2400w" imagesizes="(max-width:700px) 160vw, 100vw">\n`,
  body: `<section class="hero">
  <img class="scene" src="images/${c.home.image}" srcset="images/${c.home.imageSmall} 1400w, images/${c.home.image} 2400w" sizes="(max-width:700px) 160vw, 100vw" alt="" style="--focus:${c.home.focus}" fetchpriority="high">
  <div class="intro"><h1>${esc(c.home.text)}</h1><a class="go" href="#work">${esc(c.home.button)}</a></div>
  <img class="parapet" src="images/parapet.webp" alt="" width="2400" height="400">
</section>
<section class="facade" id="work">
  <h2>${esc(c.home.workTitle)}</h2><p>${esc(c.home.workText)}</p>
  <div class="windows">${c.categories.map(windowLink).join('\n    ')}</div>
</section>`,
});

c.categories.forEach((k, n) => {
  // uncropped pictures in loose rows: a wide one alone, or two sharing a height
  const rows = []; const w = k.works.map((x, i) => ({ ...x, i, r: (([a, b]) => a / b)(size(x.image)) }));
  while (w.length) { const a = w.shift(); rows.push(w.length ? [a, w.shift()] : [a]); }
  const piece = x => `<figure style="--r:${x.r.toFixed(4)}"><a href="images/${esc(x.image)}" data-i="${x.i}">${img(x.image, x.title, x.i < 2 ? '' : 'loading="lazy"')}</a><figcaption><b>${esc(x.title)}</b> ${esc(x.note || '')}</figcaption></figure>`;
  const others = c.categories.filter(o => o !== k);
  page(`${k.slug}.html`, {
    title: `${k.title}, ${c.name}`, colour: k.page, here: 'work', cls: 'category',
    body: `<div class="title"><h1>${esc(k.title)}</h1><p>${esc(k.text)}</p></div>
<div class="gallery">${rows.map(r => `<div class="row${r.length < 2 ? ' one' : ''}">${r.map(piece).join('')}</div>`).join('\n')}</div>
${others.length ? `<section class="others"><h2>Other windows</h2><div class="windows">${others.map(windowLink).join('')}</div></section>` : ''}
<dialog aria-label="${esc(k.title)}"><img alt=""><p aria-live="polite"></p><button class="prev" aria-label="Previous picture"><svg viewBox="0 0 24 24"><path d="M15 4c-3 3-6 5.500-8 8 2 2.500 5 5 8 8"/></svg></button><button class="next" aria-label="Next picture"><svg viewBox="0 0 24 24"><path d="M9 4c3 3 6 5.500 8 8-2 2.500-5 5-8 8"/></svg></button><button class="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5c5 4 9 9 14 14M19 5C14 9 10 14 5 19"/></svg></button></dialog>`,
  });
});

page('about.html', {
  title: `About, ${c.name}`, colour: c.about.page, here: 'about', cls: 'split',
  body: `<div class="words"><h1>${esc(c.about.title)}</h1>${c.about.text.map(t => `<p>${esc(t)}</p>`).join('')}<a class="go" href="contact.html">${esc(c.about.linkText)}</a></div>${img(c.about.image, c.about.imageAlt)}`,
});
page('contact.html', {
  title: `Contact, ${c.name}`, colour: c.contact.page, here: 'contact', cls: 'split',
  body: `<div class="words"><h1>${esc(c.contact.title)}</h1><p>${esc(c.contact.text)}</p><p class="mail"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p><div class="social named">${social(true)}</div></div>${img(c.contact.image, c.contact.imageAlt)}`,
});
console.log(`Built ${c.categories.length + 3} pages in site/`);
