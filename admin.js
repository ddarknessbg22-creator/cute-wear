/**
 * Cute Wear — Studio
 * Owner-side publishing UI. Writes products.json straight to GitHub.
 *
 * SECURITY MODEL
 * --------------
 * This page contains no credentials. Access is authorised by GitHub: the owner
 * supplies a fine-grained personal access token that has Contents:write on this
 * one repository. The key is kept in sessionStorage (or localStorage if the
 * owner opts in) and never leaves the browser except to api.github.com.
 * Anyone else opening this page can read the form but cannot publish, because
 * they hold no key. This is real authorisation, not a JavaScript password.
 */

'use strict';

const API = 'https://api.github.com';
const PRODUCTS_PATH = 'assets/data/products.json';
const IMAGE_DIR = 'assets/images/products';

/* ---------------------------------------------------------------- config */

const DEFAULTS = { owner: 'ddarknessbg22-creator', repo: 'cute-wear', branch: 'main' };

function detectRepo() {
  // https://<owner>.github.io/<repo>/admin.html
  const host = location.hostname;
  if (host.endsWith('.github.io')) {
    const owner = host.split('.')[0];
    const seg = location.pathname.split('/').filter(Boolean)[0];
    if (seg) return { owner, repo: seg, branch: 'main' };
  }
  return { ...DEFAULTS };
}

const repoCfg = detectRepo();

const TOKEN_SETTINGS_URL = 'https://github.com/settings/personal-access-tokens';

/** A key that can read the repo but not write to it. */
class WriteDenied extends Error {
  constructor(detail) {
    super('Your access key can read this repository but GitHub will not let it write.');
    this.guide = 'permissions';
    this.detail = detail || '';
  }
}

const KEY_TOKEN = 'cw_studio_token';
const KEY_REMEMBER = 'cw_studio_remember';

let token = null;
let current = null;        // { products: [], sha: string }
let editing = null;       // product being edited (object) or null for new
let editingId = null;
let photos = [];          // { kind:'url'|'file', value|file, preview }
let sizes = [];
let colours = [];         // { name, hex }
let listQuery = '';

const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

/* ---------------------------------------------------------------- dom */

const $ = id => document.getElementById(id);

const dom = {
  gate: $('gate'), gateForm: $('gate-form'), token: $('token'),
  owner: $('owner'), repo: $('repo'), branch: $('branch'),
  remember: $('remember'), connect: $('connect-btn'), gateError: $('gate-error'),
  studio: $('studio'), who: $('who'), signout: $('signout'),
  count: $('count'), reload: $('reload'), newBtn: $('new-btn'),
  status: $('status'), listSearch: $('list-search'), list: $('list'),
  listEmpty: $('list-empty'), editor: $('editor'), editorTitle: $('editor-title'),
  closeEditor: $('close-editor'), placeholder: $('placeholder'),
  form: $('form'), photos: $('photos'), fileInput: $('file-input'),
  name: $('f-name'), price: $('f-price'), stock: $('f-stock'),
  category: $('f-category'), description: $('f-description'),
  descCount: $('desc-count'), isNew: $('f-new'), isSale: $('f-sale'),
  sizePresets: $('size-presets'), sizeSelected: $('size-selected'),
  sizeCustom: $('size-custom'), sizeAdd: $('size-add'),
  colours: $('colours'), colourAdd: $('colour-add'),
  saveBtn: $('save-btn'), cancelBtn: $('cancel-btn'), deleteBtn: $('delete-btn'),
  toasts: $('toasts'),
  confirm: $('confirm'), confirmYes: $('confirm-yes'), confirmNo: $('confirm-no')
};

/* ---------------------------------------------------------------- utils */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toast(message, tone = 'info') {
  const t = document.createElement('div');
  t.className = `toast toast--${tone === 'err' ? 'error' : tone}`;
  t.setAttribute('role', 'alert');
  t.innerHTML = `
    <span class="toast-message"></span>
    <button class="toast-close" aria-label="Dismiss">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>`;
  t.querySelector('.toast-message').textContent = message;
  dom.toasts.appendChild(t);
  setTimeout(() => t.remove(), 5000);
  t.querySelector('.toast-close').addEventListener('click', () => t.remove());
}

