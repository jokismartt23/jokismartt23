'use strict';
(() => {
  const $ = (q, scope = document) => scope.querySelector(q);
  const all = (q, scope = document) => [...scope.querySelectorAll(q)];
  const reduce = () => document.documentElement.classList.contains('still');
  const nav = $('#navigation');
  const menu = $('#menuToggle');
  const topbar = $('#siteHeader');
  const navLinks = all('a', nav);
  const sections = navLinks.map(a => $(a.hash));
  const mobile = matchMedia('(max-width: 899px)');
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && (!nav.contains(e.target) || e.target.closest('a'))) toggleMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!topbar.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => toggleMenu(false));

  let updating = false;
  function highlight() {
    const cut = topbar.offsetHeight + 24;
    const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= cut);
    const inForm = $('#konsultasi').getBoundingClientRect().top <= cut;
    navLinks.forEach((a, i) => {
      if (i === active && !inForm) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    topbar.classList.toggle('scrolled', window.scrollY > 5);
    updating = false;
  }
  function updateNav() {
    if (updating) return;
    updating = true;
    requestAnimationFrame(highlight);
  }
  window.addEventListener('scroll', updateNav, {passive:true});
  window.addEventListener('resize', updateNav);
  highlight();

  const offerings = {
    excel: ['Excel & analisis data', 'Kami bantu cek rumus, olah tabel, dan susun grafik atau dashboard. Kirim contoh data serta hasil yang ingin kamu tampilkan.'],
    code: ['Pemrograman & coding', 'Bahas logika program, perbaiki error Python, atau kembangkan fitur web. Sertakan potongan kode dan pesan error jika ada.'],
    accounting: ['Akuntansi & laporan keuangan', 'Mulai dari jurnal umum, buku besar, dan neraca saldo hingga pengecekan laporan. Siapkan data transaksi dan format dari dosen.'],
    technical: ['Proyek teknik & politeknik', 'Kami bantu mengolah data eksperimen, memeriksa perhitungan, dan membahas simulasi dasar. Sertakan satuan dan ketentuan proyek.'],
    paper: ['Makalah, laporan & persiapan ujian', 'Kami bantu menyusun kerangka, meninjau draf, dan merapikan format. Untuk persiapan ujian, kamu juga bisa membahas materi dan latihan soal.']
  };
  const choices = all('[data-service]');
  const detail = $('#serviceDetail');
  let selected;
  function selectService(button) {
    if (!button || button === selected) return;
    const first = !selected;
    selected = button;
    choices.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const [title, explanation] = offerings[button.dataset.service];
    $('h3', detail).textContent = title;
    $('p', detail).textContent = explanation;
    detail.hidden = false;
    if (!first) {
      revealItems([$('.service-copy', detail)]);
      detail.dispatchEvent(new CustomEvent('change3d', {detail:button.dataset.service}));
    }
    updateNav();
  }
  choices.forEach(b => b.addEventListener('click', () => {
    selectService(b);
    const bounds = detail.getBoundingClientRect();
    if (bounds.bottom > window.innerHeight && bounds.top > window.innerHeight * .46) {
      const offset = Math.min($('#layanan').getBoundingClientRect().top - topbar.offsetHeight,
        bounds.top - window.innerHeight * .22);
      if (offset > 0) window.scrollBy({top:offset});
    }
  }));
  all('[data-open]').forEach(a=>a.addEventListener('click',()=>{
    selectService(choices.find(b=>b.dataset.service===a.dataset.open));
  }));
  selectService(choices[0]);
  $('#choose').addEventListener('click', () => {
    if (selected) {
      $('#orderService').value = selected.dataset.service;
      $('#orderService').dispatchEvent(new Event('change'));
    }
  });

  // Keep all portfolio images in the document so the filter and viewer share one source.
  const works = all('.work');
  const filters = all('[data-filter]');
  const showAll = $('#showAll');
  let filter = 'all';
  let expanded = false;
  function revealItems(items) {
    if (reduce() || !Element.prototype.animate) return;
    items.forEach((item, index) => item.animate(
      [{opacity:.28,transform:'translateY(9px)'},{opacity:1,transform:'none'}],
      {duration:330,delay:index * 41,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}
    ));
  }
  function displayWorks() {
    const matched = works.filter(w => filter === 'all' || w.dataset.category === filter);
    const shown = expanded ? matched : matched.slice(0,4);
    works.forEach(w => w.hidden = !shown.includes(w));
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    showAll.hidden = matched.length <= 4;
    showAll.setAttribute('aria-expanded', String(expanded));
    $('span', showAll).textContent = expanded ? 'Tampilkan lebih sedikit' : 'Lihat semua karya';
    $('#filterStatus').textContent = shown.length + ' dari ' + matched.length + ' pekerjaan ditampilkan.';
    revealItems(expanded ? shown.slice(4) : shown);
    updateNav();
  }
  filters.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.filter === filter) return;
    expanded = false;
    filter = b.dataset.filter;
    displayWorks();
  }));
  showAll.addEventListener('click', () => {
    expanded = !expanded;
    displayWorks();
    if (expanded) works[4].focus({preventScroll:true});
    else $('#pekerjaan').scrollIntoView({block:'start'});
  });

  const recordTabs = all('[data-record]');
  const docs = all('.evidence');
  recordTabs.forEach(tab => tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-pressed') === 'true') return;
    recordTabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    docs.forEach(item => item.hidden = item.dataset.gallery !== tab.dataset.record);
    $('#paymentNote').hidden = tab.dataset.record !== 'payment';
    revealItems(docs.filter(item => !item.hidden));
    updateNav();
  }));

  const viewer = $('#lightbox');
  let prior = null;
  let sequence = [];
  let pos = 0;
  function displayImage(index) {
    pos = (index + sequence.length) % sequence.length;
    const button = sequence[pos];
    const img = $('img', button);
    $('#lightboxTitle').textContent = button.dataset.title;
    $('#lightboxImage').src = img.src;
    $('#lightboxImage').alt = img.alt;
    $('#lightboxDirect').href = img.src;
    $('#position').textContent = (pos+1) + ' / ' + sequence.length;
  }
  all('[data-gallery]').forEach(button => button.addEventListener('click', () => {
    prior = button;
    const type = button.dataset.gallery;
    sequence = type === 'work'
      ? works.filter(w => filter === 'all' || w.dataset.category === filter)
      : docs.filter(d => d.dataset.gallery === type);
    displayImage(sequence.indexOf(button));
    viewer.showModal();
  }));
  $('#lightboxClose').addEventListener('click', () => viewer.close());
  $('#previous').addEventListener('click', () => displayImage(pos-1));
  $('#next').addEventListener('click', () => displayImage(pos+1));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') displayImage(pos+1);
    if (e.key === 'ArrowLeft') displayImage(pos-1);
  });
  viewer.addEventListener('click', e => { if(e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => prior?.focus({preventScroll:true}));
  let swipe;
  const picture = $('.picture');
  picture.addEventListener('touchstart', e => {
    swipe = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  picture.addEventListener('touchend', e => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - swipe.clientX;
    const dy = e.changedTouches[0].clientY - swipe.clientY;
    if (Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.5) displayImage(pos - Math.sign(dx));
    swipe = null;
  }, {passive:true});

  // The native GET form opens WhatsApp with just one formatted text field.
  const form = $('#orderForm');
  const name = $('#orderName');
  const service = $('#orderService');
  const info = $('#orderDetails');
  const date = $('#orderDeadline');
  const examples = {
    excel: info.placeholder,
    code: 'Misalnya, saya perlu bantuan mencari penyebab error pada program Python.',
    accounting: 'Misalnya, saya ingin memeriksa selisih pada neraca saldo.',
    technical: 'Misalnya, saya perlu bantuan menyusun tabel rencana produksi bulanan.',
    paper: 'Misalnya, saya ingin merapikan daftar isi dan format laporan praktikum.',
    other: 'Jelaskan tugas, format yang diminta, dan bagian yang perlu dibantu.'
  };
  service.addEventListener('change', () => {
    info.placeholder = examples[service.value] || examples.other;
  });
  function today() {
    const now = new Date();
    date.min = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  }
  today();
  date.addEventListener('focus', today);
  [name, info].forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
  form.addEventListener('submit', event => {
    today();
    name.setCustomValidity(name.value.trim() ? '' : 'Masukkan nama panggilanmu.');
    info.setCustomValidity(info.value.trim().length >= 15 ? '' : 'Tuliskan sedikitnya 15 karakter tentang tugasmu.');
    if (!form.reportValidity()) {
      event.preventDefault();
      return;
    }
    $('#messageBody').value = [
      'Halo Joki Smart, saya ingin konsultasi tugas.', '',
      'Nama: ' + name.value.trim(),
      'Layanan: ' + service.selectedOptions[0].textContent,
      'Tenggat: ' + (date.value ? date.value.split('-').reverse().join('/') : 'Belum ditentukan'),
      '', 'Detail tugas:', info.value.trim(), '',
      'Mohon info ketersediaan dan estimasi biaya. Terima kasih.'
    ].join('\n');
  });
  $('#currentYear').textContent = new Date().getFullYear();
})();
