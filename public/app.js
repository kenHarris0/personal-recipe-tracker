(() => {
  'use strict';

  /* ================= config ================= */
  const PW = 460, PH = 600;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FLIP_MS = REDUCED ? 250 : 900;
  const root = document.documentElement.style;
  root.setProperty('--pw', PW + 'px');
  root.setProperty('--ph', PH + 'px');
  root.setProperty('--flip', FLIP_MS + 'ms');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ================= illustrations =================
     Small flat drawings with a soft plum outline, served as SVG data URLs so they
     work anywhere an <img> does — and keep their little animations (steam!). */
  const O = '#3b2d4f';
  const LINE = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const steam = (color, dy = 0) => `<style>.s{opacity:0;animation:s 2.6s ease-in-out infinite}.s2{animation-delay:-.9s}.s3{animation-delay:-1.7s}@keyframes s{0%{opacity:0;transform:translateY(5px)}45%{opacity:.95}100%{opacity:0;transform:translateY(-7px)}}</style>
    <g transform="translate(0 ${dy})" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"><path class="s" d="M23 19c-3-3 3-6 0-10"/><path class="s s2" d="M32 17c-3-3 3-6 0-10"/><path class="s s3" d="M41 19c-3-3 3-6 0-10"/></g>`;

  const ICONS = {
    pot: `${steam('#b9aee6')}
      <g ${LINE}>
        <rect x="4" y="32" width="9" height="6" rx="3" fill="#6f63c9"/><rect x="51" y="32" width="9" height="6" rx="3" fill="#6f63c9"/>
        <path d="M12 28h40v16a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10z" fill="#8f84e0"/>
        <rect x="9" y="23" width="46" height="8" rx="4" fill="#6f63c9"/>
      </g>
      <path d="M18 36v6a6 6 0 0 0 4 5.5" stroke="#c9c2f5" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    bread: `<g ${LINE}>
        <path d="M8 32c0-11 10-17 24-17s24 6 24 17c0 3-2 5-4 5v12a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5V37c-2 0-4-2-4-5z" fill="#eaa35a"/>
        <path d="M22 24l4 7M31 22l4 8M40 24l4 7" fill="none" stroke="#b5672b"/>
      </g>
      <path d="M14 30c1-6 8-10 16-10" stroke="#f8d49c" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cake: `<g ${LINE}>
        <path d="M32 13c1-4 4-6 7-6" fill="none" stroke="#6f9f4f"/>
        <path d="M12 30h40v19a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z" fill="#f6d39a"/>
        <path d="M14 41h36" fill="none" stroke="#e2474b" stroke-width="4"/>
        <path d="M10 31c0-6 4-9 9-9h26c5 0 9 3 9 9 0 3-2 4-3 4s-3-2-4-2-2 4-5 4-3-3-5-3-2 4-5 4-3-3-5-3-2 4-5 4-3-3-5-3-2 2-4 2-3-1-3-4z" fill="#fff6f2"/>
        <circle cx="32" cy="17" r="5" fill="#e2474b"/>
      </g>
      <circle cx="30" cy="15.5" r="1.5" fill="#fff" opacity=".85"/>`,
    fish: `<g ${LINE}>
        <path d="M44 32l12-10v20z" fill="#4f98bd"/>
        <path d="M6 32c6-11 18-16 30-14 6 1 10 6 12 14-2 8-6 13-12 14-12 2-24-3-30-14z" fill="#6fb7d6"/>
        <path d="M24 21c3 3 4 7 3 10" fill="none"/>
      </g>
      <path d="M12 36c8 6 20 7 30 3" stroke="#d3eef6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="15" cy="29" r="2.6" fill="${O}"/><circle cx="14.2" cy="28.2" r=".9" fill="#fff"/>
      <circle cx="34" cy="27" r="2" fill="#4f98bd"/><circle cx="39" cy="31" r="2" fill="#4f98bd"/>`,
    salad: `<g ${LINE}>
        <circle cx="22" cy="30" r="9" fill="#8fcd66"/>
        <circle cx="42" cy="29" r="9" fill="#6aa94a"/>
        <circle cx="32" cy="24" r="10" fill="#7fbf5a"/>
        <circle cx="27" cy="33" r="4.5" fill="#e2474b"/>
        <circle cx="38" cy="34" r="4" fill="#f5b83d"/>
        <path d="M7 34h50c0 12-11 20-25 20S7 46 7 34z" fill="#fff6ea"/>
      </g>
      <path d="M12 40c3 6 10 10 20 10" stroke="#8f84e0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    meat: `<g transform="rotate(-35 32 32)" ${LINE}>
        <path d="M29 38h6v12h-6z" fill="#fff4e6"/>
        <circle cx="28" cy="53" r="4.5" fill="#fff4e6"/><circle cx="36" cy="53" r="4.5" fill="#fff4e6"/>
        <ellipse cx="32" cy="24" rx="15" ry="17" fill="#d0703f"/>
      </g>
      <path d="M30.5 49v4M33.5 49v4" transform="rotate(-35 32 32)" stroke="#fff4e6" stroke-width="3"/>
      <path d="M23 16c3-4 8-6 13-5" transform="rotate(-35 32 32)" stroke="#f0a070" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    potion: `<path d="M26 12h12v12l13 19a8 8 0 0 1-7 12H20a8 8 0 0 1-7-12l13-19z" fill="#eef1fb"/>
      <path d="M15.5 40h33l3 4.5a8 8 0 0 1-7 10.5H20a8 8 0 0 1-7-10.5z" fill="#a487ee"/>
      <path d="M26 12h12v12l13 19a8 8 0 0 1-7 12H20a8 8 0 0 1-7-12l13-19z" fill="none" ${LINE}/>
      <rect x="24" y="6" width="16" height="8" rx="3" fill="#c98f5a" ${LINE}/>
      <circle cx="26" cy="47" r="2.5" fill="#fff" opacity=".85"/><circle cx="34" cy="44" r="1.6" fill="#fff" opacity=".85"/>
      <path d="M30 18v7" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    egg: `<g ${LINE}>
        <path d="M12 33c-5-9 2-19 13-18 5-7 19-6 22 3 9 2 11 14 4 19 1 9-10 14-18 10-8 5-19 1-19-7-5-1-5-5-2-7z" fill="#fffdf6"/>
        <circle cx="32" cy="32" r="9" fill="#f7b733"/>
      </g>
      <circle cx="29" cy="29" r="3" fill="#ffe28a"/>`,
    mushroom: `<g ${LINE}>
        <path d="M24 34h16l2 15a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill="#f6e7cf"/>
        <path d="M7 35c0-14 11-23 25-23s25 9 25 23c0 2-2 3-4 3H11c-2 0-4-1-4-3z" fill="#e2474b"/>
      </g>
      <g fill="#fff4ea"><circle cx="22" cy="24" r="4"/><circle cx="36" cy="19" r="3"/><circle cx="44" cy="29" r="3.5"/><circle cx="30" cy="31" r="2.5"/></g>`,
    pie: `${steam('#e7b9a2', 1)}
      <g ${LINE}>
        <path d="M7 36h50l-4 13a5 5 0 0 1-5 4H16a5 5 0 0 1-5-4z" fill="#a59fe0"/>
        <path d="M7 37c0-10 11-16 25-16s25 6 25 16z" fill="#efb468"/>
        <path d="M20 26l-4 10M32 22v14M44 26l4 10" fill="none" stroke="#c47a35"/>
      </g>`,
  };
  const ICON_NAMES = Object.keys(ICONS);

  const HEART_PATH = 'M32 56C13 43 6 33 6 23 6 15 12 9 19 9c6 0 10 3 13 8 3-5 7-8 13-8 7 0 13 6 13 14 0 10-7 20-26 33z';
  const HEART_FULL = `<path d="${HEART_PATH}" fill="#e2474b" ${LINE}/><ellipse cx="18" cy="20" rx="5" ry="3.5" fill="#fff" opacity=".75" transform="rotate(-30 18 20)"/>`;
  const HEART_EMPTY = `<path d="${HEART_PATH}" fill="#f3e4d0" stroke="#cdb79c" stroke-width="3" stroke-linejoin="round"/>`;
  const CAT = `<g ${LINE}>
      <path d="M12 30L10 8l16 10z" fill="#f4a956"/><path d="M52 30l2-22-16 10z" fill="#f4a956"/>
      <ellipse cx="32" cy="38" rx="23" ry="19" fill="#f4a956"/>
    </g>
    <path d="M14 24l-1-11 8 6zM50 24l1-11-8 6z" fill="#f7a1b5"/>
    <path d="M27 22l1 6M32 21v7M37 22l-1 6" stroke="#d98536" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M19 38q4-4 8 0M37 38q4-4 8 0" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="18" cy="45" rx="4" ry="2.5" fill="#f7a1b5" opacity=".85"/><ellipse cx="46" cy="45" rx="4" ry="2.5" fill="#f7a1b5" opacity=".85"/>
    <path d="M30 42h4l-2 2.5z" fill="#e86a8a" stroke="#e86a8a" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M32 44.5q-2 3-5 2M32 44.5q2 3 5 2" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M6 42l8 1M6 47l8-1M58 42l-8 1M58 47l-8-1" stroke="${O}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`;

  // Same painted finish as the table props: stippled shade bottom-right, soft light top-left, slight wobble.
  const TEXTURE = `<defs><filter id="t" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="1" seed="4" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -7.4" result="spk"/>
    <feOffset in="SourceAlpha" dx="-3" dy="-4" result="o"/><feGaussianBlur in="o" stdDeviation="2.5" result="ob"/>
    <feComposite in="SourceAlpha" in2="ob" operator="out" result="rim"/>
    <feComposite in="spk" in2="rim" operator="in" result="rd"/>
    <feFlood flood-color="#3b1236" flood-opacity=".45"/><feComposite in2="rd" operator="in" result="shade"/>
    <feOffset in="SourceAlpha" dx="3" dy="4" result="o2"/><feGaussianBlur in="o2" stdDeviation="2.5" result="o2b"/>
    <feComposite in="SourceAlpha" in2="o2b" operator="out" result="h"/>
    <feFlood flood-color="#fff4ea" flood-opacity=".38"/><feComposite in2="h" operator="in" result="hl"/>
    <feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="hl"/><feMergeNode in="shade"/></feMerge>
    <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="2" result="w"/>
    <feDisplacementMap in="m" in2="w" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
  </filter></defs>`;

  const artCache = new Map();
  function svgArt(key, body) {
    if (!artCache.has(key)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${TEXTURE}<g filter="url(#t)">${body}</g></svg>`;
      artCache.set(key, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    }
    return artCache.get(key);
  }
  const icon = (name) => { const n = ICONS[name] ? name : 'pot'; return svgArt('i:' + n, ICONS[n]); };
  const heart = (full) => svgArt(full ? 'h1' : 'h0', full ? HEART_FULL : HEART_EMPTY);
  const catSrc = () => svgArt('cat', CAT);

  /* ================= sound (synthesized, no files) ================= */
  const Sound = (() => {
    let ctx = null;
    let muted = localStorage.getItem('hb-muted') === '1';
    const ac = () => {
      if (muted) return null;
      if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };
    function noise(dur, shape) {
      const a = ac(); if (!a) return null;
      const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length);
      const src = a.createBufferSource(); src.buffer = buf;
      return { a, src };
    }
    function flip() {
      const n = noise(0.38, (t) => Math.pow(1 - t, 1.6) * (0.55 + 0.45 * Math.sin(t * 30))); if (!n) return;
      const { a, src } = n, now = a.currentTime;
      const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7;
      f.frequency.setValueAtTime(2400, now); f.frequency.exponentialRampToValueAtTime(600, now + 0.38);
      const g = a.createGain(); g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.28, now + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      src.connect(f).connect(g).connect(a.destination); src.start();
    }
    function tear() {
      const n = noise(0.5, (t) => (Math.random() > 0.6 ? 1 : 0.3) * (1 - t)); if (!n) return;
      const { a, src } = n;
      const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500;
      const g = a.createGain(); g.gain.value = 0.22;
      src.connect(f).connect(g).connect(a.destination); src.start();
    }
    function blip(freq = 660, dur = 0.06, vol = 0.06, type = 'triangle') {
      const a = ac(); if (!a) return;
      const o = a.createOscillator(), g = a.createGain(), now = a.currentTime;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g).connect(a.destination); o.start(now); o.stop(now + dur + 0.02);
    }
    const chime = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.14, 0.05), i * 90));
    return {
      flip, tear, blip, chime,
      get muted() { return muted; },
      toggle() { muted = !muted; localStorage.setItem('hb-muted', muted ? '1' : '0'); return muted; },
    };
  })();

  /* ================= state ================= */
  const emptyDraft = () => ({ title: '', icon: 'pot', time: '', servings: '', difficulty: 2, ingredients: '', steps: '', notes: '' });
  function loadDraft() {
    try { return { ...emptyDraft(), ...JSON.parse(localStorage.getItem('hb-draft') || '{}') }; } catch { return emptyDraft(); }
  }
  // side: in single-page (phone) mode, which half of the open spread is on screen ('L' or 'R')
  const state = { recipes: [], current: 0, side: 'R', editingId: null, draft: loadDraft(), busy: false, offline: false };
  let single = false;
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const saveDraft = () => { if (!state.editingId) localStorage.setItem('hb-draft', JSON.stringify(state.draft)); };

  const book = $('#book');
  const leavesEl = $('#leaves');
  let leaves = [];

  // Which "spread" (number of flipped leaves) shows each part of the book.
  const spread = {
    toc: () => 1,
    recipe: (i) => i + 2,
    form: () => state.recipes.length + 2,
    fin: () => state.recipes.length + 3,
  };
  const pageNum = (idx) => idx - 1;

  /* ================= page templates ================= */
  const hearts = (n) => `<div class="hearts" aria-label="Difficulty ${n} of 5">${
    [1, 2, 3, 4, 5].map((i) => `<img class="art" src="${heart(i <= n)}" alt="">`).join('')}</div>`;

  const PAGES = {
    cover: () => {
      const owner = localStorage.getItem('hb-owner') || '';
      return `<div class="cover-art" data-action="next" title="Open the book">
        <div class="cover-frame">
          <i class="brk tl"></i><i class="brk tr"></i><i class="brk bl"></i><i class="brk br"></i>
          <i class="glint" style="left:22%;top:24%"></i>
          <i class="glint" style="left:74%;top:33%;--dl:-1.3s;width:16px;height:16px"></i>
          <i class="glint" style="left:30%;top:63%;--dl:-2.4s;width:14px;height:14px"></i>
          <div class="cover-title">HEARTH<br>BOOK</div>
          <img class="art cover-icon" src="${icon('pot')}" alt="">
          <div class="cover-sub">recipes &amp; kitchen spells</div>
          <div class="cover-owner">${owner ? 'property of ' + esc(owner) : ''}</div>
          <div class="cover-hint blink">&#9654; ${TOUCH ? 'tap' : 'click'} to open</div>
        </div></div>`;
    },

    endpaper: () => `<div class="px-card">
        <div class="card-label">This book belongs to</div>
        <input class="ink-input" data-field="owner" maxlength="30" placeholder="write your name…"
          value="${esc(localStorage.getItem('hb-owner') || '')}">
        <div class="card-label" style="margin-top:20px">How to use</div>
        <ul class="howto">
          ${TOUCH
            ? '<li>swipe left / right to turn pages</li><li>or tap the curled page corners</li>'
            : '<li><kbd>&#9664;</kbd> <kbd>&#9654;</kbd> arrow keys turn pages</li><li>or click the curled page corners</li>'}
          <li>tick ingredients as you gather them</li>
          <li>pull the green tab to write a recipe</li>
        </ul></div>`,

    toc: (p, idx) => {
      const R = state.recipes;
      return `<div class="page-inner">
        <h2 class="pg-title">Contents</h2>
        <h3 class="section">Recipes</h3>
        <ol class="toc scroll">
          ${R.map((r, i) => `<li><button data-action="goto" data-spread="${spread.recipe(i)}">
              <img class="art" src="${icon(r.icon)}" alt=""><span class="toc-name">${esc(r.title)}</span>
              <span class="dots"></span><span class="toc-pg">${pageNum(3 + 2 * i)}</span></button></li>`).join('')}
          <li class="toc-new"><button data-action="goto" data-spread="${spread.form()}">
              <span class="toc-name">&#9998; write a new recipe…</span><span class="dots"></span>
              <span class="toc-pg">${pageNum(3 + 2 * R.length)}</span></button></li>
        </ol>
        ${R.length === 0 ? `<p class="empty-note muted">${state.offline
          ? 'The pantry is unreachable… start the server &amp; MongoDB, then refresh.'
          : 'No recipes yet… the pages are hungry.'}</p>` : ''}
        <div class="pg-num">${pageNum(idx)}</div></div>`;
    },

    recipeL: ({ r }, idx) => `<div class="page-inner">
        <div class="recipe-head">
          <div class="icon-frame"><img class="art" src="${icon(r.icon)}" alt=""></div>
          <div>
            <h2 class="pg-title">${esc(r.title)}</h2>
            <div class="meta">
              ${r.time ? `<span class="chip"><b>TIME</b>${esc(r.time)}</span>` : ''}
              ${r.servings ? `<span class="chip"><b>SERVES</b>${esc(r.servings)}</span>` : ''}
            </div>
            ${hearts(r.difficulty || 1)}
          </div>
        </div>
        <h3 class="section">Ingredients</h3>
        <ul class="ingredients scroll">
          ${r.ingredients.map((x) => `<li data-action="tick">${esc(x)}</li>`).join('')}
        </ul>
        <div class="pg-num">${pageNum(idx)}</div></div>`,

    recipeR: ({ r }, idx) => `<div class="page-inner">
        <h3 class="section">Method</h3>
        <ol class="steps scroll">${r.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        ${r.notes ? `<div class="sticky"><b>NOTE</b>${esc(r.notes)}</div>` : ''}
        <div class="page-actions">
          <button class="px-btn small ghost" data-action="edit" data-id="${r._id}">&#9998; Revise</button>
          <button class="px-btn small" data-action="delete" data-id="${r._id}">Tear out</button>
        </div>
        <div class="pg-num">${pageNum(idx)}</div></div>`,

    formL: (p, idx) => {
      const d = state.draft;
      return `<div class="page-inner">
        <h2 class="pg-title">${state.editingId ? 'Revise Recipe' : 'A Fresh Page'}</h2>
        <label class="fld"><span>Name</span>
          <input class="ink-input" data-field="title" maxlength="60" placeholder="Grandma's apple pie" value="${esc(d.title)}"></label>
        <div class="fld"><span>Icon</span>
          <div class="icon-picker">${ICON_NAMES.map((n) => `<button type="button" class="icon-opt${d.icon === n ? ' sel' : ''}"
            data-action="pick-icon" data-icon="${n}" title="${n}" aria-label="${n} icon"><img class="art" src="${icon(n)}" alt=""></button>`).join('')}</div></div>
        <div class="row">
          <label class="fld"><span>Time</span>
            <input class="ink-input" data-field="time" maxlength="20" placeholder="30 min" value="${esc(d.time)}"></label>
          <label class="fld"><span>Serves</span>
            <input class="ink-input" data-field="servings" type="number" min="1" max="99" placeholder="4" value="${esc(d.servings)}"></label>
        </div>
        <div class="fld"><span>Difficulty</span>
          <div class="diff-picker">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-action="set-diff" data-val="${i}"
            aria-label="Difficulty ${i}"><img class="art" src="${heart(i <= d.difficulty)}" alt=""></button>`).join('')}</div></div>
        <label class="fld grow"><span>Ingredients <em>(one per line)</em></span>
          <textarea class="ink-input" data-field="ingredients" placeholder="2 eggs&#10;1 cup flour">${esc(d.ingredients)}</textarea></label>
        <div class="pg-num">${pageNum(idx)}</div></div>`;
    },

    formR: (p, idx) => {
      const d = state.draft;
      return `<div class="page-inner">
        <label class="fld grow"><span>Method <em>(one step per line)</em></span>
          <textarea class="ink-input" data-field="steps" placeholder="Preheat the oven…&#10;Whisk the eggs…">${esc(d.steps)}</textarea></label>
        <label class="fld"><span>Notes <em>(optional)</em></span>
          <textarea class="ink-input" data-field="notes" rows="3" maxlength="300" placeholder="Secret tips, memories…">${esc(d.notes)}</textarea></label>
        <div class="form-actions">
          ${state.editingId
            ? '<button class="px-btn ghost" data-action="cancel-edit">Cancel</button>'
            : '<button class="px-btn ghost" data-action="clear">Clear</button>'}
          <button class="px-btn green" data-action="save">&#10002; Ink it in!</button>
        </div>
        <div class="pg-num">${pageNum(idx)}</div></div>`;
    },

    fin: (p, idx) => `<div class="page-inner"><div class="fin">
        <img class="art" src="${icon('pie')}" alt="">
        <div class="fin-title">~ fin ~</div>
        <p class="muted">${state.recipes.length} recipe${state.recipes.length === 1 ? '' : 's'} inked so far.<br>The best ones are yet to be written.</p>
        <button class="px-btn ghost" data-action="goto" data-spread="1">&#8634; back to contents</button>
      </div><div class="pg-num">${pageNum(idx)}</div></div>`,

    endpaperBack: () => `<div class="px-card endpaper-note">
        <img class="art" src="${catSrc()}" alt="" style="width:72px;height:72px"><br>
        Biscuit approves of this book.<br><span class="muted">Now go cook something.</span></div>`,

    backcover: () => `<div class="cover-art" data-action="prev" title="Open the book">
        <div class="cover-frame">
          <i class="brk tl"></i><i class="brk tr"></i><i class="brk bl"></i><i class="brk br"></i>
          <img class="art cover-icon" src="${icon('pot')}" alt="">
          <div class="cover-owner">HEARTHBOOK</div>
          <div class="cover-hint blink">&#9664; ${TOUCH ? 'tap' : 'click'} to reopen</div>
        </div></div>`,
  };

  // Paper pages get a curled corner you can click to turn.
  const CURL = new Set(['endpaper', 'toc', 'recipeL', 'recipeR', 'formL', 'formR', 'fin', 'endpaperBack']);

  function buildPages() {
    const P = [{ kind: 'cover' }, { kind: 'endpaper' }, { kind: 'toc' }];
    state.recipes.forEach((r, i) => P.push({ kind: 'recipeL', r, i }, { kind: 'recipeR', r, i }));
    P.push({ kind: 'formL' }, { kind: 'formR' }, { kind: 'fin' }, { kind: 'endpaperBack' }, { kind: 'backcover' });
    return P; // always an even count: front/back of each leaf
  }

  function renderFace(p, idx, side) {
    const el = document.createElement('div');
    el.className = `face ${side} pg-${p.kind}`;
    const dir = side === 'front' ? 'next' : 'prev';
    el.innerHTML = PAGES[p.kind](p, idx) +
      (CURL.has(p.kind) ? `<div class="corner ${dir}" data-action="${dir}" title="${dir === 'next' ? 'Next page' : 'Previous page'}"></div>` : '');
    return el;
  }

  /* ================= book mechanics ================= */
  let zTop = 1000;
  const baseZ = (k) => (leaves[k].classList.contains('flipped') ? k + 1 : leaves.length - k + 1);

  // Which half of a spread to land on in single-page mode: the contents page sits on the
  // right of its spread, everything else (recipes, the form, the end) starts on the left.
  const sideFor = (c) => (c <= 1 ? 'R' : 'L');

  function rebuild(at, side = at === state.current ? state.side : sideFor(at)) {
    state.side = side;
    const pages = buildPages();
    book.classList.add('no-anim');
    leavesEl.textContent = '';
    leaves = [];
    for (let k = 0; k < pages.length / 2; k++) {
      const leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.append(renderFace(pages[2 * k], 2 * k, 'front'), renderFace(pages[2 * k + 1], 2 * k + 1, 'back'));
      leavesEl.append(leaf);
      leaves.push(leaf);
    }
    state.current = Math.max(0, Math.min(leaves.length, at));
    leaves.forEach((l, k) => l.classList.toggle('flipped', k < state.current));
    leaves.forEach((l, k) => { l.style.zIndex = baseZ(k); });
    syncState();
    void book.offsetWidth; // commit styles before re-enabling transitions
    book.classList.remove('no-anim');
  }

  function flipOne(dir) {
    let k;
    if (dir > 0) { k = state.current; state.current++; } else { state.current--; k = state.current; }
    const leaf = leaves[k];
    leaf.style.zIndex = ++zTop;
    leaf.classList.add('turning');
    leaf.classList.toggle('flipped', dir > 0);
    Sound.flip();
    syncState();
    clearTimeout(leaf._settle);
    leaf._settle = setTimeout(() => { leaf.classList.remove('turning'); leaf.style.zIndex = baseZ(k); }, FLIP_MS);
  }

  async function goTo(target, side = sideFor(target)) {
    target = Math.max(0, Math.min(leaves.length, target));
    if (target === 0) side = 'R';
    if (target === leaves.length) side = 'L';
    const sameSide = !single || side === state.side;
    if (state.busy || (target === state.current && sameSide)) return;
    state.busy = true;
    if (book.contains(document.activeElement)) document.activeElement.blur();
    state.side = side;
    if (target === state.current) { // single-page mode: just slide to the other half of the spread
      Sound.flip();
      syncState();
      await sleep(FLIP_MS * 0.7);
      state.busy = false;
      return;
    }
    const dir = Math.sign(target - state.current);
    const steps = Math.abs(target - state.current);
    const gap = steps > 1 ? Math.max(45, Math.min(160, 700 / steps)) : 0;
    for (let i = 0; i < steps; i++) {
      flipOne(dir);
      if (i < steps - 1) await sleep(gap);
    }
    await sleep(FLIP_MS);
    state.busy = false;
  }
  // Faces in reading order: the right page of spread c is face 2c, its left page is 2c-1.
  const faceNow = () => state.current * 2 - (state.side === 'L' ? 1 : 0);
  function turn(dir) {
    if (!single) return goTo(state.current + dir);
    const f = Math.max(0, Math.min(leaves.length * 2 - 1, faceNow() + dir));
    return f % 2 ? goTo((f + 1) / 2, 'L') : goTo(f / 2, 'R');
  }

  const visibleFaces = (c = state.current) => [leaves[c - 1]?.children[1], leaves[c]?.children[0]].filter(Boolean);

  function syncState() {
    const c = state.current, N = leaves.length;
    book.classList.toggle('at-front', c === 0);
    book.classList.toggle('at-back', c === N);
    if (c === 0) state.side = 'R';
    if (c === N) state.side = 'L';
    const showL = !single || state.side === 'L', showR = !single || state.side === 'R';
    book.classList.toggle('show-l', single && state.side === 'L');
    book.classList.toggle('show-r', single && state.side === 'R');
    // only the visible faces are interactive / focusable
    leaves.forEach((l, k) => { l.children[0].inert = !(k === c && showR); l.children[1].inert = !(k === c - 1 && showL); });
    $('#prev').disabled = single ? faceNow() === 0 : c === 0;
    $('#next').disabled = single ? faceNow() === N * 2 - 1 : c === N;
    $('#hud-label').textContent = label(c, N);
    history.replaceState(null, '', c ? `#page=${c}` : location.pathname);
    const n = state.recipes.length;
    $$('[data-tab]').forEach((t) => t.classList.toggle('active',
      (t.dataset.tab === 'toc' && c === 1) || (t.dataset.tab === 'form' && c === n + 2) || (t.dataset.tab === 'fin' && c === n + 3)));
  }

  function label(c, N) {
    const n = state.recipes.length;
    if (c === 0) return 'The Cover';
    if (c === N) return 'Back Cover';
    if (c === 1) return 'Contents';
    if (c < n + 2) return `Recipe ${c - 1} of ${n} · ${state.recipes[c - 2].title}`;
    if (c === n + 2) return state.editingId ? 'Revising a recipe' : 'A fresh page';
    return 'The End';
  }

  function markInked(c) {
    const faces = visibleFaces(c);
    faces.forEach((f) => f.classList.add('inked'));
    setTimeout(() => faces.forEach((f) => f.classList.remove('inked')), 1800);
  }

  /* ================= api ================= */
  async function api(method, url, body) {
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || `The pantry door is stuck (error ${res.status}).`);
    return data;
  }

  /* ================= actions ================= */
  const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);

  async function save() {
    if (state.busy) return;
    const d = state.draft;
    const body = {
      title: d.title.trim(), icon: d.icon, time: d.time.trim(),
      servings: d.servings === '' ? null : Number(d.servings),
      difficulty: d.difficulty, ingredients: lines(d.ingredients), steps: lines(d.steps), notes: d.notes.trim(),
    };
    if (!body.title) return say('Every recipe needs a name, friend.');
    if (!body.ingredients.length) return say('What goes in it? Add an ingredient or two.');
    if (!body.steps.length) return say('How do we make it? Add at least one step.');

    state.busy = true;
    const editing = state.editingId;
    try {
      const saved = await api(editing ? 'PUT' : 'POST', editing ? `/api/recipes/${editing}` : '/api/recipes', body);
      if (editing) state.recipes = state.recipes.map((r) => (r._id === editing ? saved : r));
      else state.recipes.push(saved);
      state.editingId = null;
      state.draft = editing ? loadDraft() : emptyDraft();
      if (!editing) localStorage.removeItem('hb-draft');
      const target = spread.recipe(state.recipes.findIndex((r) => r._id === saved._id));
      state.busy = false;
      if (editing) { rebuild(state.current); await goTo(target); }
      else rebuild(target); // the fresh page becomes the new recipe, right where you wrote it
      markInked(target);
      Sound.chime();
      say(editing ? `"${saved.title}" has been revised.` : `"${saved.title}" is inked into the book!`);
    } catch (err) {
      state.busy = false;
      say(err.message);
    }
  }

  async function tearOut(id) {
    const r = state.recipes.find((x) => x._id === id);
    if (!r || state.busy) return;
    const ok = await ask(`Tear "${r.title}" out of the book? There's no gluing it back.`, 'Tear it out', 'Keep it');
    if (!ok) return;
    state.busy = true;
    try {
      await api('DELETE', `/api/recipes/${id}`);
      visibleFaces().forEach((f) => f.classList.add('tearing'));
      Sound.tear();
      await sleep(REDUCED ? 50 : 560);
      state.recipes = state.recipes.filter((x) => x._id !== id);
      if (state.editingId === id) { state.editingId = null; state.draft = loadDraft(); }
      state.busy = false;
      rebuild(state.current);
      say('Page torn out. Biscuit ate the scraps.');
    } catch (err) {
      state.busy = false;
      say(err.message);
    }
  }

  function startEdit(id) {
    const r = state.recipes.find((x) => x._id === id);
    if (!r || state.busy) return;
    state.editingId = id;
    state.draft = {
      title: r.title, icon: r.icon, time: r.time || '', servings: r.servings ?? '', difficulty: r.difficulty || 1,
      ingredients: r.ingredients.join('\n'), steps: r.steps.join('\n'), notes: r.notes || '',
    };
    rebuild(state.current);
    goTo(spread.form());
  }

  function cancelEdit() {
    const id = state.editingId;
    state.editingId = null;
    state.draft = loadDraft();
    const i = state.recipes.findIndex((r) => r._id === id);
    rebuild(state.current);
    if (i >= 0) goTo(spread.recipe(i));
  }

  function clearForm() {
    state.draft = emptyDraft();
    saveDraft();
    rebuild(state.current);
    Sound.blip(440, 0.08);
  }

  /* ================= dialog & toast ================= */
  function typewrite(el, text, speed = 16) {
    clearInterval(el._tw);
    if (REDUCED) { el.textContent = text; return; }
    let i = 0;
    el.textContent = '';
    el._tw = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i % 3 === 0) Sound.blip(780 + Math.random() * 240, 0.025, 0.012);
      if (i >= text.length) clearInterval(el._tw);
    }, speed);
  }

  let toastTimer;
  function say(text) {
    const t = $('#toast');
    t.classList.add('show');
    typewrite($('#toast-text'), text);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800 + text.length * 30);
  }

  let dialogResolve = null;
  function ask(text, yes, no) {
    $('#dlg-yes').textContent = yes;
    $('#dlg-no').textContent = no;
    $('#dialog').hidden = false;
    typewrite($('#dlg-text'), text);
    $('#dlg-no').focus();
    return new Promise((r) => { dialogResolve = r; });
  }
  function closeDialog(v) {
    $('#dialog').hidden = true;
    const r = dialogResolve; dialogResolve = null;
    r?.(v);
  }
  $('#dlg-yes').addEventListener('click', () => closeDialog(true));
  $('#dlg-no').addEventListener('click', () => closeDialog(false));
  $('#dialog').addEventListener('click', (e) => { if (e.target.id === 'dialog') closeDialog(false); });

  /* ================= events ================= */
  book.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t || !book.contains(t)) return;
    const d = t.dataset;
    switch (d.action) {
      case 'next': return turn(1);
      case 'prev': return turn(-1);
      case 'goto': return goTo(+d.spread);
      case 'tab': return goTo(spread[d.tab]());
      case 'edit': return startEdit(d.id);
      case 'delete': return tearOut(d.id);
      case 'save': return save();
      case 'clear': return clearForm();
      case 'cancel-edit': return cancelEdit();
      case 'tick':
        t.classList.toggle('checked');
        return Sound.blip(t.classList.contains('checked') ? 990 : 520, 0.06);
      case 'pick-icon':
        state.draft.icon = d.icon;
        $$('.icon-opt').forEach((b) => b.classList.toggle('sel', b === t));
        saveDraft();
        return Sound.blip(880, 0.05);
      case 'set-diff':
        state.draft.difficulty = +d.val;
        $$('.diff-picker img').forEach((img, i) => { img.src = heart(i < +d.val); });
        saveDraft();
        return Sound.blip(500 + 90 * d.val, 0.06);
    }
  });

  book.addEventListener('input', (e) => {
    const f = e.target.dataset.field;
    if (!f) return;
    if (f === 'owner') {
      const v = e.target.value.trim();
      localStorage.setItem('hb-owner', v);
      $$('.cover-owner').forEach((el) => { if (el.closest('.pg-cover')) el.textContent = v ? `property of ${v}` : ''; });
      return;
    }
    state.draft[f] = e.target.value;
    saveDraft();
  });

  document.addEventListener('keydown', (e) => {
    if (!$('#dialog').hidden) { if (e.key === 'Escape') closeDialog(false); return; }
    if (e.target.closest('input, textarea')) return;
    const keys = {
      ArrowRight: () => turn(1), PageDown: () => turn(1),
      ArrowLeft: () => turn(-1), PageUp: () => turn(-1),
      Home: () => goTo(spread.toc()), End: () => goTo(spread.form()),
    };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  });

  $('#prev').addEventListener('click', () => turn(-1));
  $('#next').addEventListener('click', () => turn(1));
  $$('.m-tabs [data-tab]').forEach((b) => b.addEventListener('click', () => goTo(spread[b.dataset.tab]())));

  // swipe to turn pages (horizontal flicks only, so scrolling a page still works)
  let swipe = null;
  const stage = $('#stage');
  stage.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    swipe = e.touches.length === 1 && !e.target.closest('input, textarea') ? { x: t.clientX, y: t.clientY, t: Date.now() } : null;
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (!swipe) return;
    const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, quick = Date.now() - swipe.t < 700;
    swipe = null;
    if (quick && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1);
  }, { passive: true });

  const muteBtn = $('#mute');
  const paintMute = () => { muteBtn.textContent = Sound.muted ? '♪ off' : '♪ on'; };
  muteBtn.addEventListener('click', () => { Sound.toggle(); paintMute(); Sound.blip(660, 0.06); });
  paintMute();

  /* ================= ambience ================= */
  // Wide screens get the open two-page spread; portrait / narrow screens get one page at a
  // time, scaled to the screen width and stretched taller to use the whole phone.
  const CHROME_TOP = 64, CHROME_BOTTOM = 84;
  function fit() {
    // don't reflow while the on-screen keyboard is up — it shrinks the viewport
    if (single && document.activeElement?.matches('input, textarea')) return;
    const w = innerWidth, h = innerHeight;
    const wasSingle = single;
    single = w < 720 || w < h * 0.95;
    document.body.classList.toggle('single', single);
    let s, ph = PH;
    if (single) {
      const avail = h - CHROME_TOP - CHROME_BOTTOM;
      s = Math.min((w - 28) / PW, 1.4);
      ph = Math.min(PH * 1.5, avail / s);
      if (ph < 540) { ph = 540; s = avail / ph; }
    } else {
      s = Math.min((w - 40) / (PW * 2 + 120), (h - 140) / (PH + 50), 1.3);
    }
    root.setProperty('--ph', Math.round(ph) + 'px');
    root.setProperty('--scale', Math.max(0.3, s).toFixed(3));
    if (wasSingle !== single && leaves.length) syncState();
  }

  function motes() {
    if (REDUCED) return;
    const cv = $('#motes'), g = cv.getContext('2d');
    // pre-rendered soft dots: warm white, honey, blush
    const sprite = (rgb) => {
      const s = document.createElement('canvas'); s.width = s.height = 64;
      const x = s.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.35, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      return s;
    };
    const SPRITES = ['255,250,240', '255,221,160', '255,190,205'].map(sprite);
    let W = 0, H = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener('resize', size);
    const spawn = (fresh) => {
      const big = Math.random() < 0.22;
      return {
        x: Math.random() * W, y: fresh ? Math.random() * H : H + 50,
        r: big ? 18 + Math.random() * 34 : 3 + Math.random() * 6,
        vy: big ? 0.08 + Math.random() * 0.12 : 0.18 + Math.random() * 0.4,
        sway: 10 + Math.random() * 30, ph: Math.random() * 6.28,
        a: big ? 0.1 + Math.random() * 0.14 : 0.35 + Math.random() * 0.5,
        s: SPRITES[(Math.random() * SPRITES.length) | 0],
      };
    };
    const P = Array.from({ length: 44 }, () => spawn(true));
    let last = performance.now();
    (function frame(t) {
      const dt = Math.min(50, t - last) / 16.7; last = t;
      g.clearRect(0, 0, W, H);
      for (let i = 0; i < P.length; i++) {
        const m = P[i];
        m.y -= m.vy * dt;
        if (m.y < -70) { P[i] = spawn(false); continue; }
        const x = m.x + Math.sin(t / 2600 + m.ph) * m.sway;
        g.globalAlpha = m.a * (0.65 + 0.35 * Math.sin(t / 700 + m.ph));
        g.drawImage(m.s, x - m.r, m.y - m.r, m.r * 2, m.r * 2);
      }
      g.globalAlpha = 1;
      requestAnimationFrame(frame);
    })(last);
  }

  // The table layers drift gently against the cursor, deeper layers more.
  function parallax() {
    if (REDUCED || !matchMedia('(pointer: fine)').matches) return;
    const layers = $$('.scene [data-d]').map((el) => [el, +el.dataset.d]);
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const step = () => {
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      for (const [el, d] of layers) el.style.translate = `${(x * d).toFixed(2)}px ${(y * d).toFixed(2)}px`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) requestAnimationFrame(step); else running = false;
    };
    addEventListener('pointermove', (e) => {
      tx = 1 - (e.clientX / innerWidth) * 2; ty = 1 - (e.clientY / innerHeight) * 2;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
  }

  /* ================= boot ================= */
  async function init() {
    const startPage = +(location.hash.match(/page=(\d+)/)?.[1] || 0);
    $$('.portrait').forEach((img) => { img.src = catSrc(); });
    fit();
    addEventListener('resize', fit);
    $('#logo-icon').src = icon('pot');
    motes();
    parallax();
    rebuild(0);
    try {
      state.recipes = await api('GET', '/api/recipes');
      rebuild(startPage);
      if (startPage) return;
      say(`Mrrow! ${state.recipes.length} recipe${state.recipes.length === 1 ? '' : 's'} in the book. ${TOUCH ? 'Tap' : 'Click'} the cover to open it.`);
    } catch {
      state.offline = true;
      rebuild(0);
      say("I can't reach the pantry. Is the server (and MongoDB) running?");
    }
  }
  init();
})();