function setStatus(msg, tone) {
  if (!msg) { dom.status.hidden = true; return; }
  dom.status.hidden = false;
  dom.status.textContent = msg;
  dom.status.dataset.tone = tone || '';
}

/** Explain a permission failure in terms of what to click, not GitHub jargon. */
function explainWriteDenied(err) {
  return 'The key can read this repository but GitHub will not let it write. ' +
    'In the key settings check two things: ' +
    '1) Repository access must be “Only select repositories” with cute-wear chosen — ' +
    '“Public repositories (read-only)” can never write, even with the right permission. ' +
    '2) Repository permissions → Contents must be “Read and write”. ' +
    'Then save the key and connect again.' +
    (err.detail ? ` (GitHub said: ${err.detail})` : '');
}

function renderError(container, err) {
  container.innerHTML = '';
  container.hidden = false;

  const first = document.createElement('p');
  first.textContent = err.guide === 'permissions' ? explainWriteDenied(err) : err.message;
  container.appendChild(first);

  if (err.guide === 'permissions') {
    const link = document.createElement('a');
    link.href = TOKEN_SETTINGS_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open key settings';
    container.appendChild(link);
  }
}

function showStudioError(err) {
  setStatus(err.guide === 'permissions' ? explainWriteDenied(err) : err.message, 'err');
  toast(err.guide === 'permissions'
    ? 'Key cannot write — set Contents to “Read and write”.'
    : err.message, 'err');
}

function b64encodeUtf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function b64decodeUtf8(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/* ---------------------------------------------------------------- API */

async function gh(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {})
    }
  });
  return res;
}

async function ghJson(path, options) {
  const res = await gh(path, options);
  let body = null;
  try { body = await res.json(); } catch { /* empty body */ }
  return { ok: res.ok, status: res.status, body };
}

async function readProducts() {
  const res = await gh(
    `/repos/${repoCfg.owner}/${repoCfg.repo}/contents/${PRODUCTS_PATH}?ref=${encodeURIComponent(repoCfg.branch)}`
  );
  if (res.status === 404) {
    return { products: [], sha: null };
  }
  if (!res.ok) throw new Error(`Could not read catalogue (${res.status})`);
  const file = await res.json();
  const data = JSON.parse(b64decodeUtf8(file.content || ''));
  return { products: Array.isArray(data.products) ? data.products : [], sha: file.sha };
}

async function commitProducts(products, sha, message) {
  const payload = JSON.stringify({ products }, null, 2) + '\n';
  const res = await gh(`/repos/${repoCfg.owner}/${repoCfg.repo}/contents/${PRODUCTS_PATH}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: b64encodeUtf8(payload),
      branch: repoCfg.branch,
      ...(sha ? { sha } : {})
    })
  });
  if (res.status === 409) {
    throw new Error('The catalogue changed elsewhere. Tap Reload, then save again.');
  }
  if (res.status === 403) {
    const body = await res.json().catch(() => ({}));
    throw new WriteDenied(body.message);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Could not save (${res.status})`);
  }
  return res.json();
}

async function uploadImage(blob, path, message) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  buf.forEach(b => { bin += String.fromCharCode(b); });

  // replace an existing file if one is already there
  let sha = null;
  const head = await ghJson(
    `/repos/${repoCfg.owner}/${repoCfg.repo}/contents/${path}?ref=${encodeURIComponent(repoCfg.branch)}`
  );
  if (head.ok && head.body && head.body.sha) sha = head.body.sha;

  const res = await gh(`/repos/${repoCfg.owner}/${repoCfg.repo}/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: btoa(bin),
      branch: repoCfg.branch,
      ...(sha ? { sha } : {})
    })
  });
  if (res.status === 403) {
    const body = await res.json().catch(() => ({}));
    throw new WriteDenied(body.message);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Photo upload failed (${res.status})`);
  }
}

/* ---------------------------------------------------------------- image */

