// Verifica PSYCO: node psyco-verifica.mjs <cartella-app>
import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw;
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] || '.');
const shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const types = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.webmanifest':'application/manifest+json', '.png':'image/png' };
const srv = http.createServer((q, r) => {
  let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } });
}).listen(0);
const URL0 = `http://localhost:${srv.address().port}/`;
let ok = 0, ko = 0;
const check = (c, msg) => { c ? ok++ : ko++; console.log(`${c ? '✔' : '✘'} ${msg}`); };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errs.push(m.text()));
await p.goto(URL0); await p.waitForLoadState('networkidle');

// file PWA
for (const f of ['manifest.webmanifest', 'sw.js', 'icon-32.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', '.nojekyll']) check(fs.existsSync(path.join(dir, f)), `esiste ${f}`);
const swOk = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
check(swOk, 'service worker registrato');

const noHScroll = async name => {
  for (const w of [360, 390, 430]) {
    await p.setViewportSize({ width: w, height: 800 });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w) { check(false, `${name}: scroll orizzontale a ${w}px (${sw})`); return; }
  }
  check(true, `${name}: nessuno scroll orizzontale 360/390/430`);
  await p.setViewportSize({ width: 390, height: 844 });
};
const atHome = () => p.evaluate(() => !!document.querySelector('.hanko[data-go]'));

// dati di esempio per la settimana (per i grafici)
await p.evaluate(() => {
  const S = JSON.parse(localStorage.getItem('psyco.v1') || '{}');
  const pad = n => String(n).padStart(2, '0'), now = new Date();
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const pat = [ {m:['joy'],p:['sad'],s:['sad','fear']}, {m:['fear'],p:['fear','anger'],s:['sad']}, {m:['joy'],p:['joy'],s:['anger']},
    {m:['sad'],p:['disgust'],s:['joy']}, {m:['joy'],p:['joy'],s:['joy','fear']}, {m:['fear'],p:['sad'],s:['sad']}, {m:['joy'],p:[],s:[]} ];
  S.days = S.days || {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon); d.setDate(mon.getDate() + i - 7);
    const d2 = new Date(mon); d2.setDate(mon.getDate() + i);
    const k = x => `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`;
    S.days[k(d)] = { mood: pat[(i + 3) % 7], notes: {m:'',p:'',s:''}, done: i % 2 ? [{ id:'b478', t:'8:10', s:76 }] : [] };
    if (d2 <= now) S.days[k(d2)] = { mood: pat[i], notes: {m:'',p:'',s:''}, done: i % 3 ? [{ id:'m-body', t:'21:00', s:600 }] : [] };
  }
  localStorage.setItem('psyco.v1', JSON.stringify(S));
});
await p.reload(); await p.waitForLoadState('networkidle');

// home
await noHScroll('Oggi');
await p.screenshot({ path: `${shots}/01-oggi.png`, fullPage: true });

// tab
for (const [t, n] of [['pratica', '02-pratica'], ['diario', '03-diario'], ['quesiti', '04-quesiti']]) {
  await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(200);
  await noHScroll(t);
  await p.screenshot({ path: `${shots}/${n}.png`, fullPage: true });
  await p.evaluate(() => history.back()); await p.waitForTimeout(200);
  check(await atHome(), `${t}: indietro torna alla home`);
}
// tab non accumulano cronologia
await p.click('[data-tab="pratica"]'); await p.click('[data-tab="diario"]'); await p.click('[data-tab="quesiti"]');
await p.evaluate(() => history.back()); await p.waitForTimeout(200);
check(await atHome(), 'più tab di fila: un solo indietro torna alla home');

// grafico: tooltip e legenda
await p.click('[data-tab="diario"]'); await p.waitForTimeout(200);
await p.click('rect[data-i="0"]'); await p.waitForTimeout(100);
check(await p.isVisible('#tip'), 'grafico: tocco su un giorno mostra il dettaglio');
await p.screenshot({ path: `${shots}/03b-diario-tooltip.png` });
await p.click('[data-f="sad"]'); await p.waitForTimeout(200);
check(await p.evaluate(() => document.querySelectorAll('.lg.off').length === 4), 'legenda: isola una emozione');
await p.screenshot({ path: `${shots}/03c-diario-focus.png` });
await p.click('[data-f="sad"]');
await p.click('[data-w="-1"]'); await p.waitForTimeout(150);
check(await p.evaluate(() => /scorsa/.test(document.body.textContent)), 'settimana precedente');
await p.click('.day[data-day]'); await p.waitForTimeout(150);
check(await p.isVisible('#diary textarea'), 'giorno del calendario si apre con note');
await noHScroll('Giorno');
await p.screenshot({ path: `${shots}/05-giorno.png`, fullPage: true });
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
check(await atHome(), 'giorno → diario → home con due indietro');

// diario dalla home persiste
const before = await p.$$eval('#diary .emo.on', x => x.length);
await p.click('#diary .row:nth-child(3) [data-emo="anger"]');
await p.reload(); await p.waitForLoadState('networkidle');
const after = await p.$$eval('#diary .emo.on', x => x.length);
check(after === before + 1 || after === before - 1, 'emozione salvata dopo ricarica');

