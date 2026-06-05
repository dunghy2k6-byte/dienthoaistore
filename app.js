// Frontend using backend API + localStorage for cart
const productsEl = document.getElementById('products');
const cartBtn = document.getElementById('cart-btn');
const cartEl = document.getElementById('cart');
const closeCart = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const searchInput = document.getElementById('search');

const modal = document.getElementById('product-modal');
const modalImage = document.getElementById('modal-image');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalPrice = document.getElementById('modal-price');
const modalQty = document.getElementById('modal-qty');
const modalColorPicker = document.getElementById('modal-color-picker');
const modalColor = document.getElementById('modal-color');
const modalAdd = document.getElementById('modal-add');

const checkoutModal = document.getElementById('checkout-modal');
const checkoutForm = document.getElementById('checkout-form');
const checkoutSummary = document.querySelector('.checkout-summary');
const checkoutCouponInput = document.getElementById('checkout-coupon');
const applyCouponBtn = document.getElementById('apply-coupon');
const heroPromoImg = document.getElementById('hero-promo-img');
const heroTitle = document.querySelector('.hero-copy h2');
const heroText = document.querySelector('.hero-copy p');

const COLORS = [
  { id:'Black', label:'Đen', filter:'none', bg:'#0d0d0d' },
  { id:'Silver', label:'Bạc', filter:'grayscale(1) brightness(1.25) contrast(1.08)', bg:'#c4c4c4' },
  { id:'Gold', label:'Vàng', filter:'sepia(0.55) saturate(1.4) hue-rotate(15deg) brightness(1.05)', bg:'#d4b26a' },
  { id:'Rose', label:'Hồng', filter:'sepia(0.4) saturate(1.6) hue-rotate(-15deg) brightness(1.05)', bg:'#d89ea1' }
];
let PRODUCTS = [];

function formatVND(n){return n.toLocaleString('vi-VN') + '₫'}

async function loadProducts(){
  const res = await fetch('/api/products'); PRODUCTS = await res.json(); renderProducts(PRODUCTS); updateHeroPromo(); populateColorOptions();
}

function populateColorOptions(){
  modalColorPicker.innerHTML = COLORS.map(color => `
    <button type="button" class="color-swatch" data-color="${color.id}" aria-label="Màu ${color.label}" style="background:${color.bg}"></button>
  `).join('');
  setModalColor('Black');
}

function setModalColor(colorId){
  const color = COLORS.find(c => c.id === colorId) || COLORS[0];
  modalColor.value = color.id;
  modalImage.style.filter = color.filter;
  modalColorPicker.querySelectorAll('.color-swatch').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.color === color.id);
  });
}

function updateHeroPromo(){
  const promo = PRODUCTS.find(x=>x.id==='p17');
  if(promo){
    heroPromoImg.src = promo.img;
    heroPromoImg.alt = promo.title;
    heroTitle.textContent = promo.title;
    heroText.textContent = promo.desc;
  } else {
    heroPromoImg.src = 'https://images.unsplash.com/photo-1512499617640-c2f999fe5d8f?auto=format&fit=crop&w=900&q=80';
    heroPromoImg.alt = 'Promo product';
  }
}

function renderProducts(list){
  productsEl.innerHTML = '';
  list.forEach(p => {
    const el = document.createElement('div'); el.className = 'card';
    el.innerHTML = `
      <img src="${p.img}" alt="${p.title}" />
      <h4>${p.title}</h4>
      <div class="meta">${p.desc}</div>
      <div class="price">${formatVND(p.price)}</div>
      <div class="actions">
        <button data-id="${p.id}" class="secondary view">Xem chi tiết</button>
        <button data-id="${p.id}" class="primary add">Chọn màu</button>
      </div>`;
    productsEl.appendChild(el);
  });
}

function getCart(){ return JSON.parse(localStorage.getItem('cart')||'{}'); }
function saveCart(cart){ localStorage.setItem('cart', JSON.stringify(cart)); }