async function compressImage(file, maxDim = 1200, quality = 0.82) {
  let source;
  if ('createImageBitmap' in window) {
    source = await createImageBitmap(file);
  } else {
    source = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  const w0 = source.width || source.naturalWidth;
  const h0 = source.height || source.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale));
  const h = Math.max(1, Math.round(h0 * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  if (source.close) source.close();

  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
}

/* ---------------------------------------------------------------- connect */

function saveToken(value, remember) {
  try {
    sessionStorage.setItem(KEY_TOKEN, value);
    if (remember) localStorage.setItem(KEY_TOKEN, value);
    else localStorage.removeItem(KEY_TOKEN);
    localStorage.setItem(KEY_REMEMBER, remember ? '1' : '0');
  } catch { /* storage may be blocked; the key still works this session */ }
}

function loadStoredToken() {
  try {
    return sessionStorage.getItem(KEY_TOKEN) || localStorage.getItem(KEY_TOKEN) || '';
  } catch { return ''; }
}

function forgetToken() {
  try {
    sessionStorage.removeItem(KEY_TOKEN);
    localStorage.removeItem(KEY_TOKEN);
  } catch { /* ignore */ }
}

/**
 * Can the key actually write? Creating a git blob needs Contents:write and
 * does NOT create a commit, so it is a safe pre-flight check. Without this,
 * a read-only key passes the permission check and only fails on first save.
 */
async function probeWrite() {
  const res = await gh(`/repos/${repoCfg.owner}/${repoCfg.repo}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({ content: 'cute-wear write probe', encoding: 'utf-8' })
  });
  if (res.ok) return { ok: true };

  let detail = '';
  try { detail = (await res.json()).message || ''; } catch { /* no body */ }
  if (res.status === 403) return { ok: false, detail };
  return { ok: false, detail: detail || `GitHub returned ${res.status}.` };
}

async function verifyAccess() {
  const user = await ghJson('/user');
  if (!user.ok) {
    if (user.status === 401) throw new Error('That key was not accepted by GitHub. Check you copied all of it.');
    throw new Error(`GitHub returned ${user.status}. Try again in a moment.`);
  }

  const repo = await ghJson(`/repos/${repoCfg.owner}/${repoCfg.repo}`);
  if (!repo.ok) {
    if (repo.status === 404) {
      throw new Error(
        `No access to ${repoCfg.owner}/${repoCfg.repo}. Check the owner and repository name, ` +
        'and that the key includes this repository with Contents: Read and write.'
      );
    }
    throw new Error(`Could not open the repository (${repo.status}).`);
  }

  const write = await probeWrite();
  if (!write.ok) throw new WriteDenied(write.detail);

  return { login: user.body.login, repo: repo.body.full_name };
}

async function startSession() {
  const who = await verifyAccess();
  dom.who.hidden = false;
  dom.who.textContent = `${who.login} · ${who.repo}`;
  dom.who.title = `${who.login} · ${who.repo}`;
  dom.signout.hidden = false;
  dom.gate.hidden = true;
  dom.studio.hidden = false;
  await refresh();
}

async function refresh() {
  setStatus('Loading your catalogue…');
  try {
    current = await readProducts();
    renderList();
    setStatus('');
  } catch (err) {
    setStatus(err.message, 'err');
  }
}

/* ---------------------------------------------------------------- list */

function renderList() {
  const all = current ? current.products : [];
  const q = listQuery.trim().toLowerCase();
  const shown = q ? all.filter(p => (p.name || '').toLowerCase().includes(q)) : all;

  dom.count.textContent = all.length === 1 ? '1 dress' : `${all.length} dresses`;
  dom.list.innerHTML = '';
  dom.listEmpty.hidden = shown.length > 0;

  shown.forEach(p => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'list-item';
    btn.setAttribute('aria-current', String(p.id === editingId));
    btn.innerHTML = `
      <img class="list-thumb" src="${esc((p.images && p.images[0]) || 'assets/images/placeholder.svg')}" alt="" loading="lazy">
      <span class="list-text">
        <span class="list-name">${esc(p.name)}</span>
        <span class="list-meta">৳${esc(p.price)} · ${esc(stockLabel(p.stock))}</span>
      </span>`;
    btn.addEventListener('click', () => openEditor(p));
    li.appendChild(btn);
    dom.list.appendChild(li);
  });
}

function stockLabel(v) {
  return v === 'low-stock' ? 'Few left' : v === 'out-of-stock' ? 'Sold out' : 'In stock';
}

/* ---------------------------------------------------------------- editor */

function nextId() {
  const nums = (current ? current.products : [])
    .map(p => /^dress-(\d+)$/.exec(p.id || ''))
    .filter(Boolean)
    .map(m => parseInt(m[1], 10));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `dress-${String(next).padStart(3, '0')}`;
}

function openEditor(product) {
  editing = product || null;
  editingId = product ? product.id : null;

  dom.editor.hidden = false;
  dom.placeholder.hidden = true;
  dom.editorTitle.textContent = product ? 'Edit dress' : 'New dress';
  dom.deleteBtn.hidden = !product;
  dom.saveBtn.textContent = product ? 'Save changes' : 'Save & publish';

  dom.name.value = product ? (product.name || '') : '';
  dom.price.value = product ? (product.price || '') : '';
  dom.stock.value = product ? (product.stock || 'in-stock') : 'in-stock';
  dom.category.value = product ? (product.category || 'casual') : 'casual';
  dom.description.value = product ? (product.description || '') : '';
  updateDescCount();
  dom.isNew.checked = product ? !!product.isNew : true;
  dom.isSale.checked = product ? !!product.onSale : false;

  photos = product
    ? (product.images || []).map(url => ({ kind: 'url', value: url, preview: url }))
    : [];
  renderPhotos();

  sizes = product && Array.isArray(product.sizes) ? [...product.sizes] : ['S', 'M', 'L'];
  renderSizes();

  colours = product && Array.isArray(product.colors) && product.colors.length
    ? product.colors.map(c => ({ name: c.name || '', hex: c.hex || '#E8B4B8' }))
    : [{ name: 'Blush Pink', hex: '#E8B4B8' }];
  renderColours();

  renderList();
  dom.editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  dom.name.focus();
}

function closeEditor() {
  editing = null;
  editingId = null;
  dom.editor.hidden = true;
  dom.placeholder.hidden = false;
  dom.form.reset();
  photos = []; sizes = []; colours = [];
  renderList();
}

/* ---------------- photos ---------------- */

function renderPhotos() {
  dom.photos.innerHTML = '';
  photos.forEach((p, i) => {
    const tile = document.createElement('div');
    tile.className = 'photo-tile';
    tile.innerHTML = `
      <img src="${esc(p.preview)}" alt="">
      ${i === 0 ? '<span class="photo-tile__main">Cover</span>' : ''}
      <button type="button" class="photo-tile__remove" aria-label="Remove photo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>`;
    tile.querySelector('.photo-tile__remove').addEventListener('click', () => {
      if (photos[i].kind === 'file') URL.revokeObjectURL(photos[i].preview);
      photos.splice(i, 1);
      renderPhotos();
    });
    dom.photos.appendChild(tile);
  });
}

