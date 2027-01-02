// Builds the résumé PDF, the link-preview image and the browser icons from src, so they never drift from the site.
// Run with: npm run share-files   (needs Google Chrome; set CHROME to use another path)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = fileURLToPath(new URL('..', import.meta.url));

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const data = await vite.ssrLoadModule('/src/data/portfolio.ts');
const { slabs } = await vite.ssrLoadModule('/src/config/logo.ts');
await vite.close();

const { personalInfo: me, skills, experiences, stories, projects, education, certifications, awards, languages } = data;
const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const list = (items, render) => items.map(render).join('');
const years = (text) => text.replace(' - ', ' to ');
const fields = [...new Set(skills.map((skill) => skill.category))];
const fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400..700&family=Inter:wght@400..700&display=block">';

const resume = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Nikunj Prajapati, résumé</title>${fonts}<style>
@page{size:A4;margin:14mm 15mm}*{box-sizing:border-box}body{margin:0;font:9.6pt/1.45 Inter,sans-serif;color:#1e293b}
h1,h2,h3{font-family:'Space Grotesk',sans-serif;color:#0b1220;margin:0;letter-spacing:-.02em}h1{font-size:25pt;line-height:1}
h2{font-size:12.5pt;margin:15pt 0 6pt;padding-top:7pt;border-top:1.2pt solid #2563eb}h3{font-size:10.6pt}
p,ul,dl{margin:0}ul{padding-left:12pt}li{margin:1.6pt 0}a{color:#1d4ed8;text-decoration:none}
.role{font-size:12pt;color:#1d4ed8;font-weight:600;margin:4pt 0 5pt}.muted{color:#475569}.row{display:flex;justify-content:space-between;gap:12pt;align-items:baseline}
article{margin-bottom:9pt}h2,h3,.row{break-after:avoid}li,.item{break-inside:avoid}.item{margin-bottom:5pt}
dl{display:grid;grid-template-columns:104pt 1fr;gap:2.4pt 10pt}dt{font-weight:600}dd{margin:0}.two{display:grid;grid-template-columns:1.25fr 1fr;gap:0 24pt}
</style><body>
<h1>Nikunj Prajapati</h1><p class="role">${escape(me.title)}</p>
<p>${escape(me.location)} · <a href="mailto:${me.email}">${me.email}</a> · <a href="${me.linkedin}">LinkedIn</a> · <a href="${me.github}">GitHub</a> · <a href="${me.website}">${me.website.replace('https://', '')}</a></p>
<p style="margin-top:8pt">${escape(me.summary)}</p>
<h2>Skills</h2><dl>${list(fields, (field) => `<dt>${field}</dt><dd>${skills.filter((s) => s.category === field).map((s) => escape(s.name)).join(', ')}</dd>`)}</dl>
<h2>Experience</h2>${list(experiences, (job) => `<article><div class="row"><h3>${escape(job.title)}, ${escape(job.company)}</h3><span class="muted">${years(job.duration)}</span></div>
<ul>${list(job.responsibilities, (item) => `<li>${escape(item)}</li>`)}</ul></article>`)}
<h2>Selected work</h2>${list([...stories].reverse().slice(0, 5), (s) => `<div class="item"><div class="row"><h3>${escape(s.title)}</h3><span class="muted">${escape(s.industry)}, ${years(s.years)}</span></div><p>${escape(s.part)} ${escape(s.change)}</p></div>`)}
<h2>My own apps</h2><ul><li><b>NxN Gym.</b> A workout and recovery coach for iOS. In progress.</li><li><b>Lumen.</b> Adaptive e-learning in SwiftUI with an AI tutor.</li>${list(projects.slice(0, 3), (p) => `<li><b>${p.name}.</b> ${escape(p.text)}</li>`)}</ul>
<div class="two"><div><h2>Certifications</h2><ul>${list(certifications.slice(0, 6), (c) => `<li>${escape(c.name)}, ${escape(c.issuer)}</li>`)}</ul></div>
<div><h2>Education</h2>${list(education, (e) => `<div class="item"><b>${escape(e.degree)}</b><br><span class="muted">${escape(e.institution)}, ${years(e.duration)}</span></div>`)}
<p><b>Awards:</b> ${awards.map((a) => escape(a.name)).join(', ')}</p><p><b>Languages:</b> ${languages.map((l) => l.name).join(', ')}</p></div></div></body></html>`;

const mark = (accent) => `<g stroke-linejoin="round" stroke-width="5">${list(slabs, ({ shape, accent: isAccent }) => {
    const colour = isAccent ? accent : '#fff';
    return `<polygon points="${shape.map((point) => point.join(',')).join(' ')}" fill="${colour}" stroke="${colour}"/>`;
})}</g>`;
const icon = (corner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1d2c52"/><stop offset="1" stop-color="#0a1022"/></linearGradient><linearGradient id="a" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#2f74f5"/><stop offset="1" stop-color="#00d4ff"/></linearGradient></defs><rect width="160" height="160" rx="${corner}" fill="url(#t)"/><g transform="translate(20.150 34.400) scale(1.140)">${mark('url(#a)')}</g></svg>`;

const portrait = readFileSync(join(root, 'src/assets/portrait.webp')).toString('base64');
const card = `<!doctype html><meta charset="utf-8">${fonts}<style>
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:radial-gradient(48% 70% at 80% 34%,#2563eb70,transparent),radial-gradient(34% 44% at 98% 86%,#00d4ff42,transparent),#080d1a;color:#f8fafc;font-family:'Space Grotesk'}
h1{position:absolute;left:72px;top:156px;width:660px;margin:0;font-size:66px;line-height:1.05;letter-spacing:-.045em}span{background:linear-gradient(110deg,#2f7bf0,#00d4ff);-webkit-background-clip:text;color:transparent}
p{position:absolute;left:72px;bottom:66px;margin:0;font:500 27px/1.4 Inter;color:#a9b6ca}b{color:#f8fafc;font-weight:600}img{position:absolute;right:-6px;bottom:0;height:590px}svg{position:absolute;left:72px;top:48px;width:76px}
</style>${icon(38)}<h1>I build software for the moments when <span>ordinary software breaks.</span></h1><p><b>Nikunj Prajapati</b><br>${escape(me.title)}</p><img src="data:image/webp;base64,${portrait}">`;

const work = mkdtempSync(join(tmpdir(), 'share-'));
const chrome = (html, ...flags) => {
    const page = join(work, 'page.html');
    writeFileSync(page, html);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${work}/profile`, '--virtual-time-budget=6000', ...flags, `file://${page}`], { stdio: 'ignore', timeout: 40000 });
};
try {
    chrome(resume, '--no-pdf-header-footer', `--print-to-pdf=${join(root, 'public/Nikunj-Prajapati-Resume.pdf')}`);
    chrome(card, '--window-size=1200,630', `--screenshot=${join(root, 'public/og.png')}`);
    writeFileSync(join(root, 'public/icon.svg'), icon(38));
    // A fixed size, because Chrome lays pages out at least 500 pixels wide.
    const page = (corner, size) => `<style>body{margin:0}svg{display:block;width:${size}px}</style>${icon(corner)}`;
    chrome(page(38, 96), '--window-size=96,96', '--default-background-color=00000000', `--screenshot=${join(root, 'public/icon-96.png')}`);
    // iOS rounds the corners itself.
    chrome(page(0, 180), '--window-size=180,180', `--screenshot=${join(root, 'public/apple-touch-icon.png')}`);
    console.log('Saved the résumé, og.png and the icons to public/');
} finally {
    rmSync(work, { recursive: true, force: true });
}
