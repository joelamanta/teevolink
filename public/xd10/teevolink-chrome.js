'use strict';
(() => {
  const q = new URLSearchParams(location.search);
  const chrome = q.get('chrome') === 'teevolink' || q.get('embed') === 'teevolink';
  const embed = q.get('embed') === '1' || q.get('embed') === 'teevolink';
  if (!chrome && !embed) return;

  document.documentElement.classList.add('teevolink-chrome');
  if (embed) document.documentElement.classList.add('embed');

  function applyTheme(theme) {
    if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
  }

  try {
    applyTheme(localStorage.getItem('teevolink-theme') === 'light' ? 'light' : 'dark');
  } catch (err) {
    applyTheme('dark');
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'teevolink-theme') applyTheme(e.data.theme);
  });

  // Hide the vendor page until our layout and language are in place.
  // The shell stays the same color as Teevo Link, so the switch does not flash.
  const bootStyle = document.createElement('style');
  bootStyle.textContent = 'html.teevolink-chrome{background:#0d0d0d}html.teevolink-chrome[data-theme="light"]{background:#f0f0f0}html.teevolink-chrome body{opacity:0}html.teevolink-chrome.tl-ready body{opacity:1}';
  document.head.appendChild(bootStyle);

  let cssReady = false;
  let contentReady = false;
  function reveal() {
    if (!cssReady || !contentReady) return;
    const root = document.documentElement;
    if (root.classList.contains('tl-ready')) return;
    root.classList.add('tl-ready');
    try { parent.postMessage({ type: 'teevolink-ready' }, '*'); } catch (err) {}
  }
  window.__teevolinkSignal = function (part) {
    if (part === 'css') cssReady = true;
    if (part === 'content') contentReady = true;
    reveal();
  };

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/xd10/teevolink-chrome.css?v=15';
  link.onload = () => window.__teevolinkSignal('css');
  link.onerror = () => window.__teevolinkSignal('css');
  document.head.appendChild(link);
  if (link.sheet) window.__teevolinkSignal('css');

  // Safety only: the normal path reveals on the next turn, once language is applied.
  setTimeout(() => {
    cssReady = true;
    contentReady = true;
    reveal();
  }, 800);

  function structureAside() {
    const aside = document.getElementById('pages');
    if (!aside || aside.dataset.tlStructured === '1') return;

    const items = [...aside.children];
    const scroll = document.createElement('div');
    scroll.className = 'tl-scroll';

    let section = null;
    let body = null;
    let resetBtn = null;

    for (const el of items) {
      if (el.id === 'reset') {
        resetBtn = el;
        continue;
      }
      if (el.tagName === 'H2') {
        section = document.createElement('section');
        section.className = 'tl-section';
        const head = document.createElement('div');
        head.className = 'tl-section-head';
        el.classList.add('tl-section-title');
        head.appendChild(el);
        section.appendChild(head);
        body = document.createElement('div');
        body.className = 'tl-section-body';
        section.appendChild(body);
        scroll.appendChild(section);
      } else if (body) {
        body.appendChild(el);
      } else {
        scroll.appendChild(el);
      }
    }

    aside.replaceChildren(scroll);
    if (resetBtn) {
      const foot = document.createElement('div');
      foot.className = 'tl-aside-foot';
      foot.appendChild(resetBtn);
      aside.appendChild(foot);
    }

    aside.dataset.tlStructured = '1';
  }

  const PAGE_GROUPS = [
    { group: '0', pages: ['clock'] },
    { group: '1', pages: ['mouse'] },
    { group: '2', pages: ['pc1', 'pc2'] },
    { group: '3', pages: ['album'] },
    { group: '4', pages: ['message'] },
  ];

  function sourceButton(page) {
    return document.querySelector('#mainPages button[data-page="' + page + '"]');
  }

  function syncPages() {
    const list = document.getElementById('tl-page-list');
    const field = document.getElementById('pageSwitches');
    if (!list || !field) return;
    const note = document.getElementById('tl-page-note');
    const legend = field.querySelector('legend');
    if (note && legend) note.textContent = legend.textContent.trim();

    PAGE_GROUPS.forEach((g) => {
      const row = list.querySelector('.tl-page-row[data-group="' + g.group + '"]');
      const box = field.querySelector('[data-group="' + g.group + '"]');
      if (!row || !box) return;
      const buttons = g.pages.map(sourceButton);
      const on = !!box.checked;
      const activePage = g.pages.find((p, i) => buttons[i] && buttons[i].classList.contains('active'));
      row.classList.toggle('is-on', on);
      row.classList.toggle('is-selected', on && !!activePage);

      const name = row.querySelector('.tl-name');
      if (g.pages.length === 1) {
        name.textContent = (buttons[0] && buttons[0].textContent.trim()) || name.textContent;
      } else {
        const raw = (box.parentElement && box.parentElement.textContent || '').replace(/\s+/g, ' ').trim();
        name.textContent = raw.replace(/^P\d\s*/, '') || name.textContent;
      }

      const hit = row.querySelector('.tl-page-hit');
      hit.setAttribute('aria-pressed', on && activePage ? 'true' : 'false');
      hit.disabled = !on;

      const sw = row.querySelector('.tl-switch');
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      sw.setAttribute('aria-label', name.textContent);
      sw.disabled = !!box.disabled;
      sw.title = box.disabled && note ? note.textContent : '';

      g.pages.forEach((p, i) => {
        const seg = row.querySelector('[data-tl-page="' + p + '"]');
        if (!seg) return;
        const selected = !!(buttons[i] && buttons[i].classList.contains('active'));
        seg.classList.toggle('is-selected', on && selected);
        seg.setAttribute('aria-pressed', on && selected ? 'true' : 'false');
        seg.setAttribute('aria-label', (buttons[i] && buttons[i].textContent.trim()) || seg.textContent);
        seg.disabled = !on;
      });
    });
  }

  function pairDisplayPages() {
    if (document.getElementById('tl-page-list')) return true;
    const main = document.getElementById('mainPages');
    const field = document.getElementById('pageSwitches');
    if (!main || !field) return false;
    if (main.querySelectorAll('button[data-page]').length < 6) return false;

    main.classList.add('tl-src');
    field.classList.add('tl-src');
    main.setAttribute('aria-hidden', 'true');
    field.setAttribute('aria-hidden', 'true');
    main.querySelectorAll('button').forEach((b) => { b.tabIndex = -1; });
    field.querySelectorAll('input, button').forEach((b) => { b.tabIndex = -1; });

    const list = document.createElement('div');
    list.id = 'tl-page-list';
    list.className = 'tl-page-list';

    const note = document.createElement('p');
    note.id = 'tl-page-note';
    note.className = 'tl-page-note';
    list.appendChild(note);

    PAGE_GROUPS.forEach((g, index) => {
      const row = document.createElement('div');
      row.className = 'tl-page-row';
      row.dataset.group = g.group;

      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'tl-page-hit';
      const slot = document.createElement('span');
      slot.className = 'tl-slot';
      slot.textContent = 'P' + (index + 1);
      const name = document.createElement('span');
      name.className = 'tl-name';
      hit.append(slot, name);
      hit.addEventListener('click', () => {
        if (!row.classList.contains('is-on')) return;
        const current = g.pages.find((p) => sourceButton(p) && sourceButton(p).classList.contains('active'));
        const page = current || g.pages[0];
        const btn = sourceButton(page);
        if (btn) btn.click();
        syncPages();
      });

      const seg = document.createElement('div');
      seg.className = 'tl-seg';
      if (g.pages.length > 1) {
        g.pages.forEach((p, pi) => {
          const s = document.createElement('button');
          s.type = 'button';
          s.className = 'tl-seg-btn';
          s.dataset.tlPage = p;
          s.textContent = String(pi + 1);
          s.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!row.classList.contains('is-on')) return;
            const btn = sourceButton(p);
            if (btn) btn.click();
            syncPages();
          });
          seg.appendChild(s);
        });
      }

      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'tl-switch';
      sw.setAttribute('role', 'switch');
      const knob = document.createElement('span');
      knob.className = 'tl-knob';
      sw.appendChild(knob);
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        if (sw.disabled) return;
        const box = field.querySelector('[data-group="' + g.group + '"]');
        if (box) box.click();
        syncPages();
      });

      row.append(hit, seg, sw);
      list.appendChild(row);
    });

    main.parentElement.insertBefore(list, main);

    const obs = new MutationObserver(() => syncPages());
    obs.observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    obs.observe(field, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['checked', 'disabled'] });
    syncPages();
    return true;
  }

  function albumDropLabel() {
    return document.documentElement.lang.indexOf('zh') === 0
      ? '点击、拖放，或粘贴'
      : 'Click, drag & drop, or paste';
  }

  function setupAlbumDrop() {
    const input = document.getElementById('albumFile');
    if (!input || document.getElementById('tl-album-drop')) return;
    const label = input.closest('label');
    if (!label) return;

    input.classList.add('tl-src');
    input.tabIndex = -1;

    const zone = document.createElement('button');
    zone.type = 'button';
    zone.id = 'tl-album-drop';
    zone.className = 'tl-drop';

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 16 16');
    icon.setAttribute('aria-hidden', 'true');
    icon.classList.add('tl-drop-ic');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M8 11V3.5M8 3.5L5.5 6M8 3.5L10.5 6M3 13h10');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.5');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    icon.appendChild(path);

    const text = document.createElement('span');
    text.className = 'tl-drop-label';
    text.textContent = albumDropLabel();
    zone.append(icon, text);

    function takeFile(file) {
      if (!file || file.type.indexOf('image/') !== 0) return;
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    zone.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      input.click();
    });
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('is-over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('is-over');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      takeFile(file);
    });
    document.addEventListener('paste', (e) => {
      const target = e.target;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.indexOf('image/') === 0) {
          const file = items[i].getAsFile();
          if (!file) continue;
          e.preventDefault();
          takeFile(file);
          break;
        }
      }
    });

    label.appendChild(zone);
  }

  function boot() {
    structureAside();
    setupAlbumDrop();
    if (pairDisplayPages()) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (pairDisplayPages() || tries > 40) clearInterval(timer);
    }, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();