dom.fileInput.addEventListener('change', async e => {
  const files = [...(e.target.files || [])];
  e.target.value = '';
  for (const file of files) {
    if (!file.type.startsWith('image/')) { toast(`${file.name} is not an image.`, 'err'); continue; }
    if (file.size > 25 * 1024 * 1024) { toast(`${file.name} is larger than 25 MB.`, 'err'); continue; }
    photos.push({ kind: 'file', file, preview: URL.createObjectURL(file) });
  }
  renderPhotos();
});

/* ---------------- sizes ---------------- */

function renderSizes() {
  dom.sizePresets.innerHTML = '';
  SIZE_PRESETS.forEach(size => {
    const on = sizes.includes(size);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = size;
    b.setAttribute('aria-pressed', String(on));
    b.addEventListener('click', () => {
      sizes = on ? sizes.filter(s => s !== size) : [...sizes, size];
      renderSizes();
    });
    dom.sizePresets.appendChild(b);
  });

  dom.sizeSelected.innerHTML = '';
  sizes.filter(s => !SIZE_PRESETS.includes(s)).forEach(size => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = `${size} ×`;
    b.setAttribute('aria-pressed', 'true');
    b.setAttribute('aria-label', `Remove size ${size}`);
    b.addEventListener('click', () => {
      sizes = sizes.filter(s => s !== size);
      renderSizes();
    });
    dom.sizeSelected.appendChild(b);
  });
}

function addCustomSize() {
  const raw = dom.sizeCustom.value.trim();
  if (!raw) return;
  const value = raw.length > 12 ? raw.slice(0, 12) : raw;
  if (!sizes.some(s => s.toLowerCase() === value.toLowerCase())) sizes.push(value);
  dom.sizeCustom.value = '';
  renderSizes();
}

dom.sizeAdd.addEventListener('click', addCustomSize);
dom.sizeCustom.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); addCustomSize(); }
});