// respiro end-to-end con orologio finto
await p.clock.install();
await p.reload(); await p.waitForLoadState('networkidle');
const doneBefore = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('psyco.v1')); const d = new Date(); const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; return S.days[k]?.done.length || 0; });
await p.click('[data-play="b478"]');
await noHScroll('Respiro');
await p.click('[data-a="-"]'); await p.click('[data-a="-"]');  // 2 cicli
await p.click('[data-a="start"]');
await p.clock.runFor(6000);
await p.screenshot({ path: `${shots}/06-respiro.png` });
await p.clock.runFor(40000);
check(await p.evaluate(() => /Fatto/.test(document.querySelector('#center').textContent)), 'respiro 4·7·8 completato');
await p.screenshot({ path: `${shots}/07-respiro-fine.png`, fullPage: true });
await p.click('[data-back]'); await p.waitForTimeout(150);
check(await atHome(), 'Fine riporta alla home');
const doneAfter = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('psyco.v1')); const d = new Date(); const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; return S.days[k]?.done.length || 0; });
check(doneAfter === doneBefore + 1, 'pratica registrata nel giorno');

// meditazione end-to-end
await p.click('[data-tab="pratica"]');
await p.click('[data-play="m-rain"]');
await noHScroll('Meditazione');
await p.click('[data-a="-"]'); // 5 min
await p.click('[data-a="start"]');
await p.clock.runFor(90000);
await p.screenshot({ path: `${shots}/08-meditazione.png` });
check(await p.evaluate(() => document.querySelector('#guide').textContent.length > 10), 'meditazione mostra la guida');
await p.clock.runFor(220000);
check(await p.evaluate(() => /Fatto/.test(document.querySelector('#center').textContent)), 'meditazione RAIN completata');
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
check(await atHome(), 'meditazione → pratica → home');

// quesito: risposta salvata
await p.click('.card.q');
await noHScroll('Quesito');
await p.fill('#ans', 'Avrei più tempo per le persone che amo.');
await p.clock.runFor(500);
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('psyco.v1')).questions.some(q => q.answers.some(a => /persone/.test(a.text))));
check(saved, 'risposta al quesito salvata');
await p.click('[data-tab="quesiti"]');
await p.fill('#newq', 'Che cosa mi fa sentire vivo?'); await p.click('#addq');
check(await p.evaluate(() => JSON.parse(localStorage.getItem('psyco.v1')).questions.length === 9), 'nuovo quesito aggiunto');
await p.click('.item[data-q]');
await p.screenshot({ path: `${shots}/09-quesito.png`, fullPage: true });
await p.evaluate(() => history.back()); await p.evaluate(() => history.back()); await p.waitForTimeout(200);

// note
await p.click('[data-tab="note"]'); await p.waitForTimeout(150);
await noHScroll('Note');
await p.click('[data-new]');
await p.fill('#ntext', 'Quando arriva un pensiero difficile, chiediti: mi è utile, adesso?');
await p.fill('#nsrc', 'Il libro della terapia'); await p.fill('#npage', '42');
await p.click('#npin'); await p.click('#nsave'); await p.waitForTimeout(150);
await p.click('[data-new]'); await p.fill('#ntext', 'Fare una cosa alla volta.'); await p.click('#nsave'); await p.waitForTimeout(150);
check(await p.evaluate(() => JSON.parse(localStorage.getItem('psyco.v1')).notes.length === 2), 'due note salvate');
check(await p.evaluate(() => document.querySelectorAll('.ncard').length === 2), 'note in elenco');
await p.screenshot({ path: `${shots}/13-note.png`, fullPage: true });
await p.click('.ncard'); await p.waitForTimeout(100);
await noHScroll('Nota');
await p.screenshot({ path: `${shots}/14-nota.png`, fullPage: true });
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
await p.evaluate(() => history.back()); await p.waitForTimeout(150);
check(await atHome(), 'nota → note → home');
check(await p.evaluate(() => /mi è utile/.test(document.body.textContent)), 'nota in evidenza nella home');

// impostazioni e palette
await p.click('.hanko[data-go]');
await noHScroll('Impostazioni');
await p.screenshot({ path: `${shots}/10-impostazioni.png`, fullPage: true });
const lum = h => { const c = [1,3,5].map(i => parseInt(h.slice(i, i+2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126*c[0] + .7152*c[1] + .0722*c[2]; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const PAL = await p.evaluate(() => PALETTES);
for (const [k, v] of Object.entries(PAL)) {
  check(cr(v['--ink'], v['--bg']) >= 7, `${k}: testo/sfondo ${cr(v['--ink'], v['--bg']).toFixed(1)}:1`);
  check(cr(v['--muted'], v['--bg']) >= 4.5, `${k}: secondario/sfondo ${cr(v['--muted'], v['--bg']).toFixed(1)}:1`);
  check(cr(v['--on-deep'], v['--deep']) >= 4.5, `${k}: testo su pulsante ${cr(v['--on-deep'], v['--deep']).toFixed(1)}:1`);
  check(cr(v['--accent'], v['--bg']) >= 4.5, `${k}: accento/sfondo ${cr(v['--accent'], v['--bg']).toFixed(1)}:1`);
}
for (const k of Object.keys(PAL)) {
  await p.click(`[data-pal="${k}"]`); await p.waitForTimeout(100);
  await p.evaluate(() => history.back()); await p.waitForTimeout(150);
  await p.screenshot({ path: `${shots}/11-oggi-${k}.png`, fullPage: true });
  await p.click('[data-tab="diario"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: `${shots}/12-diario-${k}.png` });
  await p.evaluate(() => history.back()); await p.waitForTimeout(150);
  await p.click('.hanko[data-go]');
}
await p.click('[data-pal="washi"]');

check(errs.length === 0, `nessun errore JS ${errs.length ? JSON.stringify(errs) : ''}`);
console.log(`\n${ok} ok, ${ko} da correggere`);
await b.close(); srv.close();
process.exit(ko ? 1 : 0);
