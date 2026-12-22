#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { MANUAL } from '../lib/guide.js';

function sectionHtml(lang) {
  const g = MANUAL[lang];
  return `
    <section class="lang">
      <h1>${g.title}</h1>
      <p class="lead">${g.lead}</p>
      <p class="honesty">${g.honesty}</p>
      <h2>營辦商 / Operators</h2>
      <ul>
        <li>九巴 KMB、龍運 LWB</li>
        <li>城巴 Citybus</li>
        <li>新大嶼山巴士 NLB</li>
        <li>專線小巴 GMB（港島／九龍／新界）</li>
        <li>港鐵 MTR</li>
      </ul>
      ${g.sections.map((s) => `
        <h2>${s.h}</h2>
        ${s.p.map((p) => `<p>${p}</p>`).join('')}
      `).join('')}
    </section>`;
}

const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <title>TransitBuddy 使用手冊</title>
  <style>
    @page { size: A4; margin: 16mm 15mm; }
    body { font-family: "PingFang HK", "Noto Sans CJK TC", "Hiragino Sans GB", sans-serif; color: #2A241C; line-height: 1.5; font-size: 12px; background: #FFF8EF; }
    h1 { font-size: 20px; color: #17675f; page-break-before: always; margin-top: 0; }
    .lang:first-of-type h1 { page-break-before: avoid; }
    h2 { font-size: 14px; margin-top: 1.15em; color: #1d4f4a; page-break-after: avoid; }
    p { margin: 0.45em 0 0.7em; }
    .lead { font-size: 13px; }
    .honesty { background: #eef6f5; padding: 8px 10px; border-radius: 6px; }
    .muted { color: #64748b; }
    ul { padding-left: 1.2em; margin-top: 0.3em; }
    .cover { margin-bottom: 1.2em; }
  </style>
</head>
<body>
  ${sectionHtml('zh')}
  ${sectionHtml('en')}
</body>
</html>
`;

const root = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(root, '../public/user-manual.html');
const pdfPath = path.join(root, '../public/user-manual.pdf');
await writeFile(htmlPath, html);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`file://${htmlPath}`);
await page.pdf({
  path: pdfPath,
  format: 'A4',
  printBackground: true,
  margin: { top: '16mm', right: '15mm', bottom: '16mm', left: '15mm' }
});
await browser.close();
console.log('ok user-manual.pdf');