/* ---------------- colours ---------------- */

function renderColours() {
  dom.colours.innerHTML = '';
  colours.forEach((c, i) => {
    const row = document.createElement('div');
    row.className = 'colour-row';
    row.innerHTML = `
      <input type="color" value="${esc(c.hex)}" aria-label="Colour swatch ${i + 1}">
      <input type="text" value="${esc(c.name)}" placeholder="Colour name" maxlength="30" aria-label="Colour name ${i + 1}">
      <button type="button" class="icon-btn" aria-label="Remove colour ${i + 1}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>`;
    const [colorInput, textInput] = row.querySelectorAll('input');
    colorInput.addEventListener('input', () => { colours[i].hex = colorInput.value; });
    textInput.addEventListener('input', () => { colours[i].name = textInput.value; });
    row.querySelector('button').addEventListener('click', () => {
      colours.splice(i, 1);
      renderColours();
    });
    dom.colours.appendChild(row);
  });
}

dom.colourAdd.addEventListener('click', () => {
  colours.push({ name: '', hex: '#E8B4B8' });
  renderColours();
});

function updateDescCount() {
  dom.descCount.textContent = `${dom.description.value.length} / 900`;
}
dom.description.addEventListener('input', updateDescCount);

/* ---------------------------------------------------------------- save */

/** Presets first in their natural order, then any custom sizes as entered. */
function orderedSizes() {
  const preset = sizes.filter(s => SIZE_PRESETS.includes(s))
    .sort((a, b) => SIZE_PRESETS.indexOf(a) - SIZE_PRESETS.indexOf(b));
  const custom = sizes.filter(s => !SIZE_PRESETS.includes(s));
  return [...preset, ...custom];
}

function validate() {
  if (!photos.length) return 'Add at least one photo.';
  if (dom.name.value.trim().length < 2) return 'Give the dress a name.';
  const price = parseInt(dom.price.value, 10);
  if (!Number.isFinite(price) || price <= 0) return 'Enter a price in taka.';
  if (!sizes.length) return 'Choose at least one size.';
  const validColours = colours.filter(c => c.name.trim());
  if (!validColours.length) return 'Add at least one colour with a name.';
  return null;
}

async function save(event) {
  event.preventDefault();
  const problem = validate();
  if (problem) { toast(problem, 'err'); setStatus(problem, 'err'); return; }

  const id = editingId || nextId();
  dom.saveBtn.disabled = true;
  const label = dom.saveBtn.textContent;
  dom.saveBtn.textContent = 'Publishing…';

  try {
    // 1. push any newly chosen photos into the repo
    const imageUrls = [];
    let fileIndex = 0;
    const filePhotos = photos.filter(p => p.kind === 'file');
    const totalFiles = filePhotos.length;

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      if (photo.kind === 'url') { imageUrls.push(photo.value); continue; }

      fileIndex++;
      setStatus(`Uploading photo ${fileIndex} of ${totalFiles}…`);
      const blob = await compressImage(photo.file);
      const path = `${IMAGE_DIR}/${id}-${Date.now().toString(36)}-${fileIndex}.jpg`;
      await uploadImage(blob, path, `Photo for ${dom.name.value.trim()}`);
      imageUrls.push(path);
      photo.kind = 'url';
      photo.value = path;
    }

    // 2. build the record
    const product = {
      id,
      name: dom.name.value.trim(),
      price: parseInt(dom.price.value, 10),
      category: dom.category.value,
      isNew: dom.isNew.checked,
      onSale: dom.isSale.checked,
      stock: dom.stock.value,
      description: dom.description.value.trim(),
      sizes: orderedSizes(),
      colors: colours
        .filter(c => c.name.trim())
        .map(c => ({ name: c.name.trim(), hex: c.hex, image: null })),
      images: imageUrls
    };

    // 3. write products.json (fresh sha right before saving)
    setStatus('Saving the catalogue…');
    const fresh = await readProducts();
    const list = [...fresh.products];
    const at = list.findIndex(p => p.id === id);
    if (at >= 0) list[at] = product; else list.unshift(product);

    await commitProducts(list, fresh.sha,
      at >= 0 ? `Update: ${product.name}` : `Add: ${product.name}`);

    current = { products: list, sha: null };
    editing = product;
    editingId = id;

    setStatus('Published. Your live site updates in about a minute.', 'ok');
    toast('Saved to the website', 'success');
    renderList();
    dom.deleteBtn.hidden = false;
    dom.saveBtn.textContent = 'Save changes';
    await refresh();
  } catch (err) {
    showStudioError(err);
  } finally {
    dom.saveBtn.disabled = false;
    if (dom.saveBtn.textContent === 'Publishing…') dom.saveBtn.textContent = label;
  }
}

