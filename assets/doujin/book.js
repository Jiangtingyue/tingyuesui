/* 同人小说节选：把文字排进固定行距的书页，横向滑动翻页。
 * 文字在 excerpts.js（window.__DOUJIN__），样式在 book.css。
 * 排法：先在一栏看不见的版心里量出每一段占几行，再按「每页 n 行」切页；
 * 一段跨页时，下一页接着显示它剩下的行。窗口变宽变窄、字体加载完，都会重排一次。
 */
(function () {
  'use strict';
  var D = window.__DOUJIN__, book = document.getElementById('dj-book');
  if (!D || !book || book.__dj) return;
  book.__dj = true;
  var stage = book.querySelector('.dj-stage'), track = book.querySelector('.dj-track'), ctl = book.querySelector('.dj-ctl');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var NUM = '一二三四五六七八九十'.split('').concat(['十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十']);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---- 1. 全部内容先做成一串「块」 ---- */
  var flow = [], tocBtns = [];
  function push(node, o) {
    o = o || {};
    flow.push({ node: node, gap: !node, brk: !!o.brk, keep: !!o.keep, sec: o.sec == null ? -1 : o.sec, lines: 1 });
  }
  function para(cls, text, o) { push(el('p', 'dj-b ' + cls, text), o); }
  function prose(part) {
    para('ch', part.head, { brk: true, keep: true });
    part.paras.forEach(function (t) { push(null); para('cn', t); });
  }

  prose(D.fore);

  para('th', '目次', { brk: true, keep: true });
  push(null);
  D.items.forEach(function (it, i) {
    var b = el('button', 'dj-b t');
    b.type = 'button';
    b.appendChild(el('span', 't-no', NUM[i]));
    b.appendChild(el('span', 't-hd', it.head));
    b.appendChild(el('span', 't-dot'));
    b.appendChild(el('span', 't-pg', ''));
    tocBtns.push(b);
    push(b, { keep: true });
  });

  D.items.forEach(function (it, i) {
    var o = el('div', 'dj-b o');
    o.appendChild(el('div', 'o-ep', it.ep + '　' + it.date));
    o.appendChild(el('div', 'o-hd' + (/^[「『]/.test(it.head) ? ' q' : ''), it.head));
    o.appendChild(el('div', 'o-nt', it.note));
    push(o, { brk: true, keep: true, sec: i });
    it.blocks.forEach(function (b) {
      if (b[0] === 'g') push(null, { sec: i }); else para(b[0], b[1], { sec: i });
    });
  });

  prose(D.after);

  /* ---- 2. 量尺寸 ---- */
  var G = null;
  function geometry() {
    var W = stage.clientWidth, H = stage.clientHeight;
    var spread = W / H > 1;
    var pw = Math.floor(W / (spread ? 2 : 1));
    var fs = pw >= 470 ? 17 : pw >= 400 ? 16 : 15;
    var lh = fs === 17 ? 26 : fs === 16 ? 25 : 23;
    var cols = Math.floor(pw * (pw < 400 ? 0.88 : 0.86) / fs), tw = cols * fs;
    var pt = Math.round(pw * 0.11), pb = Math.round(pw * 0.12);
    var g = { W: W, H: H, spread: spread, pw: pw, fs: fs, lh: lh, tw: tw, px: (pw - tw) / 2, pt: pt, pb: pb, n: Math.max(6, Math.floor((H - pt - pb) / lh)) };
    var s = book.style;
    s.setProperty('--dj-pw', g.pw + 'px'); s.setProperty('--dj-fs', g.fs + 'px'); s.setProperty('--dj-lh', g.lh + 'px');
    s.setProperty('--dj-tw', g.tw + 'px'); s.setProperty('--dj-px', g.px + 'px'); s.setProperty('--dj-pt', g.pt + 'px');
    s.setProperty('--dj-pb', g.pb + 'px'); s.setProperty('--dj-n', String(g.n));
    return g;
  }
  function measure() {
    var m = el('div', 'dj-measure');
    m.style.width = G.tw + 'px';
    flow.forEach(function (b) { if (b.node) m.appendChild(b.node); });
    book.appendChild(m);
    flow.forEach(function (b) {
      if (b.gap) { b.lines = 1; return; }
      // offsetHeight 不受外层动画变形的影响。每段开头那一块的下面至少留大半行空，再接正文
      b.lines = Math.max(1, Math.ceil(b.node.offsetHeight / G.lh + (b.node.classList.contains('o') ? 0.7 : -0.04)));
    });
    book.removeChild(m);
  }

  /* ---- 3. 切页 ---- */
  function paginate() {
    var pages = [], cur = null, line = 0, n = G.n;
    function fresh(sec) { cur = { items: [], sec: sec, first: -1 }; pages.push(cur); line = 0; }
    fresh(-1);
    flow.forEach(function (b, bi) {
      if (b.brk && cur.items.length) fresh(b.sec);
      if (b.gap) {                       // 空行：页首不要，页尾放不下就算了
        if (line > 0 && line < n) line += 1;
        return;
      }
      if (line >= n || (b.keep && line > 0 && line + b.lines > n)) fresh(b.sec);
      if (!cur.items.length) { cur.sec = b.sec; cur.first = bi; }
      b.page = pages.length - 1;
      var rest = b.lines, shown = 0;
      while (rest > 0) {
        if (line >= n) { fresh(b.sec); cur.first = bi; }
        cur.items.push({ b: b, top: line - shown });
        var take = Math.min(rest, n - line);
        rest -= take; shown += take; line += take;
      }
    });
    return pages;
  }

  /* ---- 4. 画出来 ---- */
  var sheets = 0, total = 0, pageFirst = [];
  function paper(no) { return el('article', 'dj-page ' + (no % 2 ? 'dj-l' : 'dj-r')); }
  function titlePage() {
    var p = paper(1), t = el('div', 'tt');
    p.className += ' dj-title';
    var h = el('h4', 'tt-h');
    h.appendChild(document.createTextNode(D.title.slice(0, 4)));
    h.appendChild(el('br'));
    h.appendChild(document.createTextNode(D.title.slice(4)));
    t.appendChild(h);
    t.appendChild(el('p', 'tt-s', D.sub));
    var by = el('p', 'tt-by', 'by：');
    by.appendChild(el('b', '', D.by));
    t.appendChild(by);
    p.appendChild(t);
    var hint = el('p', 'tt-hint');
    hint.appendChild(el('span', 'ht', '向左滑动翻页'));
    hint.appendChild(el('span', 'hf', '点书页两侧翻页'));
    p.appendChild(hint);
    return p;
  }
  function flowPage(pg, no) {
    var p = paper(no), area = el('div', 'dj-area');
    pg.items.forEach(function (it) {
      var c = it.b.node.cloneNode(true);
      c.style.top = (it.top * G.lh) + 'px';
      if (it.b.keep) c.style.height = (it.b.lines * G.lh) + 'px';
      area.appendChild(c);
    });
    p.appendChild(area);
    var head = no % 2 ? D.title : (pg.sec >= 0 ? D.items[pg.sec].ep : '');
    if (head) p.appendChild(el('div', 'dj-rh', head));
    p.appendChild(el('div', 'dj-no', String(no)));
    return p;
  }
  function render(pages) {
    var all = [titlePage()];
    // 目次里的页码：每段开头所在的那一页（扉页是第 1 页）
    D.items.forEach(function (it, i) {
      var pi = 0;
      for (var k = 0; k < flow.length; k++) if (flow[k].sec === i && flow[k].brk) { pi = flow[k].page; break; }
      tocBtns[i].lastChild.textContent = String(pi + 2);
      tocBtns[i].setAttribute('data-go', String(pi + 2));
    });
    pages.forEach(function (pg, i) { all.push(flowPage(pg, i + 2)); });
    pageFirst = [0].concat(pages.map(function (pg) { return pg.first; }));
    total = all.length;
    // 纸背透字：一张纸的正反两面互相透（第 2、3 页是同一张纸，第 4、5 页是同一张……）
    var areas = all.map(function (p) { return p.querySelector('.dj-area'); });   // 先取好每页的版心，免得取到刚放进去的透字层
    all.forEach(function (p, i) {
      var no = i + 1, src = no === 1 ? null : (no % 2 === 0 ? areas[i + 1] : areas[i - 1]);
      if (!src) return;
      var g = el('div', 'dj-ghost'), c = src.cloneNode(true);
      g.setAttribute('aria-hidden', 'true');
      g.inert = true;
      [].forEach.call(c.querySelectorAll('button'), function (b) { b.tabIndex = -1; b.removeAttribute('data-go'); });
      g.appendChild(c);
      p.insertBefore(g, p.firstChild);
    });
    var per = G.spread ? 2 : 1, frag = document.createDocumentFragment();
    sheets = 0;
    for (var i = 0; i < all.length; i += per) {
      var s = el('div', 'dj-sheet');
      s.appendChild(all[i]);
      if (per === 2) s.appendChild(all[i + 1] || paper(i + 2));
      frag.appendChild(s);
      sheets++;
    }
    track.textContent = '';
    track.appendChild(frag);
  }

  /* ---- 5. 翻页 ---- */
  function index() { return Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); }
  function sheetOf(pageNo) { return Math.floor((pageNo - 1) / (G.spread ? 2 : 1)); }
  function go(i, instant) {
    i = Math.max(0, Math.min(sheets - 1, i));
    // 只有翻一张的时候滑过去；隔着好几张（比如从目次跳过去）就直接到，不让中间的页一路闪过
    var far = Math.abs(i - index()) > 1;
    track.scrollTo({ left: i * track.clientWidth, behavior: (instant || reduce || far) ? 'auto' : 'smooth' });
  }
  var pos = el('span', 'dj-pos'), bToc = el('button', 'dj-toc', '目次'), bPrev = el('button', 'dj-prev', '上一页'), bNext = el('button', 'dj-next', '下一页');
  [bToc, bPrev, bNext].forEach(function (b) { b.type = 'button'; });
  ctl.appendChild(bToc); ctl.appendChild(pos); ctl.appendChild(bPrev); ctl.appendChild(bNext);
  var anchor = -2, pending = false;   // anchor：眼前这一页的第一段在 flow 里的序号（-2 是扉页）；pending：正等着重排，先别更新
  function update() {
    var i = index(), a = G.spread ? i * 2 + 1 : i + 1, b = Math.min(total, a + 1);
    pos.textContent = (G.spread && b > a ? a + '–' + b : a) + ' / ' + total;
    bPrev.disabled = i <= 0;
    bNext.disabled = i >= sheets - 1;
    if (!pending) anchor = a === 1 ? -2 : (pageFirst[a - 1] == null ? anchor : pageFirst[a - 1]);
  }
  var ticking = false;
  track.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  bPrev.addEventListener('click', function () { go(index() - 1); });
  bNext.addEventListener('click', function () { go(index() + 1); });
  bToc.addEventListener('click', function () {
    for (var k = 0; k < flow.length; k++) if (flow[k].node && flow[k].node.classList.contains('th')) { go(sheetOf(flow[k].page + 2)); return; }
  });
  track.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { e.preventDefault(); go(sheetOf(+t.getAttribute('data-go'))); return; }
    if (!fine || String(window.getSelection && window.getSelection())) return;   // 触屏靠滑；选中文字时不翻页
    var r = track.getBoundingClientRect();
    go(index() + (e.clientX - r.left > r.width / 2 ? 1 : -1));
  });
  book.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    // 整个网页也用方向键翻章节：书还能翻的时候这一下归书，翻到头了再还给网页
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, i = index();
    if (!d || i + d < 0 || i + d > sheets - 1) return;
    e.preventDefault(); e.stopPropagation();
    go(i + d);
  });
  book.addEventListener('pointerdown', function () { try { book.focus({ preventScroll: true }); } catch (err) {} });
  // 横向的滚轮和触控板手势留给书页自己，竖向的照常滚动整页
  track.setAttribute('data-lenis-prevent-horizontal', '');

  /* ---- 6. 排版，以及重排时留在原来读到的地方 ---- */
  function layout() {
    G = geometry();
    if (!G.W || !G.H) return;
    measure();
    render(paginate());
    var to = 0;
    if (anchor >= 0) for (var i = pageFirst.length - 1; i >= 1; i--) if (pageFirst[i] >= 0 && pageFirst[i] <= anchor) { to = sheetOf(i + 1); break; }
    go(to, true);
    pending = false;
    update();
    book.classList.add('is-ready');
  }
  layout();
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('500 17px "SMB1"', 'あ'), document.fonts.load('800 24px "SMB1 Head"', 'お')]).then(layout, function () {});
  }
  var lastW = stage.clientWidth, timer = 0;
  function onResize() {
    if (Math.abs(stage.clientWidth - lastW) < 1) return;
    lastW = stage.clientWidth;
    pending = true;
    clearTimeout(timer);
    timer = setTimeout(layout, 160);
  }
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(stage); else window.addEventListener('resize', onResize);
})();
