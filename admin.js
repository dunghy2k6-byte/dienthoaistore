const loginBtn = document.getElementById('login-btn');
const adminPassInput = document.getElementById('admin-pass');
const adminArea = document.getElementById('admin-area');
const productForm = document.getElementById('product-form');
const adminProducts = document.getElementById('admin-products');
const ordersEl = document.getElementById('orders');
const imageFile = document.getElementById('image-file');

let adminPass = null;

loginBtn.addEventListener('click', async ()=>{
  const pass = adminPassInput.value.trim(); if(!pass) return alert('Nhập mật khẩu');
  const res = await fetch('/api/admin/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({password:pass})});
  if(res.ok){ adminPass = pass; adminArea.style.display='block'; loadAdminData(); } else alert('Mật khẩu không đúng');
});

imageFile.addEventListener('change', async ()=>{
  if(!imageFile.files.length) return;
  const f = imageFile.files[0]; const fd = new FormData(); fd.append('image', f);
  const res = await fetch('/api/upload', { method:'POST', body:fd });
  const data = await res.json(); productForm.img.value = data.url; alert('Ảnh đã upload');
});

productForm.addEventListener('submit', async e=>{
  e.preventDefault(); const form = new FormData(productForm); const body = { password: adminPass, id: form.get('id'), title: form.get('title'), desc: form.get('desc'), price: Number(form.get('price')), img: form.get('img') };
  const res = await fetch('/api/products', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  if(res.ok){ alert('Đã lưu'); loadAdminData(); } else alert('Lỗi khi lưu');
});

async function loadAdminData(){
  const p = await (await fetch('/api/products')).json(); renderProducts(p);
  const o = await (await fetch('/api/orders?password='+encodeURIComponent(adminPass))).json(); renderOrders(o);
}

function renderProducts(list){ adminProducts.innerHTML = ''; list.forEach(p=>{ const el = document.createElement('div'); el.className='card'; el.style.marginBottom='10px'; el.innerHTML = `<img src="${p.img}" style="width:120px;height:120px;object-fit:cover" /><div style="display:inline-block;vertical-align:top;margin-left:8px"><div>${p.title}</div><div class="meta">${p.desc}</div><div class="price">${p.price.toLocaleString('vi-VN')}₫</div></div>`; adminProducts.appendChild(el); }); }

function renderOrders(list){ ordersEl.innerHTML=''; list.forEach(o=>{ const div = document.createElement('div'); div.style.border='1px solid #eee'; div.style.padding='8px'; div.style.marginBottom='8px'; div.innerHTML = `<div><strong>${o.name}</strong> — ${o.phone}</div><div>${o.address}</div><div>Items: ${o.items}</div><div>Total: ${Number(o.total).toLocaleString('vi-VN')}₫</div><div>${o.created_at}</div>`; ordersEl.appendChild(div); }); }