/* ---------------------------------------------------------------- delete */

let confirmResolve = null;

function askConfirm(title, text) {
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  dom.confirm.hidden = false;
  dom.confirmYes.focus();
  return new Promise(resolve => { confirmResolve = resolve; });
}

dom.confirmYes.addEventListener('click', () => {
  dom.confirm.hidden = true;
  if (confirmResolve) confirmResolve(true);
  confirmResolve = null;
});
dom.confirmNo.addEventListener('click', () => {
  dom.confirm.hidden = true;
  if (confirmResolve) confirmResolve(false);
  confirmResolve = null;
});

async function removeProduct() {
  if (!editingId) return;
  const ok = await askConfirm('Delete this dress?',
    `“${dom.name.value || 'This dress'}” will be removed from the website. Photos already uploaded stay in the repository.`);
  if (!ok) return;

  dom.deleteBtn.disabled = true;
  try {
    setStatus('Deleting…');
    const fresh = await readProducts();
    const list = fresh.products.filter(p => p.id !== editingId);
    await commitProducts(list, fresh.sha, `Remove: ${dom.name.value || editingId}`);
    current = { products: list, sha: null };
    setStatus('Deleted. The live site updates in about a minute.', 'ok');
    toast('Dress removed', 'success');
    closeEditor();
    await refresh();
  } catch (err) {
    showStudioError(err);
  } finally {
    dom.deleteBtn.disabled = false;
  }
}

/* ---------------------------------------------------------------- wire up */

function wire() {
  dom.gateForm.addEventListener('submit', async e => {
    e.preventDefault();
    dom.gateError.hidden = true;
    dom.connect.disabled = true;
    dom.connect.textContent = 'Checking…';

    token = dom.token.value.trim();
    repoCfg.owner = dom.owner.value.trim() || DEFAULTS.owner;
    repoCfg.repo = dom.repo.value.trim() || DEFAULTS.repo;
    repoCfg.branch = dom.branch.value.trim() || 'main';

    try {
      saveToken(token, dom.remember.checked);
      await startSession();
    } catch (err) {
      forgetToken();
      token = null;
      renderError(dom.gateError, err);
    } finally {
      dom.connect.disabled = false;
      dom.connect.textContent = 'Connect';
    }
  });

  dom.signout.addEventListener('click', () => {
    forgetToken();
    token = null;
    dom.gate.hidden = false;
    dom.studio.hidden = true;
    dom.who.hidden = true;
    dom.signout.hidden = true;
    dom.token.value = '';
    closeEditor();
  });

  dom.reload.addEventListener('click', refresh);
  dom.newBtn.addEventListener('click', () => openEditor(null));
  dom.closeEditor.addEventListener('click', closeEditor);
  dom.cancelBtn.addEventListener('click', closeEditor);
  dom.deleteBtn.addEventListener('click', removeProduct);
  dom.form.addEventListener('submit', save);

  dom.listSearch.addEventListener('input', () => {
    listQuery = dom.listSearch.value;
    renderList();
  });

  dom.confirm.addEventListener('click', e => {
    if (e.target === dom.confirm) {
      dom.confirm.hidden = true;
      if (confirmResolve) confirmResolve(false);
      confirmResolve = null;
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !dom.confirm.hidden) {
      dom.confirm.hidden = true;
      if (confirmResolve) confirmResolve(false);
      confirmResolve = null;
    }
  });
}

async function boot() {
  dom.owner.value = repoCfg.owner;
  dom.repo.value = repoCfg.repo;
  dom.branch.value = repoCfg.branch;

  try { dom.remember.checked = localStorage.getItem(KEY_REMEMBER) === '1'; } catch {}

  wire();

  const stored = loadStoredToken();
  if (!stored) return;

  token = stored;
  try {
    await startSession();
  } catch (err) {
    forgetToken();
    token = null;
    renderError(dom.gateError, err);
  }
}

boot();
