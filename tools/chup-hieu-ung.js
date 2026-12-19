#!/usr/bin/env node
'use strict';
/* ============================================================
   CHỤP HIỆU ỨNG THEO TỪNG CÂU ĐỂ TỰ SOI
   Chạy:  node tools/chup-hieu-ung.js                  → giang-sinh, chụp mọi câu
          node tools/chup-hieu-ung.js giang-sinh 3 7   → chỉ câu thứ 3 và thứ 7 (đếm từ 1)
   Mở khoá bằng mật mã của thiệp, kéo tới từng câu, chờ hiệu ứng hiện rồi chụp ở cỡ điện thoại 390x844.
   Ảnh ra kiem-tra/hu-<số>-<tên hiệu ứng>.png (không đưa vào git). In lỗi console nếu có.
   ============================================================ */
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('playwright-core'); } })();
const fs = require('fs');
const path = require('path');

const TEN = process.argv[2] || 'giang-sinh';
const CHON = process.argv.slice(3).map(Number);
const root = path.join(__dirname, '..');
const { MAT_MA } = require(path.join(__dirname, 'thiep', TEN + '.js'));
const out = path.join(root, 'kiem-tra');
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: process.env.PW_KENH || undefined });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.TL || 1) });
  const loi = [];
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver/.test(m.text())) loi.push(m.text()); });
  page.on('pageerror', (e) => loi.push(String(e)));
  await page.goto(require('url').pathToFileURL(path.join(root, TEN, 'index.html')).href);
  for (const k of MAT_MA) await page.keyboard.press(k);
  await page.waitForTimeout(1500);
  // vị trí kéo của từng câu, tính giống capBuoc trong thiệp: giữa khoảng của bước đó
  const ds = await page.evaluate(() => {
    const ih = innerHeight, y0 = scrollY, kq = [];
    document.querySelectorAll('.tung-cau').forEach((s) => {
      const b = s.querySelectorAll('.buoc'), top = s.getBoundingClientRect().top + y0;
      const dau = top - ih * 0.45, cuoi = top + s.offsetHeight - ih * 1.1;
      b.forEach((e, i) => kq.push({ y: Math.round(dau + (cuoi - dau) * (i + 0.5) / b.length), hu: e.getAttribute('data-hu') || 'lang' }));
    });
    document.querySelectorAll('section[data-hu]:not(.tung-cau)').forEach((s) => {
      if (!s.getAttribute('data-hu')) return;
      const r = s.getBoundingClientRect();
      kq.push({ y: Math.round(r.top + y0 + r.height / 2 - ih / 2), hu: s.getAttribute('data-hu') });
    });
    return kq;
  });
  // chặn tự cuộn: mỗi lần kéo tay là thiệp chờ 6 giây
  for (let i = 0; i < ds.length; i++) {
    if (CHON.length && !CHON.includes(i + 1)) continue;
    await page.mouse.wheel(0, 0);
    await page.evaluate((y) => window.scrollTo(0, y), ds[i].y);
    await page.waitForTimeout(3200);
    const ten = `hu-${String(i + 1).padStart(2, '0')}-${ds[i].hu}.png`;
    await page.screenshot({ path: path.join(out, ten) });
    console.log(ten);
  }
  console.log(loi.length ? 'LỖI: ' + loi.join(' | ') : 'không có lỗi console');
  await browser.close();
})();
