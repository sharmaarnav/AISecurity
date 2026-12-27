#!/usr/bin/env node
// Builds every page of the site from data/layers.js. Run: node build.js
'use strict';
const fs = require('fs');
const path = require('path');
const { AUTHOR, esc, page, sitemap } = require('./lib/layout.js');
const layers = require('./data/layers.js');
const attacks = require('./data/attacks.js');
const { flow, bars, fig } = require('./lib/diagram.js');

const CHECKED = '2026-12-27';
const checked = '27 December 2026';
const site = {
  name: 'AI Security Layers',
  base: 'https://aisecurity.arnav.au/',
  nav: [['Layers', ''], ['Incidents', 'incidents.html'], ['Checklist', 'checklist.html']],
  foot: `<p>AI Security Layers is a free guide by <a href="https://arnav.au/">Arnav Sharma</a>, a cybersecurity architect. Content last checked on ${checked}.</p><p>Severity is a general guide. Your own exposure and data decide what comes first.</p>`,
};
const SEV = { critical: 'Critical', high: 'High', medium: 'Medium' };
const written = [];
function write(p) {
  fs.writeFileSync(path.join(__dirname, p.path), page(site, p));
  if (!p.noindex) written.push(p.path);
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const count = (k) => layers.reduce((n, l) => n + l[k].length, 0);
const file = (l) => `${l.id}.html`;
const attack = (l) => fig('One way it can go wrong', flow(attacks[l.id].map(([t, s], i, all) => ({ t, s, c: i === all.length - 1 ? 'bad' : '' }))));
const level = (l, s) => l.risks.filter((r) => r[1] === s).length;
// Layers 1 to 7 are mostly the provider's job when you use a hosted model
const HOSTED = 7;
const tower = () => {
  const row = (l) => `<li${l.n > HOSTED ? ' class="l2"' : ''}><b><a href="${file(l)}">${l.n}. ${esc(l.name)}</a></b><span>${esc(l.short)}</span></li>`;
  const down = [...layers].reverse();
  return fig('The AI stack, and who secures it', `<ul class="tower"><li class="band"><span>Always your job</span></li>${down.filter((l) => l.n > HOSTED).map(row).join('')}<li class="band"><span>Mostly the provider's job with a hosted model. Yours if you run or train your own.</span></li>${down.filter((l) => l.n <= HOSTED).map(row).join('')}</ul>`);
};

write({
  path: 'index.html',
  nav: '',
  title: 'AI Security Layers: How to Secure AI from Hardware to Governance',
  description: `A practical guide to securing the AI stack in ${layers.length} layers, with ${count('risks')} risks, the controls for each, and ${count('incidents')} real incidents and studies.`,
  schema: [{ '@type': 'WebSite', name: site.name, url: site.base, author: AUTHOR }],
  body: `<h1>How to secure an AI system, layer by layer</h1>
<p class="lede">An AI system is only as safe as its weakest layer. This guide covers ${layers.length} of them, from the GPU to governance, with the main risks, what to do about them and what has gone wrong before.</p>
${tower()}
<h2>Risks by layer</h2>
<div class="table-scroll"><table class="stack"><thead><tr><th scope="col">Layer</th><th scope="col">Main risks</th><th scope="col" class="num">Critical</th><th scope="col" class="num">High</th><th scope="col" class="num">Medium</th></tr></thead><tbody>
${[...layers].reverse().map((l) => `<tr><th scope="row"><a href="${file(l)}">${l.n}. ${esc(l.name)}</a></th><td>${l.risks.slice(0, 2).map((r) => `<a href="${file(l)}#${slug(r[0])}">${esc(r[0])}</a>`).join(', ')}</td>${Object.keys(SEV).map((s) => `<td class="num" data-l="${SEV[s]}">${level(l, s) || ''}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<div class="two"><div class="read">
<h2>Where to start</h2>
<p>If you use a hosted model, the provider looks after most of layers 1 to 7. Start with <a href="infer.html">model inference</a>, <a href="app.html">application and API</a> and <a href="iam.html">identity and access</a>, because those stay your job.</p>
<p>If you run or train your own models, begin at the bottom. An exposed notebook or an unpatched management controller undoes the work above it.</p>
<p>The <a href="checklist.html">checklist</a> puts every control on one page that you can print. For risks mapped to OWASP, MITRE ATLAS and NIST, see <a href="https://aisecrisks.arnav.au/">AI Security Risks</a>.</p>
</div><aside class="side"><h2>Recent incidents</h2><ul>${layers.flatMap((l) => l.incidents.filter((x) => x[0] === '2025').slice(0, 1).map((x) => `<li><a href="${file(l)}#${slug(x[1])}">${esc(x[1])}</a></li>`)).join('')}</ul></aside></div>`,
});

for (const l of layers) {
  const prev = layers[l.n - 2];
  const next = layers[l.n];
  write({
    path: file(l),
    title: l.title,
    description: `${l.intro.split('. ')[0].replace(/\.$/, '')}. ${l.risks.length} risks, controls and real incidents.`.slice(0, 165),
    crumbs: [['AI Security Layers', ''], [l.name, file(l)]],
    schema: [{ '@type': 'TechArticle', headline: l.title, url: site.base + file(l), author: AUTHOR, dateModified: CHECKED }],
    body: `<h1>${esc(l.name)} security for AI systems</h1>
<p class="lede">${esc(l.intro)}</p>
<div class="two"><div class="read">
${attack(l)}
<h2>Risks</h2>
<div class="table-scroll"><table class="stack"><thead><tr><th scope="col">Risk</th><th scope="col">Severity</th></tr></thead><tbody>${l.risks.map(([t, s]) => `<tr><th scope="row"><a href="#${slug(t)}">${esc(t)}</a></th><td data-l="Severity">${SEV[s]}</td></tr>`).join('')}</tbody></table></div>
${l.risks.map(([t, s, d]) => `<section id="${slug(t)}"><h3>${esc(t)}</h3><p>${esc(d)}</p></section>`).join('\n')}
<h2>What to do</h2>
${l.controls.map(([t, steps]) => `<h3>${esc(t)}</h3><ul>${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('\n')}
${l.extra || ''}
<h2>What has gone wrong</h2>
${l.incidents.map(([y, t, d, lesson]) => `<section id="${slug(t)}"><h3>${esc(t)} (${y})</h3><p>${esc(d)}</p><p><strong>Lesson:</strong> ${esc(lesson)}</p></section>`).join('\n')}
<h2>Tools and references</h2>
<ul>${l.tools.map(([n, u, d]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a>: ${esc(d)}</li>`).join('')}</ul>
<p>${prev ? `Previous: <a href="${file(prev)}">${esc(prev.name)}</a>` : ''}${prev && next ? '<br>' : ''}${next ? `Next: <a href="${file(next)}">${esc(next.name)}</a>` : ''}</p>
</div>
<aside class="side"><h2>All layers</h2><ul>${layers.map((x) => `<li>${x === l ? `<strong>${x.n}. ${esc(x.name)}</strong>` : `<a href="${file(x)}">${x.n}. ${esc(x.name)}</a>`}</li>`).join('')}</ul>
${l.related.length ? `<h2>Mapped to frameworks</h2><ul>${l.related.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>` : ''}</aside></div>`,
  });
}

const events = layers.flatMap((l) => l.incidents.map((x) => ({ l, y: x[0], t: x[1], d: x[2] }))).sort((a, b) => b.y - a.y);
write({
  path: 'incidents.html',
  nav: 'incidents.html',
  title: 'AI Security Incidents and Research: A Timeline by Year',
  description: `${events.length} AI security incidents and studies from 2016 to 2025, from Microsoft Tay to EchoLeak, with the layer of the AI stack that each one affected.`,
  crumbs: [['AI Security Layers', ''], ['Incidents', 'incidents.html']],
  body: `<h1>AI security incidents and research</h1><p class="lede">${events.length} cases that shaped how AI systems are secured, newest first. Some are attacks, some are failures and some are studies that proved a point.</p>
${fig('Cases in this list, by year', bars([...new Set(events.map((e) => e.y))].map((y) => ({ name: y, value: events.filter((e) => e.y === y).length, href: `#y${y}` })), 'cases'), 'This counts the cases on this page, not all incidents worldwide.')}
${[...new Set(events.map((e) => e.y))].map((y) => `<h2 id="y${y}">${y}</h2><dl class="facts wide">${events.filter((e) => e.y === y).map((e) => `<dt><a href="${file(e.l)}#${slug(e.t)}">${esc(e.t)}</a></dt><dd>${esc(e.d)} <span class="tag">${esc(e.l.name)} layer</span></dd>`).join('')}</dl>`).join('\n')}`,
});

const total = layers.reduce((n, l) => n + l.controls.reduce((m, c) => m + c[1].length, 0), 0);
write({
  path: 'checklist.html',
  nav: 'checklist.html',
  title: `AI Security Checklist: ${total} Controls for the Whole AI Stack`,
  description: `A free AI security checklist with ${total} controls in ${layers.length} layers, from GPU hardware to governance. Tick items as you go, or print it. No sign-up.`,
  crumbs: [['AI Security Layers', ''], ['Checklist', 'checklist.html']],
  scripts: ['assets/checklist.js'],
  body: `<h1>AI security checklist</h1><p class="lede">${total} controls across ${layers.length} layers. Your ticks stay in this browser and are not sent anywhere.</p>
<p><span id="done" class="meta" aria-live="polite"></span> <button class="btn quiet" type="button" id="print">Print</button> <button class="btn quiet" type="button" id="clear">Clear all ticks</button></p>
${layers.map((l) => `<section><h2><a href="${file(l)}">${l.n}. ${esc(l.name)}</a></h2>${l.controls.map(([t, steps]) => `<fieldset class="ticks"><legend>${esc(t)}</legend>${steps.map((x, i) => `<label><input type="checkbox" value="${l.id}-${slug(t)}-${i}"> <span>${esc(x)}</span></label>`).join('')}</fieldset>`).join('')}</section>`).join('\n')}`,
});

write({ path: '404.html', noindex: true, title: 'Page not found | AI Security Layers', description: 'This page does not exist.', body: '<h1>Page not found</h1><p>Go to the <a href="/">list of layers</a>.</p>' });
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemap(site, written, CHECKED));
fs.writeFileSync(path.join(__dirname, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.base}sitemap.xml\n`);
console.log(`${written.length} pages`);
