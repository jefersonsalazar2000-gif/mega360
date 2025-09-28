
const $ = (s)=>document.querySelector(s);
const $$ = (s)=>document.querySelectorAll(s);

function getProducts(){ try{ return JSON.parse(localStorage.getItem('products')||'[]'); }catch{return []} }
function setProducts(p){ localStorage.setItem('products', JSON.stringify(p)); }
function getConfig(){ return { affiliateTag: localStorage.getItem('affiliateTag')||'', youtubeUrl: localStorage.getItem('youtubeUrl')||'' }; }

function renderTable(){
  const tbody = $('#productsTable tbody');
  tbody.innerHTML = '';
  const products = getProducts();
  products.forEach((p, idx)=>{
    const tpl = document.querySelector('#rowTemplate');
    const row = tpl.content.firstElementChild.cloneNode(true);
    row.dataset.index = idx;
    row.querySelector('img').src = p.image || 'https://placehold.co/128/png?text=Img';
    row.querySelector('.title').textContent = p.title || '';
    row.querySelector('.category').textContent = p.category || '';
    row.querySelector('.price').textContent = p.price || '';
    row.querySelector('.asin').textContent = p.asin || '';

    row.querySelector('.delete').addEventListener('click', ()=>{
      const arr = getProducts();
      arr.splice(idx,1);
      setProducts(arr);
      renderTable();
    });

    row.querySelector('.editImage').addEventListener('click', ()=>{
      const picker = $('#imagePicker');
      picker.onchange = (e)=>{
        const file = e.target.files[0];
        if (!file) return;
        const fr = new FileReader();
        fr.onload = ()=>{
          const arr = getProducts();
          arr[idx].image = fr.result; // base64
          setProducts(arr);
          renderTable();
        };
        fr.readAsDataURL(file);
        picker.value = '';
      };
      picker.click();
    });

    // Save on blur
    ['title','category','price','asin'].forEach(cls=>{
      row.querySelector('.'+cls).addEventListener('blur', (ev)=>{
        const arr = getProducts();
        const i = Number(row.dataset.index);
        if (!arr[i]) return;
        arr[i][cls] = ev.currentTarget.textContent.trim();
        setProducts(arr);
      });
    });

    tbody.appendChild(row);
  });
}

function addProduct(){
  const arr = getProducts();
  arr.unshift({
    title:'Nuevo producto',
    category:'General',
    price:'',
    asin:'',
    image:''
  });
  setProducts(arr);
  renderTable();
}

function importProductsFromFile(file){
  const fr = new FileReader();
  fr.onload = ()=>{
    try {
      const data = JSON.parse(fr.result);
      if (Array.isArray(data)) {
        setProducts(data);
        renderTable();
        alert('Productos importados.');
      } else {
        alert('El JSON debe ser un array de productos.');
      }
    } catch(e){
      alert('Archivo JSON inválido.');
    }
  };
  fr.readAsText(file);
}

function exportProducts(){
  const data = JSON.stringify(getProducts(), null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'products.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

function loadDefaultsIfEmpty(){
  const existing = getProducts();
  if (existing.length) return;
  // Seed with a few starter items
  const seed = [
    { title:'Cama ortopédica para perro grande', category:'Perros', price:'69.99', asin:'B08N5WRWNW', image:'https://placehold.co/600x600/png?text=Perro+Cama' },
    { title:'Rascador de gato con torre', category:'Gatos', price:'49.90', asin:'B07P9B3WZK', image:'https://placehold.co/600x600/png?text=Gato+Rascador' },
    { title:'Juguete interactivo para perro', category:'Perros', price:'19.99', asin:'B07ZQSCMBQ', image:'https://placehold.co/600x600/png?text=Juguete+Perro' },
    { title:'Fuente de agua para gatos', category:'Gatos', price:'25.50', asin:'B08CYQZ6R2', image:'https://placehold.co/600x600/png?text=Fuente+Gatos' },
    { title:'Arnés reflectante talla L', category:'Perros', price:'23.95', asin:'B01M2B9QVN', image:'https://placehold.co/600x600/png?text=Arnes+Perro' },
    { title:'Caja de arena cubierta', category:'Gatos', price:'39.95', asin:'B004N1DTCI', image:'https://placehold.co/600x600/png?text=Caja+Arena' }
  ];
  setProducts(seed);
}

function init(){
  // Config
  const {affiliateTag, youtubeUrl} = getConfig();
  $('#affiliateTag').value = affiliateTag;
  $('#youtubeUrl').value = youtubeUrl;

  $('#saveConfig').addEventListener('click', ()=>{
    localStorage.setItem('affiliateTag', $('#affiliateTag').value.trim());
    localStorage.setItem('youtubeUrl', $('#youtubeUrl').value.trim());
    alert('Configuración guardada.');
  });

  $('#addProduct').addEventListener('click', addProduct);
  $('#importProducts').addEventListener('click', ()=> $('#fileInput').click());
  $('#exportProducts').addEventListener('click', exportProducts);
  $('#fileInput').addEventListener('change', (e)=>{
    const f = e.target.files[0];
    if (f) importProductsFromFile(f);
    e.target.value = '';
  });

  loadDefaultsIfEmpty();
  renderTable();
}

init();
