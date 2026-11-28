/* アート・レイズ ご相談チャット（2026-11-28）
 * ホームページの </body> の前に <script src="assets/hp-chat.js?v=1" defer></script> を1行足すと右下に出る。
 * 返事は Apps Script「HPチャットの中継」が Claude に聞いて返す。知識の正本は AR-2026\案件外\ホームページAIチャット\知識_HPチャット.md。
 */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbyoq3LTfJNFrzrSLuETL5oe6QlaW-4bx0-5xkyCIajtPc3Hf5j5AclIZR85cDNFpQII/exec';
  var LINE_URL = 'https://line.me/R/ti/p/@369omvou';
  var TEL = '0977-21-0603';

  var css = '' +
    '.arc-fab{position:fixed;right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9998;' +
    'background:#262420;color:#ECE8E1;border:1px solid #C9A56A;border-radius:999px;padding:12px 18px 12px 14px;font:600 15px "Zen Kaku Gothic New",sans-serif;' +
    'display:flex;align-items:center;gap:8px;box-shadow:0 8px 24px rgba(0,0,0,.28);cursor:pointer}' +
    '.arc-fab i{width:22px;height:22px;border-radius:50%;background:#C9A56A;display:inline-block;position:relative}' +
    '.arc-fab i:after{content:"";position:absolute;left:6px;top:7px;width:10px;height:7px;border:2px solid #262420;border-radius:3px}' +
    '.arc-box{position:fixed;right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9999;' +
    'width:min(380px,calc(100vw - 32px));height:min(600px,calc(100dvh - 32px));background:#F5F0E7;color:#23211E;border:1px solid #D2C8B6;' +
    'box-shadow:0 16px 48px rgba(0,0,0,.3);display:flex;flex-direction:column;font:15px/1.7 "Zen Kaku Gothic New",sans-serif}' +
    '.arc-box[hidden],.arc-fab[hidden]{display:none!important}' +
    '.arc-hd{background:#262420;color:#ECE8E1;display:flex;align-items:center;gap:10px;padding:12px 14px}' +
    '.arc-hd b{font-family:"Shippori Mincho",serif;font-weight:600;font-size:16px;display:block}' +
    '.arc-hd span{font-size:12px;color:#BDB7AD}' +
    '.arc-hd div{flex:1;min-width:0}' +
    '.arc-x{background:none;border:0;color:#BDB7AD;font-size:22px;line-height:1;cursor:pointer;padding:4px 6px}' +
    '.arc-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}' +
    '.arc-m{max-width:86%;padding:9px 12px;white-space:pre-wrap;word-break:break-word;font-size:14px}' +
    '.arc-bot{background:#fff;border:1px solid #ECE4D6;align-self:flex-start}' +
    '.arc-me{background:#262420;color:#ECE8E1;align-self:flex-end}' +
    '.arc-sys{align-self:center;font-size:12px;color:#5A554D}' +
    '.arc-chips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.arc-chips button{border:1px solid #D2C8B6;background:#fff;color:#23211E;border-radius:999px;padding:5px 11px;font:13px "Zen Kaku Gothic New",sans-serif;cursor:pointer}' +
    '.arc-line{align-self:flex-start;background:#06C755;color:#fff!important;text-decoration:none;border-radius:999px;padding:8px 14px;font-weight:700;font-size:13px}' +
    '.arc-card{border:1px solid #8C6526;background:#fff;padding:10px 12px;font-size:13px}' +
    '.arc-card dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:6px 0 10px}' +
    '.arc-card dt{color:#5A554D}.arc-card dd{margin:0;min-width:0;word-break:break-word}' +
    '.arc-row{display:flex;gap:8px}' +
    '.arc-row button{flex:1;padding:9px;font:700 13px "Zen Kaku Gothic New",sans-serif;cursor:pointer;border:1px solid #D2C8B6;background:#fff;color:#23211E}' +
    '.arc-row .arc-go{background:#F96D0F;border-color:#F96D0F;color:#262420}' +
    '.arc-ok{color:#2f6b45;font-weight:700}' +
    '.arc-in{display:flex;gap:8px;padding:10px;border-top:1px solid #D2C8B6;background:#fff}' +
    '.arc-in textarea{flex:1;min-width:0;resize:none;border:1px solid #D2C8B6;padding:8px 10px;font:16px "Zen Kaku Gothic New",sans-serif;height:44px;background:#F5F0E7;color:#23211E}' +
    '.arc-in button{border:0;background:#F96D0F;color:#262420;font:700 14px "Zen Kaku Gothic New",sans-serif;padding:0 16px;cursor:pointer}' +
    '.arc-in button:disabled{opacity:.5}' +
    '.arc-ft{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;font-size:12px;color:#5A554D;padding:6px 10px 8px;background:#fff}' +
    '.arc-ft a{color:#23211E}' +
    '.arc-box :focus-visible,.arc-fab:focus-visible{outline:2px solid #F96D0F;outline-offset:2px}';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function sid() {
    var s = '';
    try { s = localStorage.getItem('arc_sid') || ''; } catch (x) { }
    if (!s) {
      s = Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem('arc_sid', s); } catch (x) { }
    }
    return s;
  }

  var turns = [], busy = false, log, q, sendBtn, box, fab, greeted = false;

  function scroll() { log.scrollTop = log.scrollHeight; }
  function add(cls, text) { var d = el('div', 'arc-m ' + cls, text); log.appendChild(d); scroll(); return d; }

  function lineBtn() {
    var a = el('a', 'arc-line', 'LINEで相談する（写真も送れます）');
    a.href = LINE_URL; a.target = '_blank'; a.rel = 'noopener';
    log.appendChild(a); scroll();
  }

  function parse(text) {
    var line = /<<LINE>>/.test(text);
    var data = null;
    var m = text.match(/<<受付>>\s*(\{[\s\S]*?\})/);
    if (m) { try { data = JSON.parse(m[1]); } catch (x) { } }
    var shown = text.replace(/<<受付>>\s*\{[\s\S]*?\}/g, '').replace(/<<[^>]*>>/g, '').trim();
    return { shown: shown, line: line, data: data };
  }

  function post(obj) {
    return fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(obj) }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    });
  }

  function card(d) {
    var c = el('div', 'arc-card');
    c.appendChild(el('b', null, 'ご相談の受付内容'));
    var dl = el('dl');
    [['お名前', d.name], ['ご連絡先', d.contact], ['場所', d.place], ['ご相談', d.naiyou], ['ご希望の時期', d.jiki]].forEach(function (p) {
      dl.appendChild(el('dt', null, p[0])); dl.appendChild(el('dd', null, p[1] || '—'));
    });
    c.appendChild(dl);
    var row = el('div', 'arc-row');
    var go = el('button', 'arc-go', 'この内容で送る'); go.type = 'button';
    var fix = el('button', null, '直す'); fix.type = 'button';
    fix.onclick = function () { c.remove(); q.placeholder = '直したいところを書いてください'; q.focus(); };
    go.onclick = function () {
      go.disabled = fix.disabled = true; go.textContent = '送っています…';
      post({ action: 'uketsuke', sid: sid(), data: d, turns: turns }).then(function (j) {
        row.remove();
        if (j && j.ok) {
          c.appendChild(el('div', 'arc-ok', '受け付けました。'));
          add('arc-bot', 'ありがとうございます。担当者より1〜2営業日以内にご連絡いたします。お急ぎの場合はお電話（' + TEL + '）でどうぞ。');
        } else {
          c.appendChild(el('div', 'arc-sys', '送れませんでした。お手数ですがお電話（' + TEL + '）か LINE でお知らせください。'));
          lineBtn();
        }
      }).catch(function () {
        go.disabled = fix.disabled = false; go.textContent = 'この内容で送る';
        add('arc-sys', '通信がうまくいきませんでした。もう一度押してください。');
      });
    };
    row.appendChild(go); row.appendChild(fix); c.appendChild(row);
    log.appendChild(c); scroll();
  }

  function ask(text) {
    if (busy) return;
    busy = true; sendBtn.disabled = true;
    add('arc-me', text);
    turns.push({ role: 'user', content: text });
    var b = add('arc-bot', '…');
    post({ action: 'chat', sid: sid(), turns: turns }).then(function (j) {
      var reply = (j && j.reply) || '';
      if (!reply) throw new Error('empty');
      var p = parse(reply);
      b.textContent = p.shown;
      turns.push({ role: 'assistant', content: reply });
      if (p.line) lineBtn();
      if (p.data && p.data.name && p.data.contact) card(p.data);
    }).catch(function () {
      turns.pop();
      b.className = 'arc-m arc-sys';
      b.textContent = 'うまくつながりませんでした。もう一度送るか、お電話（' + TEL + '）でご相談ください。';
    }).then(function () { busy = false; sendBtn.disabled = false; });
  }

  function greet() {
    if (greeted) return; greeted = true;
    add('arc-bot', 'こんにちは。アート・レイズのご相談窓口です（AIがお答えします）。\n店舗の内装、住まいのリフォーム、レントゲン室の工事、看板など、気になることを気軽にお聞きください。');
    var c = el('div', 'arc-chips');
    ['お店の内装を相談したい', 'リフォームの費用が知りたい', '対応エリアは？', '写真を見てもらえる？'].forEach(function (t) {
      var b = el('button', null, t); b.type = 'button';
      b.onclick = function () { c.remove(); ask(t); };
      c.appendChild(b);
    });
    log.appendChild(c);
  }

  function build() {
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    fab = el('button', 'arc-fab'); fab.type = 'button';
    fab.appendChild(el('i')); fab.appendChild(document.createTextNode('ご相談はこちら'));
    box = el('div', 'arc-box'); box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'ご相談チャット');
    var hd = el('div', 'arc-hd'); var t = el('div');
    t.appendChild(el('b', null, 'アート・レイズ ご相談窓口'));
    t.appendChild(el('span', null, 'AIがお答えします・担当者に引き継げます'));
    var x = el('button', 'arc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', '閉じる');
    hd.appendChild(t); hd.appendChild(x);
    log = el('div', 'arc-log'); log.setAttribute('aria-live', 'polite');
    var f = el('form', 'arc-in');
    q = el('textarea'); q.placeholder = 'ご相談内容を入力'; q.setAttribute('aria-label', 'ご相談内容'); q.maxLength = 600;
    sendBtn = el('button', null, '送信'); sendBtn.type = 'submit';
    f.appendChild(q); f.appendChild(sendBtn);
    var ft = el('div', 'arc-ft');
    var la = el('a', null, 'LINEで相談'); la.href = LINE_URL; la.target = '_blank'; la.rel = 'noopener';
    var ta = el('a', null, '電話 ' + TEL); ta.href = 'tel:' + TEL.replace(/-/g, '');
    ft.appendChild(la); ft.appendChild(ta); ft.appendChild(el('span', null, 'AIの回答は目安です'));
    box.appendChild(hd); box.appendChild(log); box.appendChild(f); box.appendChild(ft);
    document.body.appendChild(fab); document.body.appendChild(box);

    fab.onclick = function () { box.hidden = false; fab.hidden = true; greet(); q.focus(); };
    x.onclick = function () { box.hidden = true; fab.hidden = false; fab.focus(); };
    f.addEventListener('submit', function (e) { e.preventDefault(); var v = q.value.trim(); if (!v) return; q.value = ''; ask(v); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit')); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