function updateCartUI(){
  const cart = getCart(); const keys = Object.keys(cart); cartItemsEl.innerHTML = '';
  let total = 0, count = 0;
  keys.forEach(key=>{
    const [id,color='Black'] = key.split('|');
    const p = PRODUCTS.find(x=>x.id===id) || {title:'(unknown)', price:0, img:''};
    const qty = cart[key]; total += p.price * qty; count += qty;
    const node = document.createElement('div'); node.className='cart-item';
    node.innerHTML = `
      <img src="${p.img}" />
      <div style="flex:1">
        <div>${p.title}</div>
        <div class="meta">${color} · ${formatVND(p.price)} × ${qty}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button data-id="${key}" class="qty-plus">+</button>
        <button data-id="${key}" class="qty-minus">−</button>
        <button data-id="${key}" class="remove">x</button>
      </div>`;
    cartItemsEl.appendChild(node);
  });
  cartCount.textContent = count; cartTotal.textContent = formatVND(total);
  const cartPromoEl = document.getElementById('cart-promo');
  const promos = getCheckoutPromos(cart, total);
  if(promos.length){
    cartPromoEl.innerHTML = `<strong>Ưu đãi áp dụng:</strong><ul>${promos.map(item=>`<li>${item}</li>`).join('')}</ul>`;
  } else {
    cartPromoEl.innerHTML = '';
  }
}

function addToCart(id, qty=1, color='Black'){ const cart = getCart(); const key = `${id}|${color}`; cart[key] = (cart[key]||0) + qty; saveCart(cart); updateCartUI(); }
function removeFromCart(key){ const cart=getCart(); delete cart[key]; saveCart(cart); updateCartUI(); }
function changeQty(key, delta){ const cart=getCart(); cart[key] = Math.max(0,(cart[key]||0)+delta); if(cart[key]===0) delete cart[key]; saveCart(cart); updateCartUI(); }

document.addEventListener('click', e=>{
  if(e.target.matches('.add')) openModal(e.target.dataset.id);
  if(e.target.matches('.view')) openModal(e.target.dataset.id);
  if(e.target.matches('.color-swatch')) setModalColor(e.target.dataset.color);
  if(e.target===cartBtn) cartEl.classList.add('show');
  if(e.target===closeCart) cartEl.classList.remove('show');
  if(e.target.matches('.qty-plus')) changeQty(e.target.dataset.id,1);
  if(e.target.matches('.qty-minus')) changeQty(e.target.dataset.id,-1);
  if(e.target.matches('.remove')) removeFromCart(e.target.dataset.id);
  if(e.target===checkoutBtn){ openCheckout(); }
  if(e.target.classList.contains('modal-close')) closeAllModals();
});

modalAdd.addEventListener('click',()=>{ const id = modal.dataset.id; const qty = parseInt(modalQty.value)||1; const color = modalColor.value || 'Black'; addToCart(id, qty, color); closeAllModals(); cartEl.classList.add('show'); });

searchInput.addEventListener('input', ()=>{ const q = searchInput.value.trim().toLowerCase(); renderProducts(PRODUCTS.filter(p=>p.title.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q))); });

function openModal(id){ const p = PRODUCTS.find(x=>x.id===id); if(!p) return; modal.dataset.id = id; modalImage.src = p.img; modalTitle.textContent = p.title; modalDesc.textContent = p.desc; modalPrice.textContent = formatVND(p.price); modalQty.value = 1; setModalColor('Black'); modal.setAttribute('aria-hidden','false'); }

function closeAllModals(){ modal.setAttribute('aria-hidden','true'); checkoutModal.setAttribute('aria-hidden','true'); }

function getCheckoutPromos(cart, total){ const promos = [];
  if(Object.keys(cart).length > 0){
    promos.push('Tặng ốp lưng cho mỗi sản phẩm');
    promos.push('Tặng sạc nhanh chính hãng cho mỗi sản phẩm');
  }
  const hasP17 = Object.keys(cart).some(key => key.startsWith('p17|'));
  if(hasP17){ promos.push('Tặng tai nghe không dây cao cấp'); }
  return promos;
}

