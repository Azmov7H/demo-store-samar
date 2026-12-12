/* سَمَر — store logic */
const PRODUCTS = [
  { id:'ethiopia', name:'إثيوبيا يرقاتشيف', notes:'ياسمين · خوخ · شاي أسود', roast:'فاتح', price:220, img:'assets/img/p1.jpg', badge:'تحميص فاتح' },
  { id:'brazil',   name:'البرازيل سيرادو',   notes:'شوكولاتة داكنة · بندق · كراميل', roast:'غامق', price:180, img:'assets/img/p2.jpg', badge:'الأكثر طلباً' },
  { id:'yemen',    name:'اليمن حرازي',       notes:'كاكاو · تمر · قرفة', roast:'وسط', price:260, img:'assets/img/p3.jpg', badge:'كمية محدودة' },
  { id:'house',    name:'خلطة البيت',        notes:'عسل · برتقال · لوز', roast:'وسط', price:190, img:'assets/img/p4.jpg', badge:'' }
];
const CUR = 'ج.م';
const KEY = 'samar_cart_v1';
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const money = n => `${n.toLocaleString('en-US')} ${CUR}`;

/* ---------- cart ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ cart = []; }
const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
const count = () => cart.reduce((s,i)=>s+i.q,0);
const total = () => cart.reduce((s,i)=>s+i.q*i.price,0);

function addToCart(id, qty=1, grind='حبوب كاملة'){
  const p = PRODUCTS.find(x=>x.id===id); if(!p) return;
  const line = cart.find(i=>i.id===id && i.grind===grind);
  if(line) line.q += qty; else cart.push({id, q:qty, grind, name:p.name, price:p.price, img:p.img});
  save(); paint(); openCart(); toast(`تمت إضافة ${p.name}`);
}

function paint(){
  $$('[data-cart-count]').forEach(el=>{
    el.textContent = count();
    if(el.classList.contains('cartbtn__n')) el.classList.toggle('on', count()>0);
  });
  const body = $('#drawerBody'); if(!body) return;
  if(!cart.length){
    body.innerHTML = `<p class="drawer__empty">السلة فاضية.<br>ابدأ من <a href="shop.html" style="text-decoration:underline">رفّ القهوة</a>.</p>`;
  } else {
    body.innerHTML = cart.map((i,ix)=>`
      <div class="ci">
        <img class="ci__img" src="${i.img}" alt="">
        <div class="ci__main">
          <p class="ci__name">${i.name}</p>
          <p class="ci__meta">${i.grind} · 250 جم</p>
          <div class="ci__row">
            <div class="qty">
              <button data-dec="${ix}" aria-label="تقليل">−</button><span>${i.q}</span><button data-inc="${ix}" aria-label="زيادة">+</button>
            </div>
            <span class="ci__price">${money(i.q*i.price)}</span>
          </div>
          <button class="ci__rm" data-rm="${ix}">إزالة</button>
        </div>
      </div>`).join('');
  }
  const t = $('#cartTotal'); if(t) t.textContent = money(total());
  const c = $('.drawer__n'); if(c) c.textContent = count();
}

/* ---------- drawer ---------- */
function openCart(){
  const d=$('#drawer'), o=$('#overlay');
  if(!d) return;
  d.classList.add('open'); d.setAttribute('aria-hidden','false');
  if(o){ o.hidden=false; requestAnimationFrame(()=>o.classList.add('on')); }
  document.body.style.overflow='hidden';
}
function closeCart(){
  const d=$('#drawer'), o=$('#overlay');
  if(!d) return;
  d.classList.remove('open'); d.setAttribute('aria-hidden','true');
  if(o){ o.classList.remove('on'); setTimeout(()=>o.hidden=true, 450); }
  document.body.style.overflow='';
}

/* ---------- toast ---------- */
let tTimer;
function toast(msg){
  const t=$('#toast'); if(!t) return;
  t.textContent=msg; t.classList.add('on');
  clearTimeout(tTimer); tTimer=setTimeout(()=>t.classList.remove('on'), 2400);
}

/* ---------- product grid ---------- */
function card(p){
  return `<article class="card reveal">
    <a class="card__media" href="product.html?p=${p.id}" aria-label="${p.name}">
      ${p.badge?`<span class="card__badge">${p.badge}</span>`:''}
      <img src="${p.img}" alt="${p.name}" loading="lazy">
    </a>
    <div class="card__body">
      <a href="product.html?p=${p.id}"><h3 class="card__name">${p.name}</h3></a>
      <p class="card__notes">${p.notes}</p>
      <div class="card__foot">
        <span class="card__price">${money(p.price)}</span>
        <button class="card__add" data-add="${p.id}" aria-label="أضف ${p.name} للسلة">+</button>
      </div>
    </div>
  </article>`;
}
const grid = $('#productGrid');
if(grid) grid.innerHTML = PRODUCTS.map(card).join('');

