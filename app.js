
const DEFAULT_PRODUCTS_URL = 'products.json';

const state = {
  affiliateTag: localStorage.getItem('affiliateTag') || '',
  youtubeUrl: localStorage.getItem('youtubeUrl') || 'http://www.youtube.com/@SABIDURIAANIMAL86',
  products: []
};

function readProductsFromLocalStorage() {
  const raw = localStorage.getItem('products');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

async function loadProducts() {
  const local = readProductsFromLocalStorage();
  if (local && Array.isArray(local) && local.length) {
    state.products = local;
    return;
  }
  try {
    const res = await fetch(DEFAULT_PRODUCTS_URL, {cache:'no-store'});
    if (res.ok) {
      const data = await res.json();
      state.products = Array.isArray(data) ? data : [];
    }
  } catch (e) {
    console.warn('No se pudo cargar products.json', e);
  }
}

function productToLink(p) {
  const tag = state.affiliateTag?.trim();
  // If p.asin is a URL, append tag param; if it's an ASIN, build dp link
  try {
    if (/^https?:\/\//i.test(p.asin)) {
      const url = new URL(p.asin);
      if (tag) {
        // Append tag; preserve existing params
        if (url.search) {
          url.search += (url.search.includes('?') ? '' : '?') + `&tag=${encodeURIComponent(tag)}`;
        } else {
          url.search = `?tag=${encodeURIComponent(tag)}`;
        }
      }
      return url.toString();
    }
  } catch {}
  const asin = (p.asin || '').trim();
  const base = `https://www.amazon.com/dp/${encodeURIComponent(asin || '')}`;
  return tag ? `${base}?tag=${encodeURIComponent(tag)}` : base;
}

function renderProducts(list) {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.src = p.image || 'https://placehold.co/600x600/png?text=Imagen';
    img.alt = p.title || 'Producto';
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.appendChild(img);

    const body = document.createElement('div');
    body.className = 'body';
    const title = document.createElement('div');
    title.textContent = p.title || 'Producto';
    title.style.fontWeight = '800';

    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.justifyContent = 'space-between';
    row.style.alignItems = 'center';
    const price = document.createElement('div');
    price.className = 'price';
    price.textContent = p.price ? `$${p.price}` : '—';

    const cat = document.createElement('span');
    cat.className = 'badge';
    cat.textContent = p.category || 'General';

    row.appendChild(cat);
    row.appendChild(price);

    const link = document.createElement('a');
    link.className = 'btn';
    link.href = productToLink(p);
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Ver en Amazon';

    body.appendChild(title);
    body.appendChild(row);
    body.appendChild(link);

    card.appendChild(thumb);
    card.appendChild(body);
    grid.appendChild(card);
  });

  document.getElementById('resultsCount').textContent = `${list.length} producto(s)`;
}

function uniqueCategories(items) {
  const set = new Set(items.map(p => (p.category || 'General').trim()));
  return Array.from(set).filter(Boolean).sort();
}

function populateCategories(items) {
  const sel = document.getElementById('category');
  const cats = uniqueCategories(items);
  cats.forEach(c => {
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
}

function applyFilters() {
  const q = document.getElementById('q').value.toLowerCase().trim();
  const cat = document.getElementById('category').value;
  let list = state.products;
  if (q) {
    list = list.filter(p =>
      (p.title || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  }
  if (cat) {
    list = list.filter(p => (p.category || '') === cat);
  }
  renderProducts(list);
}

async function init() {
  await loadProducts();
  populateCategories(state.products);
  renderProducts(state.products);

  // Affiliate notice
  const aff = state.affiliateTag?.trim();
  if (!aff) {
    const n = document.getElementById('affiliateNotice');
    n.textContent = 'Consejo: añade tu etiqueta de afiliado en Administrar → Configuración. Así, todos los enlaces incluirán tu ?tag=.';
    n.style.display = 'block';
  }

  // YouTube button link
  const y = localStorage.getItem('youtubeUrl') || 'http://www.youtube.com/@SABIDURIAANIMAL86';
  const yBtn = document.getElementById('youtubeBtn');
  yBtn.href = y;

  document.getElementById('q').addEventListener('input', applyFilters);
  document.getElementById('category').addEventListener('change', applyFilters);
}

init();