function getCouponDiscount(total, code){ if(!code) return 0; return code.trim().toUpperCase() === 'VIPPHONE' ? 500000 : 0; }

function renderCheckoutSummary(cart, couponCode){ const keys = Object.keys(cart); let total = 0; let html = '<div class="checkout-card"><strong>Chi tiết đơn hàng</strong><ul>';
  keys.forEach(key=>{ const [id,color='Black'] = key.split('|'); const p=PRODUCTS.find(x=>x.id===id)||{title:'(unknown)',price:0}; const q=cart[key]; total += p.price*q; html += `<li>${p.title} (${color}) × ${q} — ${formatVND(p.price*q)}</li>`; });
  html += `</ul><div class="checkout-total">Tạm tính: ${formatVND(total)}</div>`;
  const discount = getCouponDiscount(total, couponCode);
  const couponText = couponCode ? couponCode.trim().toUpperCase() : '';
  if(couponText){
    if(discount){
      html += `<div class="checkout-note">Mã giảm giá: ${couponText}</div>`;
      html += `<div class="checkout-total">Giảm giá VIPPHONE: -${formatVND(discount)}</div><div class="checkout-total">Thanh toán sau giảm: ${formatVND(total-discount)}</div>`;
    } else {
      html += `<div class="checkout-note invalid">Mã giảm giá không hợp lệ</div>`;
    }
  }
  html += '</div>';
  const promos = getCheckoutPromos(cart, total);
  if(promos.length){ html += '<div class="checkout-promo"><strong>Ưu đãi áp dụng</strong><ul>'; promos.forEach(item=>{ html += `<li>${item}</li>`; }); html += '</ul></div>'; }
  checkoutSummary.innerHTML = html;
  return { total, discount };
}

function openCheckout(){ const cart = getCart(); const keys = Object.keys(cart); if(keys.length===0){ alert('Giỏ hàng rỗng'); return; }
  renderCheckoutSummary(cart, checkoutCouponInput.value);
  checkoutModal.setAttribute('aria-hidden','false');
}

checkoutForm.addEventListener('submit', async e=>{
  e.preventDefault();
  const form = new FormData(checkoutForm); const name = form.get('name'); const address = form.get('address'); const phone = form.get('phone'); const coupon = form.get('coupon');
  const cart = getCart(); const items = Object.keys(cart).map(key => {
    const [id,color='Black'] = key.split('|');
    return { id, color, qty: cart[key] };
  });
  let total = 0; Object.keys(cart).forEach(key=>{ const [id] = key.split('|'); const p=PRODUCTS.find(x=>x.id===id)||{price:0}; total += p.price * cart[key]; });
  const discount = getCouponDiscount(total, coupon);
  const finalTotal = Math.max(0, total - discount);
  const res = await fetch('/api/orders', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ name, address, phone, items, total: finalTotal, coupon: coupon ? coupon.trim().toUpperCase() : '' }) });
  if (res.ok){ localStorage.removeItem('cart'); updateCartUI(); closeAllModals(); cartEl.classList.remove('show'); alert('Cảm ơn ' + name + '! Đơn hàng đã gửi.'); } else { alert('Lỗi khi tạo đơn hàng'); }
});

applyCouponBtn.addEventListener('click', ()=>{
  const cart = getCart(); if(Object.keys(cart).length===0){ alert('Giỏ hàng rỗng'); return; }
  renderCheckoutSummary(cart, checkoutCouponInput.value);
  const valid = getCouponDiscount(0, checkoutCouponInput.value) > 0;
  if(valid){ alert('Mã VIPPHONE đã áp dụng giảm 500.000đ'); } else { alert('Mã giảm giá không hợp lệ'); }
});

document.getElementById('hero-button').addEventListener('click', () => {
  openModal('p17');
});

// Init
loadProducts().then(()=>updateCartUI());