/* ---------- global listeners ---------- */
document.addEventListener('click', e=>{
  const add = e.target.closest('[data-add]');
  if(add){ e.preventDefault(); addToCart(add.dataset.add); return; }
  if(e.target.closest('[data-cart-open]')){ e.preventDefault(); openCart(); return; }
  if(e.target.closest('[data-cart-close]') || e.target.id==='overlay'){ closeCart(); return; }
  const inc=e.target.closest('[data-inc]'), dec=e.target.closest('[data-dec]'), rm=e.target.closest('[data-rm]');
  if(inc){ cart[+inc.dataset.inc].q++; save(); paint(); }
  if(dec){ const i=+dec.dataset.dec; cart[i].q--; if(cart[i].q<1) cart.splice(i,1); save(); paint(); }
  if(rm){ cart.splice(+rm.dataset.rm,1); save(); paint(); }
});
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeCart(); });

/* ---------- nav ---------- */
const nav=$('#nav');
const onScroll=()=>{ if(nav) nav.classList.toggle('scrolled', window.scrollY>24); };
addEventListener('scroll', onScroll, {passive:true}); onScroll();

const burger=$('#burger'), menu=$('#menu');
if(burger&&menu){
  burger.addEventListener('click', ()=>{
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
  });
  $$('#menu a').forEach(a=>a.addEventListener('click',()=>{ menu.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }));
}

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es=>{
  es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
},{threshold:.12, rootMargin:'0px 0px -8% 0px'});
$$('.reveal').forEach((el,i)=>{ el.style.transitionDelay = `${Math.min(i%4,3)*70}ms`; io.observe(el); });

/* ---------- roast dial ---------- */
const ROAST=[
  {t:'فاتح', d:'حمضية واضحة وحلاوة خفيفة. بيتحضّر best كـ V60 أو كيمكس، وطعمه أقرب للفاكهة والشاي.', n:['ياسمين','خوخ','برتقال'], w:'34%'},
  {t:'وسط', d:'حلاوة متوازنة مع حمضية خفيفة. مناسب لكل أدوات التحضير تقريباً، ومنه بنطلع الـ espresso اليومي.', n:['كراميل','لوز','عسل'], w:'64%'},
  {t:'غامق', d:'جسم تقيل وشوكولاتة داكنة، وحلاوة أقل. الاختيار الصح مع الحليب أو الفرنش برس.', n:['كاكاو','بندق','مولاس'], w:'92%'}
];
const rr=$('#roastRange');
if(rr){
  const up=()=>{
    const r=ROAST[+rr.value];
    $('#dialTitle').textContent=r.t;
    $('#dialText').textContent=r.d;
    $('#dialNotes').innerHTML=r.n.map(x=>`<li>${x}</li>`).join('');
    $('#dialFill').style.width=r.w;
  };
  rr.addEventListener('input',up); up();
}

/* ---------- checkout (demo) ---------- */
const co=$('#checkoutBtn');
if(co) co.addEventListener('click',()=>{
  if(!cart.length){ toast('السلة فاضية'); return; }
  const body=$('#drawerBody');
  const ref='SM-'+Math.floor(100000+Math.random()*899999);
  body.innerHTML=`
    <div style="padding:34px 4px;text-align:center">
      <div style="width:54px;height:54px;border:1px solid var(--ink);border-radius:50%;display:grid;place-items:center;margin:0 auto 18px;font-size:22px">✓</div>
      <h4 style="font-family:'Markazi Text',serif;font-size:26px;margin:0 0 8px">تم استلام طلبك</h4>
      <p style="font-size:13.5px;color:var(--muted);line-height:1.9">رقم الطلب <span dir="ltr" style="font-weight:500">${ref}</span><br>
      هنبعتلك تأكيد على الإيميل، والتحميص بيبدأ بكرة الصبح.</p>
      <p style="font-size:11.5px;color:var(--muted);margin-top:18px;border-top:1px solid var(--line);padding-top:14px">نسخة تجريبية — مفيش دفع حقيقي ومفيش شحن.</p>
    </div>`;
  cart=[]; save(); paint(); toast('تم إنشاء الطلب (تجريبي)');
});
