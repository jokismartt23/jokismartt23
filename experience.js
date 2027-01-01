'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const page = document.documentElement;
  const still = () => page.classList.contains('still');
  const all = selector => [...document.querySelectorAll(selector)];
  const services = all('[data-service]');
  const ids = ['mascot',...services.map(b=>b.dataset.service)];
  const names = ['Maskot Joki Smart',...services.map(b=>b.textContent.trim())];
  const detail = $('serviceDetail');
  const dialog = $('worldView');
  const desk = new ModelStage($('deskViewer'));
  const viewer = new ModelStage($('worldModel'),true);
  let inView=false, current=0;
  const selection=()=>services.find(b=>b.getAttribute('aria-pressed')==='true').dataset.service;

  function updateDesk(){
    const id=selection();
    const visible=inView && !dialog.open;
    desk.enable(visible);
    if(visible && desk.id!==id)desk.show(id,'Miniatur 3D '+names[ids.indexOf(id)]);
  }
  const watch=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    updateDesk();
  },{rootMargin:'0px 0px 10px'});
  watch.observe($('deskViewer'));
  detail.addEventListener('change3d',updateDesk);
  $('resetDesk').addEventListener('click',()=>desk.home());

  function travel(i){
    current=(i+ids.length)%ids.length;
    $('worldName').textContent=names[current];
    $('worldGo').textContent=current ? 'Pilih layanan' : 'Lihat layanan';
    $('worldGo').setAttribute('aria-label',current ? 'Pilih layanan '+names[current] : 'Lihat layanan');
    viewer.show(ids[current],names[current]+' dalam 3D');
  }
  function open(id) {
    dialog.showModal();
    desk.enable(false);
    viewer.enable(true);
    travel(ids.indexOf(id));
  }
  $('openMascot').addEventListener('click',()=>open('mascot'));
  $('expandDesk').addEventListener('click',()=>open(selection()));
  $('worldClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    viewer.enable(false);
    updateDesk();
  });
  $('worldPrev').addEventListener('click',()=>travel(current-1));
  $('worldNext').addEventListener('click',()=>travel(current+1));
  $('worldReset').addEventListener('click',()=>viewer.home());
  $('zoomOut').addEventListener('click',()=>viewer.zoomBy(-.2));
  $('zoomIn').addEventListener('click',()=>viewer.zoomBy(.2));
  $('spin').addEventListener('click',()=>viewer.spin(!viewer.spinning));
  dialog.addEventListener('keydown',e=>{
    if(e.target===viewer.canvas)return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault();
      travel(current+(e.key==='ArrowRight'?1:-1));
    }
    if(e.key==='+' || e.key==='=') viewer.zoomBy(.2);
    if(e.key==='-') viewer.zoomBy(-.2);
  });
  $('worldGo').addEventListener('click',()=>{
    dialog.close();
    if(current) {
      services[current-1].click();
      $('choose').click();
    } else {
      document.querySelector('.actions [href="#layanan"]').click();
    }
  });

  // Scroll updates are a function of the current position. Keep native scrolling
  // intact, including when the visitor returns via the browser's back button.
  const hero=$('beranda'), path=document.querySelector('.route');
  const work=all('.work'), steps=all('.timeline li');
  const plane=document.querySelector('.plane');
  const wink=document.querySelector('.wink');
  const contact=$('konsultasi');
  const limit=n=>Math.max(0,Math.min(1,n));
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  let frame=0;
  function scene(){
    frame=0;
    const vh=window.innerHeight, rect=hero.getBoundingClientRect();
    const paused=still();
    if(rect.bottom>0 || paused) {
      const offset=paused?0:Math.max(0,-rect.top);
      hero.style.setProperty('--sky-shift',offset.toFixed(2)+'px');
    }
    const deskBounds=$('deskViewer').getBoundingClientRect();
    const advance=limit((deskBounds.top-vh*.34)/(vh*.66));
    desk.approach(paused ? 0 : Math.round(33*advance*advance*4)/4);
    work.forEach(card=>{
      if(card.hidden || !card.offsetHeight)return;
      const r=card.getBoundingClientRect();
      if((r.bottom<0 || r.top>vh) && !paused)return;
      const open=paused ? 1 : limit((vh-r.top)/(r.height*.64));
      const deg=48*Math.pow(1-open,2);
      card.style.setProperty('--lid',deg.toFixed(2)+'deg');
    });
    const bounds=path.getBoundingClientRect();
    if((bounds.bottom>0 && bounds.top<vh) || paused){
      const last=steps.at(-1).offsetTop;
      const progress=paused?1:limit((vh*.63-bounds.top-22)/Math.max(1,last));
      const pos=last*progress;
      plane.style.setProperty('--flight',pos.toFixed(2)+'px');
      plane.style.setProperty('--bank',(-6+12*Math.sin(progress*4*Math.PI)).toFixed(1)+'deg');
      steps.forEach(step=>step.classList.toggle('reached',pos>=step.offsetTop-1));
    }
    const bottom=contact.getBoundingClientRect();
    if(bottom.top<vh && bottom.bottom>0){
      wink.style.setProperty('--peek',(paused?0:limit((bottom.bottom-vh)/228)*66).toFixed(2)+'%');
    }
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(scene);};
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('load',schedule);
  const resize=new ResizeObserver(schedule);
  [document.body,path,$('pekerjaan')].forEach(el=>resize.observe(el));
  new MutationObserver(schedule).observe(page,{attributes:true,attributeFilter:['class']});
  new MutationObserver(schedule).observe(document.querySelector('.gallery'),{attributes:true,subtree:true,attributeFilter:['hidden']});
  scene();

  // The project previews tilt around a hinge while their caption stays still.
  for(const card of work) {
    const screen=card.querySelector('.shot');
    card.addEventListener('pointermove',e=>{
      if(still()||!fine.matches)return;
      const r=screen.getBoundingClientRect();
      screen.style.setProperty('--lean',((e.clientX-r.left)/r.width*18-9).toFixed(2)+'deg');
      screen.style.setProperty('--pitch',(5-(e.clientY-r.top)/r.height*10).toFixed(2)+'deg');
    },{passive:true});
    card.addEventListener('pointerleave',()=>{
      screen.style.removeProperty('--lean');
      screen.style.removeProperty('--pitch');
    });
  }
})();
