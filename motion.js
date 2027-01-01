'use strict';
(() => {
  const page = document.documentElement;
  const stage = document.getElementById('stage');
  const mascot = document.getElementById('mascot');
  const hand = mascot.querySelector('.hand');
  const face = document.getElementById('face');
  const canvas = document.getElementById('angles');
  const context = canvas.getContext('2d');
  const greeting = document.querySelector('.hello');
  const pauseButton = document.getElementById('toggleMotion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let still = preference.matches;
  let visible = true;
  let scheduled = 0, lastTick = 0;
  let currentX = 0, currentY = 0, targetX = 0, targetY = 0;
  let returnTimer, hideTimer, wave;
  let startX = null, moved = false;
  const clamp = n => Math.min(1, Math.max(-1, n));

  // Turntable: 25 real camera views at 1.5° spacing, mixed only while turning.
  // The front pose, arms, and laptop remain ordinary images without JS.
  const poses = new Map([[12, face]]);
  let loading = false, previousFrame = -1;
  let winkTimer, wakeTimer, winking=false;
  const wink=new Image();
  wink.decoding='async';
  async function loadViews() {
    if (loading || still || !context || navigator.connection?.saveData) return;
    loading = true;
    if (!wink.src) wink.src='assets/move/hello.webp';
    const queue = [];
    for (let d=1; d<=12; d++) queue.push(12+d,12-d);
    async function next() {
      while (queue.length && !still && visible) {
        const id = queue.shift();
        if (poses.has(id)) continue;
        const frame = new Image();
        frame.decoding = 'async';
        frame.fetchPriority = 'low';
        frame.src = 'assets/move/face-' + String(id).padStart(2,'0') + '.webp';
        try {
          await frame.decode();
          poses.set(id, frame);
          previousFrame = -1;
          animate();
        } catch { /* A missing angle simply leaves the nearest available view. */ }
      }
    }
    await Promise.all([next(),next(),next()]);
    loading = false;
  }
  function turn(value) {
    if (!context || poses.size === 1 || !face.naturalWidth) return;
    const frame = Math.round((12 + 12*clamp(value)) * 24) / 24;
    if(winking && wink.naturalWidth){
      if(previousFrame!==-2) {
        context.clearRect(0,0,canvas.width,canvas.height);
        context.drawImage(wink,0,0);
        canvas.style.visibility='visible';
        face.style.visibility='hidden';
        previousFrame=-2;
      }
      return;
    }
    if (previousFrame === frame) return;
    previousFrame = frame;
    if (frame === 12) {
      canvas.style.visibility = 'hidden';
      face.style.visibility = 'visible';
      return;
    }
    let lower = Math.floor(frame), upper = Math.ceil(frame);
    while (lower > 0 && !poses.has(lower)) lower--;
    while (upper < 24 && !poses.has(upper)) upper++;
    if (!poses.has(lower)) lower = upper;
    if (!poses.has(upper)) upper = lower;
    if (upper-lower > 1) {
      if (frame-lower < upper-frame) upper = lower;
      else lower = upper;
    }
    const mix = lower === upper ? 0 : (frame-lower)/(upper-lower);
    context.clearRect(0,0,canvas.width,canvas.height);
    context.globalAlpha = 1-mix;
    context.drawImage(poses.get(lower),0,0);
    if (mix) {
      context.globalCompositeOperation = 'lighter';
      context.globalAlpha = mix;
      context.drawImage(poses.get(upper),0,0);
      context.globalCompositeOperation = 'source-over';
    }
    context.globalAlpha = 1;
    face.style.visibility = 'hidden';
    canvas.style.visibility = 'visible';
  }
  function paint() {
    stage.style.setProperty('--tx', (currentX*10).toFixed(2)+'px');
    stage.style.setProperty('--ty', (currentY*5.3).toFixed(2)+'px');
    stage.style.setProperty('--angle', (currentX*2.4+currentY*1.2).toFixed(3)+'deg');
    turn(currentX);
  }
  function tick(time) {
    scheduled = 0;
    if (still || !visible || document.hidden) return;
    const dt = lastTick ? Math.min(42,time-lastTick) : 16;
    lastTick = time;
    const ratio = 1 - Math.exp(-dt/112);
    currentX += (targetX-currentX)*ratio;
    currentY += (targetY-currentY)*ratio;
    if (Math.abs(targetX-currentX)+Math.abs(targetY-currentY) < .002) {
      currentX=targetX;
      currentY=targetY;
      lastTick = 0;
    } else animate();
    paint();
  }
  function animate() {
    if (!still && visible && !document.hidden && !scheduled) scheduled=requestAnimationFrame(tick);
  }
  function center() {
    startX = null;
    targetX = targetY = 0;
    animate();
  }
  function track(e) {
    if (still || !visible) return;
    if (e.pointerType === 'touch' && startX === null) return;
    if (startX !== null && Math.abs(e.clientX-startX)>7) moved=true;
    const bounds = stage.getBoundingClientRect();
    const dx = (e.clientX - bounds.left)/bounds.width;
    const dy = (e.clientY - bounds.top)/bounds.height;
    targetX = dx < 0 ? Math.max(-1,-.72 + dx*.3) : clamp((dx-.4)*1.8);
    targetY = clamp((dy-.46)*2);
    if (startX !== null) targetX = clamp((dx-.46)*2.55);
    if (poses.size < 25) loadViews();
    animate();
  }
  const hero = document.getElementById('beranda');
  hero.addEventListener('pointermove',track,{passive:true});
  hero.addEventListener('pointerleave',center);
  mascot.addEventListener('pointerdown',e => {
    if (e.button !== 0) return;
    moved = false;
    startX = e.clientX;
    if (mascot.setPointerCapture) mascot.setPointerCapture(e.pointerId);
    track(e);
  });
  mascot.addEventListener('pointerup',e => {
    startX = null;
    if (e.pointerType !== 'mouse') center();
  });
  mascot.addEventListener('pointercancel',center);
  mascot.addEventListener('click',e => {
    if (moved && e.detail !== 0) { moved = false; return; }
    clearTimeout(hideTimer);
    clearTimeout(returnTimer);
    greeting.textContent = 'Halo!';
    greeting.classList.add('visible');
    hideTimer = setTimeout(() => greeting.classList.remove('visible'),1500);
    if (still) return;
    loadViews();
    wave?.cancel();
    if (hand.animate) wave = hand.animate(
      [0,10,-5,9,-4,0].map(a => ({transform:'rotate('+a+'deg)'})),
      {duration:940,easing:'ease-in-out'}
    );
    clearTimeout(winkTimer);
    clearTimeout(wakeTimer);
    winking=false;
    winkTimer=setTimeout(()=>{
      if(!visible || still || document.hidden || currentX < .59)return;
      winking=true;
      turn(currentX);
      wakeTimer=setTimeout(()=>{winking=false;turn(currentX);},375);
    },365);
    targetX = .95;
    targetY = -.65;
    animate();
    returnTimer = setTimeout(center,810);
  });
  function setMotion(paused) {
    still = paused;
    page.classList.toggle('still', paused);
    page.classList.toggle('play', !paused && preference.matches);
    pauseButton.setAttribute('aria-pressed',String(paused));
    pauseButton.querySelector('span').textContent = paused ? 'Putar animasi' : 'Jeda animasi';
    pauseButton.querySelector('path').setAttribute('d',paused ? 'm8 5 10 7L8 19Z' : 'M8 6v12m8-12v12');
    if (paused) {
      wave?.cancel();
      currentX=currentY=targetX=targetY=0;
      clearTimeout(returnTimer);
      clearTimeout(winkTimer);
      clearTimeout(wakeTimer);
      winking=false;
      paint();
    }
  }
  setMotion(preference.matches);
  preference.addEventListener('change',e => setMotion(e.matches));
  pauseButton.addEventListener('click',() => setMotion(!still));
  function suspend() {
    const inactive = !visible || document.hidden;
    stage.classList.toggle('resting',inactive);
    hero.classList.toggle('resting',inactive);
    if (inactive) {
      currentX=currentY=targetX=targetY=0;
      paint();
    } else animate();
  }
  document.addEventListener('visibilitychange',suspend);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible=entry.isIntersecting;
      suspend();
    }).observe(stage);
    const enter = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (still || !entry.target.animate || entry.boundingClientRect.top < 40) return;
        entry.target.animate(
          [{opacity:.15,transform:'translateY(19px)'},{opacity:1,transform:'none'}],
          {duration:570,easing:'cubic-bezier(.19,.74,.25,1)'}
        );
      });
    },{rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.reveal').forEach(el => enter.observe(el));
  }
})();
