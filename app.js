'use strict';

const PORTFOLIO = [
  { id:'00', title:'Jurnal Penyesuaian Akuntansi', category:'Excel', sub:'Spreadsheet · Laporan keuangan'},
  { id:'02', title:'Tabel Perencanaan Produksi', category:'Excel', sub:'Spreadsheet · Perencanaan'},
  { id:'03', title:'Model Pengolahan Data', category:'Excel', sub:'Excel · Pengolahan data'},
  { id:'04', title:'Analisis Produksi Agregat', category:'Excel', sub:'Perencanaan · Perhitungan'},
  { id:'07', title:'Klasifikasi Buah Fuzzy Logic', category:'Coding', sub:'Pemrograman · Logika fuzzy'},
  { id:'08', title:'Rekap Data Operasional', category:'Data', sub:'Analisis data · Spreadsheet'},
  { id:'11', title:'Ringkasan Perhitungan Biaya', category:'Excel', sub:'Spreadsheet · Kalkulasi'},
  { id:'16', title:'Perhitungan Kebutuhan Produksi', category:'Data', sub:'Analisis · Perencanaan'},
  { id:'19', title:'Simulasi Perencanaan Agregat', category:'Excel', sub:'Spreadsheet · Simulasi'},
  { id:'22', title:'Laporan Data Terstruktur', category:'Excel', sub:'Data · Laporan'},
  { id:'24', title:'Analisis Hasil Perhitungan', category:'Data', sub:'Excel · Analisis'}
].map(x => ({...x, src:`assets/portfolio/p-${x.id}.webp`, kind:'portfolio'}));

const REVIEWS = [
  {id:'01', title:'“tapi makasiii ya kakkkk”', subtitle:'Cuplikan percakapan pelanggan'},
  {id:'02', title:'“Oke aman”', subtitle:'Konfirmasi hasil pengerjaan'},
  {id:'03', title:'“okee makasii kak”', subtitle:'Ucapan terima kasih'},
  {id:'04', title:'“Udah ya”', subtitle:'Konfirmasi dari pelanggan'},
  {id:'05', title:'“tampilan dilaptop udah aman ka”', subtitle:'Umpan balik mengenai hasil'},
  {id:'08', title:'“Aman bg”', subtitle:'Konfirmasi hasil diterima'},
  {id:'09', title:'Percakapan lanjutan', subtitle:'Cuplikan chat pelanggan'}
].map(x=>({...x,src:`assets/testimonials/chat-${x.id}.webp`,kind:'chat'}));
const PAYMENTS = ['00','04','05','07','11','17'].map((id,i)=>({id,title:`Bukti transaksi ${String(i+1).padStart(2,'0')}`,subtitle:'',src:`assets/testimonials/payment-${id}.webp`,kind:'payment'}));

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = $('#siteHeader');
const nav = $('#navLinks');
const toggle = $('#menuToggle');
const btt = $('#backTop');

function setMenu(open) {
  nav.classList.toggle('open',open);
  toggle.classList.toggle('is-open',open);
  toggle.setAttribute('aria-expanded',String(open));
  document.body.classList.toggle('menu-open',open);
}
toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
$$('a',nav).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);closeLightbox();}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('.nav'))setMenu(false);});
function onScroll(){header.classList.toggle('scrolled',scrollY>18);btt.classList.toggle('visible',scrollY>600);}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
btt.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduceMotion?'instant':'smooth'}));
$('#year').textContent = new Date().getFullYear();

const animObserver = ('IntersectionObserver' in window) && !reduceMotion ? new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');animObserver.unobserve(entry.target);}});
},{threshold:.08,rootMargin:'0px 0px -35px 0px'}):null;
function activateReveals(){ $$('.reveal:not(.visible)').forEach(el=>{if(animObserver)animObserver.observe(el);else el.classList.add('visible');}); }
activateReveals();

