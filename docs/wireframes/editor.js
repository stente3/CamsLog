/* CamsLog Wireframes — lightweight in-browser wireframe editor
 * Reads screen markup already present in the DOM; adds inline text editing,
 * block selection, inspector controls, undo, localStorage persistence and export.
 */
(function () {
  'use strict';

  const STORE_KEY = 'camslog-wireframes-v1';
  const MAX_UNDO = 30;

  const TEXT_SELECTOR = [
    '[data-design-text-token]',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'span', 'li', 'label', 'strong', 'em', 'small', 'a', 'button',
    'figcaption', 'time', 'dt', 'dd', 'td', 'th',
  ].join(',');

  const CHAIN_SELECTOR = '[data-component-id], section, header, footer, article, main, nav, button, a';

  const BG_SWATCHES = [
    null,
    '#121316', '#0D0E10', '#1B1B1E', '#1F1F22', '#292A2C', '#343537',
    '#4A4455', '#6D28D9', '#D3BBFF', '#D97707', '#15803D', '#BA1A1A', '#FBF9FC',
  ];

  const TEXT_SWATCHES = [
    null,
    '#E3E2E5', '#CCC3D7', '#D3BBFF', '#FFB77D', '#D97707', '#15803D',
    '#FFB4AB', '#121316', '#FFFFFF',
  ];

  const app = document.querySelector('.wf-app');
  const stage = document.querySelector('.wf-stage');
  const inspectorEl = document.getElementById('wf-inspector');
  const toggleBtn = document.getElementById('wf-toggle-edit');
  const undoBtn = document.getElementById('wf-undo');
  const resetBtn = document.getElementById('wf-reset');
  const exportBtn = document.getElementById('wf-export');
  const exportAllBtn = document.getElementById('wf-export-all');
  const screenListEl = document.getElementById('wf-screen-list');
  const topbarTitle = document.getElementById('wf-topbar-title');
  const topbarMeta = document.getElementById('wf-topbar-meta');
  const toastEl = document.getElementById('wf-toast');

  const screens = Array.from(document.querySelectorAll('.wf-screen')).map((el) => ({
    id: el.dataset.screen,
    title: el.dataset.title || el.dataset.screen,
    el,
    canvas: el.querySelector('.wf-canvas'),
  }));

  const byId = Object.fromEntries(screens.map((s) => [s.id, s]));
  const originals = {};
  const undoStacks = {};
  screens.forEach((s) => {
    originals[s.id] = s.canvas.innerHTML;
    undoStacks[s.id] = [];
  });

  const supportsPlainText =
    (() => {
      try {
        const d = document.createElement('div');
        d.setAttribute('contenteditable', 'plaintext-only');
        return d.contentEditable === 'plaintext-only';
      } catch (e) {
        return false;
      }
    })();

  let editMode = false;
  let selected = null;
  let activeId = null;
  let saveTimer = null;
  let snapshotPushed = false;
  let memoryStore = null;

  /* ---------- Persistence ---------- */

  function readStore() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return memoryStore;
    }
  }

  function writeStore(data) {
    memoryStore = data;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {
      /* file:// storage may be unavailable; keep in-memory only */
    }
  }

  function cleanHTML(canvas) {
    const clone = canvas.cloneNode(true);
    clone.querySelectorAll('[contenteditable]').forEach((n) => n.removeAttribute('contenteditable'));
    clone.querySelectorAll('.wf-selected').forEach((n) => n.classList.remove('wf-selected'));
    return clone.innerHTML;
  }

  function saveNow() {
    const prev = readStore() || {};
    const mergedScreens = Object.assign({}, prev.screens);
    screens.forEach((s) => {
      mergedScreens[s.id] = cleanHTML(s.canvas);
    });
    const isSingle = !!document.body.dataset.wfSingle;
    const data = {
      screens: mergedScreens,
      active: isSingle ? (prev.active || activeId) : activeId,
      savedAt: Date.now(),
    };
    writeStore(data);
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 250);
  }

  /* ---------- Editable text ---------- */

  function isTextLeaf(el) {
    if (el.closest('.material-symbols-outlined, .material-symbols-rounded, .material-icons, svg, script, style')) {
      return false;
    }
    let hasText = false;
    let hasTextChild = false;
    for (const node of el.childNodes) {
      if (node.nodeType === 3 && node.textContent.trim()) hasText = true;
      if (
        node.nodeType === 1 &&
        node.textContent.trim() &&
        !node.classList.contains('material-symbols-outlined') &&
        !node.classList.contains('material-symbols-rounded') &&
        !node.classList.contains('material-icons')
      ) {
        hasTextChild = true;
      }
    }
    return hasText && !hasTextChild;
  }

  function makeEditable(root) {
    const nodes = [];
    if (root.matches && root.matches(TEXT_SELECTOR)) nodes.push(root);
    root.querySelectorAll(TEXT_SELECTOR).forEach((n) => nodes.push(n));
    nodes.forEach((el) => {
      if (el.getAttribute('contenteditable') === 'true' || el.getAttribute('contenteditable') === 'plaintext-only') return;
      if (!isTextLeaf(el)) return;
      el.setAttribute('contenteditable', supportsPlainText ? 'plaintext-only' : 'true');
      el.setAttribute('spellcheck', 'false');
    });
    root.querySelectorAll('img, a').forEach((n) => n.setAttribute('draggable', 'false'));
  }

  function clearEditable(root) {
    root.querySelectorAll('[contenteditable]').forEach((n) => {
      n.removeAttribute('contenteditable');
      n.removeAttribute('spellcheck');
    });
  }

  function refreshActiveEditable() {
    if (!editMode) return;
    const s = byId[activeId];
    if (s) makeEditable(s.canvas);
  }

  /* ---------- Undo ---------- */

  function pushUndo() {
    const s = byId[activeId];
    if (!s) return;
    const stack = undoStacks[activeId];
    stack.push(s.canvas.innerHTML);
    if (stack.length > MAX_UNDO) stack.shift();
    if (undoBtn) undoBtn.disabled = false;
  }

  function undo() {
    const s = byId[activeId];
    if (!s) return;
    const stack = undoStacks[activeId];
    if (!stack.length) {
      showToast('Nada para deshacer');
      return;
    }
    const snap = stack.pop();
    s.canvas.innerHTML = snap;
    selected = null;
    refreshActiveEditable();
    renderInspector();
    scheduleSave();
    updateUndoButton();
    showToast('Cambio deshecho');
  }

  function updateUndoButton() {
    if (!undoBtn || !activeId) return;
    undoBtn.disabled = undoStacks[activeId].length === 0;
  }

  /* ---------- Selection ---------- */

  function select(el) {
    if (selected === el) return;
    if (selected) selected.classList.remove('wf-selected');
    selected = el && el.isConnected ? el : null;
    if (selected) selected.classList.add('wf-selected');
    renderInspector();
  }

  function resolveSelection(target) {
    let el = target && target.nodeType === 1 ? target : target && target.parentElement;
    if (!el) return null;
    const icon = el.closest('.material-symbols-outlined, .material-symbols-rounded, .material-icons');
    if (icon) el = icon.parentElement || icon;
    const token = el.closest('[data-design-text-token]');
    if (token) return token;
    const editable = el.closest('[contenteditable="true"], [contenteditable="plaintext-only"]');
    if (editable) return editable;
    const comp = el.closest('[data-component-id]');
    if (comp) return comp;
    const block = el.closest('button, a, h1, h2, h3, h4, p, li, article, section, header, footer, nav');
    return block || el;
  }

  function describe(el) {
    if (!el) return '';
    if (el.dataset && el.dataset.componentId) {
      const variant = el.dataset.componentVariant ? '.' + el.dataset.componentVariant : '';
      return '[' + el.dataset.componentType + '] ' + el.dataset.componentId + variant;
    }
    const token = el.dataset && el.dataset.designTextToken;
    return el.tagName.toLowerCase() + (token ? ' · ' + token : '');
  }

  function ancestorChain(el) {
    const out = [];
    const canvas = el.closest('.wf-canvas');
    let cur = el;
    while (cur && cur !== canvas) {
      if (cur === el || cur.matches(CHAIN_SELECTOR)) out.push(cur);
      cur = cur.parentElement;
    }
    return out;
  }

  /* ---------- Inspector ---------- */

  function renderInspector() {
    if (!inspectorEl) return;
    inspectorEl.innerHTML = '';

    if (!editMode) {
      const p = document.createElement('p');
      p.className = 'wf-inspector-empty';
      p.textContent = 'Activá «Editar» para editar textos y modificar bloques.';
      inspectorEl.appendChild(p);
      return;
    }

    if (!selected || !selected.isConnected) {
      const p = document.createElement('p');
      p.className = 'wf-inspector-empty';
      p.textContent = 'Hacé clic en un texto o bloque del teléfono para seleccionarlo.';
      inspectorEl.appendChild(p);
      return;
    }

    const el = selected;

    const head = document.createElement('div');
    const label = document.createElement('div');
    label.className = 'wf-sel-label';
    label.textContent = describe(el);
    head.appendChild(label);

    const token = el.dataset && el.dataset.designTextToken;
    const subtitle = document.createElement('div');
    subtitle.className = 'wf-sel-token';
    subtitle.textContent = el.tagName.toLowerCase() + (token ? ' (texto ' + token + ')' : '');
    head.appendChild(subtitle);
    inspectorEl.appendChild(head);

    // Breadcrumb
    const chain = ancestorChain(el);
    const crumbs = document.createElement('div');
    crumbs.className = 'wf-breadcrumb';
    chain.forEach((node, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wf-chip' + (i === 0 ? ' is-current' : '');
      b.textContent = describe(node) || node.tagName.toLowerCase();
      b.title = 'Seleccionar este nivel';
      b.addEventListener('click', () => select(node));
      crumbs.appendChild(b);
    });
    inspectorEl.appendChild(crumbs);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'wf-actions-grid';
    actions.appendChild(actionButton('↑ Subir', () => moveSelected(-1)));
    actions.appendChild(actionButton('↓ Bajar', () => moveSelected(1)));
    actions.appendChild(actionButton('⧉ Duplicar', () => duplicateSelected()));
    actions.appendChild(actionButton('⌫ Eliminar', () => deleteSelected(), 'wf-btn-danger'));
    actions.appendChild(actionButton('✨ Limpiar estilo', () => clearStyleSelected()));
    inspectorEl.appendChild(actions);

    // Colors
    inspectorEl.appendChild(colorGroup('Fondo', BG_SWATCHES, 'backgroundColor', (sw) => sw));
    inspectorEl.appendChild(colorGroup('Color de texto', TEXT_SWATCHES, 'color', (sw) => sw));

    // Sliders
    inspectorEl.appendChild(rangeGroup('Radio', 'borderRadius', 0, 40, 1, 'px'));
    inspectorEl.appendChild(rangeGroup('Padding', 'padding', 0, 32, 1, 'px'));
    inspectorEl.appendChild(rangeGroup('Gap interno', 'gap', 0, 32, 1, 'px'));
    inspectorEl.appendChild(rangeGroup('Tamaño de fuente', 'fontSize', 9, 48, 1, 'px'));
    inspectorEl.appendChild(rangeGroup('Opacidad', 'opacity', 0, 100, 5, '%'));
  }

  function actionButton(text, handler, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wf-btn' + (extraClass ? ' ' + extraClass : '');
    b.textContent = text;
    b.addEventListener('click', handler);
    return b;
  }

  function colorGroup(title, palette, prop, mapVal) {
    const grp = document.createElement('div');
    grp.className = 'wf-grp';
    const lbl = document.createElement('div');
    lbl.className = 'wf-grp-label';
    lbl.textContent = title;
    grp.appendChild(lbl);

    const box = document.createElement('div');
    box.className = 'wf-swatches';
    palette.forEach((sw) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wf-swatch' + (sw === null ? ' wf-swatch-none' : '');
      b.title = sw === null ? 'Quitar (heredar)' : sw;
      if (sw !== null) b.style.background = mapVal(sw);
      b.addEventListener('click', () => {
        if (!selected) return;
        pushUndo();
        if (sw === null) selected.style.removeProperty(cssProp(prop));
        else selected.style[prop] = mapVal(sw);
        scheduleSave();
      });
      box.appendChild(b);
    });
    grp.appendChild(box);
    return grp;
  }

  function cssProp(prop) {
    return prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  }

  function rangeGroup(title, prop, min, max, step, unit) {
    const el = selected;
    const grp = document.createElement('div');
    grp.className = 'wf-grp';

    const lbl = document.createElement('div');
    lbl.className = 'wf-grp-label';
    const name = document.createElement('span');
    name.textContent = title;
    const out = document.createElement('output');
    lbl.appendChild(name);
    lbl.appendChild(out);
    grp.appendChild(lbl);

    const range = document.createElement('input');
    range.type = 'range';
    range.className = 'wf-range';
    range.min = String(min);
    range.max = String(max);
    range.step = String(step);

    let current = min;
    try {
      const cs = window.getComputedStyle(el);
      if (prop === 'borderRadius') current = parseFloat(cs.borderTopLeftRadius) || 0;
      else if (prop === 'padding') current = parseFloat(cs.paddingTop) || 0;
      else if (prop === 'gap') current = parseFloat(cs.rowGap) || 0;
      else if (prop === 'fontSize') current = parseFloat(cs.fontSize) || 14;
      else if (prop === 'opacity') current = Math.round((parseFloat(cs.opacity) || 1) * 100);
    } catch (e) { /* noop */ }

    const inlineVal = el.style[prop];
    if (inlineVal) {
      const n = parseFloat(inlineVal);
      if (!Number.isNaN(n)) current = n;
    }

    current = Math.min(max, Math.max(min, Math.round(current / step) * step));
    range.value = String(current);
    out.textContent = current + unit;

    range.addEventListener('input', () => {
      if (!selected) return;
      if (!snapshotPushed) {
        pushUndo();
        snapshotPushed = true;
      }
      const v = Number(range.value);
      out.textContent = v + unit;
      if (prop === 'opacity') selected.style.opacity = String(v / 100);
      else selected.style[prop] = v + unit;
      scheduleSave();
    });
    range.addEventListener('change', () => {
      snapshotPushed = false;
    });
    range.addEventListener('blur', () => {
      snapshotPushed = false;
    });

    grp.appendChild(range);
    return grp;
  }

  /* ---------- Block actions ---------- */

  function moveSelected(dir) {
    if (!selected || !selected.parentElement) return;
    const s = byId[activeId];
    if (!s || !s.canvas.contains(selected) || selected === s.canvas) return;
    const sibling = dir < 0 ? selected.previousElementSibling : selected.nextElementSibling;
    if (!sibling) {
      showToast(dir < 0 ? 'Ya está primero' : 'Ya está último');
      return;
    }
    pushUndo();
    if (dir < 0) selected.parentElement.insertBefore(selected, sibling);
    else selected.parentElement.insertBefore(sibling, selected);
    scheduleSave();
    renderInspector();
  }

  function duplicateSelected() {
    if (!selected || !selected.parentElement) return;
    const clone = selected.cloneNode(true);
    clone.classList.remove('wf-selected');
    clone.querySelectorAll('[contenteditable]').forEach((n) => n.removeAttribute('contenteditable'));
    if (clone.getAttribute('contenteditable')) clone.removeAttribute('contenteditable');
    pushUndo();
    selected.parentElement.insertBefore(clone, selected.nextSibling);
    select(clone);
    if (editMode) makeEditable(clone);
    scheduleSave();
    showToast('Bloque duplicado');
  }

  function deleteSelected() {
    if (!selected || !selected.parentElement) return;
    const s = byId[activeId];
    if (!s || selected === s.canvas || !s.canvas.contains(selected)) return;
    pushUndo();
    selected.remove();
    selected = null;
    renderInspector();
    scheduleSave();
    showToast('Bloque eliminado (podés deshacer)');
  }

  function clearStyleSelected() {
    if (!selected) return;
    pushUndo();
    selected.removeAttribute('style');
    scheduleSave();
    renderInspector();
    showToast('Estilos inline limpiados');
  }

  /* ---------- Screens ---------- */

  function buildScreenList() {
    if (!screenListEl) return;
    screenListEl.innerHTML = '';
    screens.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wf-screen-btn';
      b.dataset.target = s.id;
      const name = document.createElement('span');
      name.textContent = s.title;
      const num = document.createElement('span');
      num.className = 'wf-num';
      num.textContent = String(i + 1).padStart(2, '0');
      b.appendChild(name);
      b.appendChild(num);
      b.addEventListener('click', () => setActive(s.id));
      screenListEl.appendChild(b);
    });
  }

  function setActive(id) {
    if (!byId[id]) return;
    if (activeId && byId[activeId] && editMode) clearEditable(byId[activeId].canvas);
    activeId = id;
    screens.forEach((s) => s.el.classList.toggle('is-active', s.id === id));
    if (screenListEl) {
      screenListEl.querySelectorAll('.wf-screen-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.target === id);
      });
    }
    selected = null;
    const s = byId[id];
    if (topbarTitle) topbarTitle.textContent = s.title;
    if (topbarMeta) topbarMeta.textContent = '390 × 884 · mobile';
    refreshActiveEditable();
    renderInspector();
    updateUndoButton();
    saveNow();
  }

  /* ---------- Edit mode ---------- */

  function setEditMode(on) {
    editMode = on;
    app.classList.toggle('wf-editing', on);
    if (on) {
      refreshActiveEditable();
    } else {
      screens.forEach((s) => clearEditable(s.canvas));
      selected = null;
    }
    if (toggleBtn) {
      toggleBtn.textContent = on ? '● Editando (clic para salir)' : '✎ Editar';
      toggleBtn.classList.toggle('wf-btn-on', on);
      toggleBtn.classList.toggle('wf-btn-primary', !on);
    }
    renderInspector();
  }

  /* ---------- Export ---------- */

  function getHeadMarkup() {
    const tpl = document.getElementById('wf-head-template');
    return tpl ? tpl.innerHTML : '';
  }

  function download(filename, content) {
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportScreen(id) {
    const s = byId[id];
    if (!s) return;
    const inner = cleanHTML(s.canvas);
    const html =
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
      '<meta charset="UTF-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      '<title>' + s.title + ' — CamsLog</title>\n' +
      getHeadMarkup() +
      '\n</head>\n<body class="bg-dark-background text-dark-on-background font-body antialiased">\n' +
      inner +
      '\n</body>\n</html>\n';
    download('camslog-' + s.id + '.html', html);
    showToast('Exportado camslog-' + s.id + '.html');
  }

  function exportAll() {
    const head = getHeadMarkup();
    const blocks = screens
      .map((s) => {
        const inner = cleanHTML(s.canvas);
        return (
          '<section style="margin:32px auto;width:390px;max-width:100%">' +
          '<h2 style="font-family:\'IBM Plex Mono\',monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8f8b99;margin:0 0 10px 4px">' +
          s.title +
          '</h2>' +
          '<div class="wf-canvas" style="position:relative;transform:translateZ(0);border-radius:24px;overflow:hidden;box-shadow:0 0 0 1px #32323a">' +
          inner +
          '</div></section>'
        );
      })
      .join('\n');
    const html =
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
      '<meta charset="UTF-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      '<title>CamsLog — Wireframes</title>\n' +
      head +
      '\n<style>.wf-canvas .sticky{position:static!important}.wf-canvas .fixed{position:absolute!important}</style>' +
      '\n</head>\n<body class="bg-dark-background text-dark-on-background font-body antialiased" style="padding:24px 12px">\n' +
      blocks +
      '\n</body>\n</html>\n';
    download('camslog-all-wireframes.html', html);
    showToast('Exportado camslog-all-wireframes.html');
  }

  /* ---------- Toast ---------- */

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 1700);
  }

  /* ---------- Event wiring ---------- */

  if (stage) {
    stage.addEventListener(
      'click',
      (e) => {
        if (!editMode) return;
        const frame = e.target.closest('.wf-frame');
        if (!frame) return;
        const canvas = frame.querySelector('.wf-canvas');
        if (!canvas) return;
        if (e.target.closest('a')) e.preventDefault();
        const resolved = resolveSelection(e.target);
        if (resolved && canvas.contains(resolved)) select(resolved);
      },
      true
    );

    stage.addEventListener('focusin', (e) => {
      if (!editMode) return;
      const ed = e.target.closest('[contenteditable]');
      if (!ed) return;
      const canvas = ed.closest('.wf-canvas');
      if (!canvas || canvas !== byId[activeId].canvas) return;
      pushUndo();
      select(ed);
    });

    stage.addEventListener('keydown', (e) => {
      const ed = e.target.closest('[contenteditable]');
      if (!ed) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        ed.blur();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        ed.blur();
        select(null);
      }
    });

    stage.addEventListener('paste', (e) => {
      const ed = e.target.closest('[contenteditable]');
      if (!ed) return;
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      if (!text) return;
      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const node = document.createTextNode(text);
      range.insertNode(node);
      range.setStartAfter(node);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      scheduleSave();
    });

    stage.addEventListener('input', (e) => {
      if (e.target.closest('[contenteditable]')) scheduleSave();
    });

    stage.addEventListener('focusout', (e) => {
      if (e.target.closest('[contenteditable]')) scheduleSave();
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => setEditMode(!editMode));
  }
  if (undoBtn) {
    undoBtn.addEventListener('click', undo);
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const s = byId[activeId];
      if (!s) return;
      pushUndo();
      s.canvas.innerHTML = originals[activeId];
      selected = null;
      if (editMode) makeEditable(s.canvas);
      renderInspector();
      scheduleSave();
      updateUndoButton();
      showToast('Pantalla reiniciada al diseño original');
    });
  }
  if (exportBtn) {
    exportBtn.addEventListener('click', () => exportScreen(activeId));
  }
  if (exportAllBtn) {
    exportAllBtn.addEventListener('click', exportAll);
  }

  document.addEventListener('keydown', (e) => {
    const mod = e.metaKey || e.ctrlKey;
    const inEditable = e.target.closest && e.target.closest('[contenteditable]');
    if (mod && e.key.toLowerCase() === 'z' && !inEditable) {
      e.preventDefault();
      undo();
    }
    if (mod && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveNow();
      showToast('Guardado en este navegador');
    }
    if (e.key === 'Escape' && !inEditable) {
      select(null);
    }
  });

  window.addEventListener('beforeunload', () => {
    clearTimeout(saveTimer);
    saveNow();
  });

  /* ---------- Boot ---------- */

  function boot() {
    const single = document.body.dataset.wfSingle;
    buildScreenList();

    if (single && byId[single]) {
      // Single-screen mode: hide multi-screen chrome
      const listSection = document.getElementById('wf-screens-section');
      if (listSection) listSection.style.display = 'none';
      if (exportAllBtn) exportAllBtn.style.display = 'none';
    } else if (exportAllBtn) {
      exportAllBtn.style.display = '';
    }

    // Restore saved edits
    const saved = readStore();
    if (saved && saved.screens) {
      screens.forEach((s) => {
        const html = saved.screens[s.id];
        if (typeof html === 'string' && html.trim()) {
          // Guard against stale/empty saves
          s.canvas.innerHTML = html;
        }
      });
    }

    if (single && byId[single]) activeId = single;
    else if (saved && saved.active && byId[saved.active]) activeId = saved.active;
    else activeId = screens[0] && screens[0].id;

    // Apply active without clearing anything
    if (activeId) {
      screens.forEach((s) => s.el.classList.toggle('is-active', s.id === activeId));
      if (screenListEl) {
        screenListEl.querySelectorAll('.wf-screen-btn').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.target === activeId);
        });
      }
      const s = byId[activeId];
      if (topbarTitle) topbarTitle.textContent = s.title;
      if (topbarMeta) topbarMeta.textContent = '390 × 884 · mobile';
    }

    setEditMode(false);
    updateUndoButton();
  }

  if (app) boot();
})();