// Keep navigation position highlighted as the visitor scrolls.
const mainSections=['beranda','layanan','portofolio','testimoni','tentang','faq'];
const sectionObserver=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue; $$('.nav-link').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${e.target.id}`));}}, {rootMargin:'-30% 0px -62% 0px'}):null;
if(sectionObserver)mainSections.forEach(id=>{const el=document.getElementById(id);if(el)sectionObserver.observe(el);});

let portfolioFilter='Semua';let portfolioExpanded=false;let activeReviewType='chat';let lightboxItems=[];let lightboxIndex=0;let lightboxReturnFocus=null;
const grid=$('#portfolioGrid');const btnMore=$('#portfolioMore');
function renderPortfolio(){
  const all=PORTFOLIO.filter(item=>portfolioFilter==='Semua'||item.category===portfolioFilter);
  const visible=portfolioExpanded?all:all.slice(0,6);
  grid.innerHTML=visible.map((p,i)=>`<button type="button" class="portfolio-card reveal" style="--stagger:${(i%3)*55}ms" data-portfolio-id="${p.id}" aria-label="Buka foto ${p.title}">
      <span class="portfolio-image"><img src="${p.src}" alt="Contoh hasil ${p.title}" loading="lazy" decoding="async" /><span class="portfolio-zoom" aria-hidden="true">↗</span></span>
      <span class="portfolio-info"><span class="portfolio-tag">${p.category}</span><strong>${p.title}</strong><small>${p.sub}</small></span></button>`).join('');
  btnMore.hidden=all.length<=6;
  btnMore.innerHTML=portfolioExpanded?'Tampilkan lebih sedikit <span aria-hidden="true">↑</span>':'Lihat lebih banyak portofolio <span aria-hidden="true">↓</span>';
  activateReveals();
}
renderPortfolio();
$$('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
  portfolioFilter=btn.dataset.filter;portfolioExpanded=false;
  $$('[data-filter]').forEach(item=>{let isSelected=item===btn;item.classList.toggle('active',isSelected);item.setAttribute('aria-pressed',String(isSelected));});
  renderPortfolio();
}));
btnMore.addEventListener('click',()=>{portfolioExpanded=!portfolioExpanded;renderPortfolio();if(!portfolioExpanded)$('#portofolio').scrollIntoView({behavior:reduceMotion?'instant':'smooth'});});
grid.addEventListener('click',e=>{
  const button=e.target.closest('[data-portfolio-id]'); if(!button)return;
  const all=PORTFOLIO.filter(item=>portfolioFilter==='Semua'||item.category===portfolioFilter);
  openLightbox(all,all.findIndex(item=>item.id===button.dataset.portfolioId),button);
});

const reviewGallery=$('#reviewGallery');
function renderReviews(){
  const items=activeReviewType==='chat'?REVIEWS:PAYMENTS;
  reviewGallery.innerHTML=items.map((r,i)=>`<button class="review-card" type="button" data-review-id="${r.id}" aria-label="Perbesar ${r.title}">
    <span class="review-shot">${r.kind==='payment'?'<span class="payment-picture">':''}<img src="${r.src}" alt="${r.kind==='payment'?'Dokumentasi transaksi dengan watermark JOKI SMART dan informasi pribadi disamarkan':r.subtitle}" loading="lazy" decoding="async" />${r.kind==='payment'?'<span class="payment-watermark" aria-hidden="true">JOKI SMART</span></span>':''}<span class="review-enlarge" aria-hidden="true">↗</span></span>
    <span class="review-content"><span class="review-pill">${r.kind==='chat'?'💬 Percakapan asli':'🔒 Bukti tersensor'}</span><strong>${r.title}</strong>${r.subtitle?`<small>${r.subtitle}</small>`:''}</span></button>`).join('');
  reviewGallery.scrollLeft=0;
}
renderReviews();
$$('[data-review]').forEach(btn=>btn.addEventListener('click',()=>{activeReviewType=btn.dataset.review;$$('[data-review]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn));});renderReviews();}));
$('#reviewPrev').addEventListener('click',()=>reviewGallery.scrollBy({left:-330,behavior:reduceMotion?'instant':'smooth'}));
$('#reviewNext').addEventListener('click',()=>reviewGallery.scrollBy({left:330,behavior:reduceMotion?'instant':'smooth'}));
reviewGallery.addEventListener('click',e=>{const el=e.target.closest('[data-review-id]');if(!el)return;const items=activeReviewType==='chat'?REVIEWS:PAYMENTS;openLightbox(items,items.findIndex(item=>item.id===el.dataset.reviewId),el);});

const lightbox=$('#lightbox');
function openLightbox(items,index,returnFocus){
  lightboxItems=items;lightboxIndex=Math.max(0,index);lightboxReturnFocus=returnFocus;
  renderLightbox();lightbox.hidden=false;document.body.classList.add('lightbox-open');$('#lightboxClose').focus();
}
function renderLightbox(){
  const item=lightboxItems[lightboxIndex];if(!item)return;
  $('#lightboxImage').src=item.src;$('#lightboxImage').alt=item.title;
  $('#lightboxTitle').textContent=item.title;
  $('#lightboxLabel').textContent=item.kind==='portfolio'?'PORTOFOLIO':item.kind==='payment'?'JOKI SMART':'TESTIMONI PELANGGAN';
  $('#lightboxWatermark').hidden=item.kind!=='payment';
  $('#lightboxCount').textContent=`${lightboxIndex+1} / ${lightboxItems.length}`;
  $('#lightboxPrev').disabled=lightboxItems.length<2;
  $('#lightboxNext').disabled=lightboxItems.length<2;
}
function moveLightbox(n){if(lightbox.hidden)return;lightboxIndex=(lightboxIndex+n+lightboxItems.length)%lightboxItems.length;renderLightbox();}
function closeLightbox(){if(lightbox.hidden)return;lightbox.hidden=true;document.body.classList.remove('lightbox-open');$('#lightboxImage').removeAttribute('src');if(lightboxReturnFocus&&lightboxReturnFocus.isConnected)lightboxReturnFocus.focus();}
$('#lightboxPrev').addEventListener('click',()=>moveLightbox(-1));
$('#lightboxNext').addEventListener('click',()=>moveLightbox(1));
$('#lightboxClose').addEventListener('click',closeLightbox);
lightbox.addEventListener('click',e=>{if(e.target.dataset.close)closeLightbox();});
document.addEventListener('keydown',e=>{if(lightbox.hidden)return;if(e.key==='ArrowLeft')moveLightbox(-1);if(e.key==='ArrowRight')moveLightbox(1);});
let startX=0;
$('#lightboxImage').addEventListener('touchstart',e=>{startX=e.changedTouches[0].screenX;},{passive:true});
$('#lightboxImage').addEventListener('touchend',e=>{let dx=e.changedTouches[0].screenX-startX;if(Math.abs(dx)>45)moveLightbox(dx<0?1:-1);},{passive:true});

// Order data goes directly to the user's WhatsApp app; never stored or transmitted to a site backend.
const form=$('#orderForm');
const deadlineInput=$('#orderDeadline');
const isoDate=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
deadlineInput.min=isoDate;
function formError(msg){$('#formError').textContent=msg;$('#formError').classList.toggle('shown',!!msg);}
function validateField(input){if(input.validity.valueMissing){input.focus();return false;}return true;}
form.addEventListener('submit',e=>{
  e.preventDefault();formError('');
  const name=$('#orderName'),service=$('#orderService'),detail=$('#orderDetail');
  for(const item of [name,service,detail])if(!validateField(item)){formError('Mohon lengkapi semua kolom wajib sebelum melanjutkan.');return;}
  const clean=s=>s.trim().replace(/[\u0000-\u001F\u007F]/g,' ').slice(0,1800);
  const deadline=deadlineInput.value ? new Date(`${deadlineInput.value}T12:00:00`).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) : 'Belum ditentukan';
  const message=`Halo JokiSmart! 👋\nSaya ingin konsultasi / order.\n\n*Nama:* ${clean(name.value)}\n*Layanan:* ${clean(service.value)}\n*Deadline:* ${deadline}\n*Detail kebutuhan:*\n${clean(detail.value)}\n\nMohon info estimasi harga dan waktu pengerjaannya. Terima kasih!`;
  const url=`https://wa.me/6282285150571?text=${encodeURIComponent(message)}`;
  const popup=window.open(url,'_blank','noopener,noreferrer');
  if(!popup){ // fallback when a pop-up is blocked
    const anchor=document.createElement('a');anchor.href=url;anchor.target='_blank';anchor.rel='noopener noreferrer';anchor.click();
    formError('Jika WhatsApp tidak terbuka, izinkan pop-up untuk situs ini lalu klik kirim lagi.');
  }
});

// Only one FAQ expanded at a time.
$$('.faq-list details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.faq-list details').filter(x=>x!==d).forEach(x=>x.open=false);}));
