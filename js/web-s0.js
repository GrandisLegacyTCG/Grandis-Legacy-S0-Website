'use strict';
// Thumbnail-first Homepage: real previews are embedded in the HTML, so they
// need no artwork request or JavaScript to appear. Replace only decoded images.
function readyToShow(image){
 if(typeof image.decode==='function')return image.decode();
 if(image.complete)return image.naturalWidth?Promise.resolve():Promise.reject(new Error('Image unavailable'));
 return new Promise((resolve,reject)=>{
  function finish(ok){image.removeEventListener('load',loaded);image.removeEventListener('error',failed);ok?resolve():reject(new Error('Image unavailable'));}
  function loaded(){finish(true)}function failed(){finish(false)}
  image.addEventListener('load',loaded);image.addEventListener('error',failed);
 });
}
(()=>{
 const previews=[...document.querySelectorAll('img[data-full-src]:not(#hero-card)')];
 async function upgrade(preview){
  const image=new Image();
  image.decoding='async';image.fetchPriority=preview.classList.contains('hero-fan')?'high':'auto';
  image.src=preview.dataset.fullSrc;
  try{await readyToShow(image);}catch(_){return;} // Keep the real preview on failure.
  if(!preview.isConnected)return;
  for(const attr of preview.attributes){
   if(!['src','data-full-src','loading','decoding','fetchpriority'].includes(attr.name))image.setAttribute(attr.name,attr.value);
  }
  preview.replaceWith(image);
 }
 const deferred=previews.filter(image=>image.closest('.feature'));
 previews.filter(image=>!image.closest('.feature')).forEach(upgrade);
 if(typeof IntersectionObserver==='function'){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);upgrade(entry.target);}
  },{rootMargin:'350px'});
  deferred.forEach(image=>observer.observe(image));
 }else deferred.forEach(upgrade);
})();

(()=>{
 const classes=[
 {name:'Warrior',key:'warrior',group:'WAR',start:1,hero:'Draxen Blacksand'},
 {name:'Cleric',key:'cleric',group:'CLE',start:1,hero:'Elara Heavens'},
 {name:'Mage',key:'mage',group:'MAG',start:1,hero:'Vaelis Stormweave'},
 {name:'Thief',key:'thief',group:'THF',start:1,hero:'Finnian Copperpot'},
 {name:'Archer',key:'archer',group:'ARC',start:1,hero:'Fenrir Ironfang'}
 ];
 const rankNames=[["Warrior", "Gladiator", "Conqueror"], ["Cleric", "Priest", "Saint"], ["Mage", "Elementalist", "Elemental Lord"], ["Thief", "Rogue", "Renegade"], ["Archer", "Marksman", "Grand Ranger"]];
 let selected=0,rank=0,shownClass=0,shownRank=0,requestId=0;
 const tabs=[...document.querySelectorAll('[role=tab]')],card=document.querySelector('#hero-card'),panel=document.querySelector('#class-panel'),emblem=document.querySelector('.class-emblem'),down=document.querySelector('#rank-down'),up=document.querySelector('#rank-up'),status=document.querySelector('#rank-status');
 const front=card.closest('.hero-card-front');
 const resetCard = initHeroRotation(front);
 const cardView = front.closest('.hero-card-view');
 const fitCard = initResponsiveHeroSize(cardView);

 // Keep R9's atomic Rank/foil commit, including on a slow or failed load.
 function makeCard(i,r){
  const c=classes[i],image=new Image(1000,1400);
  image.draggable=false;image.decoding='async';
  image.fetchPriority=i===0&&r===0?'high':'low';
  image.alt=`${c.hero} — ${rankNames[i][r]}, Rank ${['I','II','III'][r]}`;
  image.src=i===0&&r===0?card.dataset.fullSrc:`card-art/S0-${c.group}-H${String(c.start+r).padStart(3,'0')}.webp?v=artwork-v22-20261227`;
  return image;
 }
 const images=classes.map((c,i)=>rankNames[i].map((_,r)=>{
  const image=makeCard(i,r);
  readyToShow(image).catch(()=>{}); // A failed preload must not break navigation.
  return image;
 }));
 // Upgrade the initial HTML thumbnail without resetting pose, Rank or foil.
 // If a different card has already been committed, leave it alone.
 readyToShow(images[0][0]).then(()=>{
  if(front.firstElementChild===card){
   images[0][0].id='hero-card';front.replaceChildren(images[0][0]);
  }
 }).catch(()=>{});
 function syncRankButtons(){down.disabled=rank===0;up.disabled=rank===2;}
 async function update(){
  const id=++requestId,i=selected,r=rank,c=classes[i];
  let image=images[i][r];
  syncRankButtons(); // Keep rapid button presses relative to the requested Rank.
  if(image!==front.firstElementChild){
   try{
    if(image.complete&&!image.naturalWidth)image=images[i][r]=makeCard(i,r);
    image.fetchPriority='high';
    // Decode again on demand, in case the browser discarded predecoded pixels.
    await readyToShow(image);
   }catch(error){
    if(id===requestId){selected=shownClass;rank=shownRank;syncRankButtons();console.warn('Hero card image could not be loaded',error);}
    return;
   }
   if(id!==requestId)return; // Ignore superseded loads and out-of-order responses.
   image.id='hero-card';
   front.replaceChildren(image);
  }
  // No asynchronous boundary between the image swap and the foil/Rank commit.
  // The previous card and its foil remain intact throughout image loading.
  cardView.dataset.rank=String(r+1);
  shownClass=i;shownRank=r;
  resetCard();
  status.textContent=image.alt;emblem.src=`assets/site/web-s0/icon-${c.key}.svg`;
  panel.setAttribute('aria-labelledby',`tab-${c.key}`);
  tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(j===i));t.tabIndex=j===i?0:-1;
   const label=t.querySelector('.class-label'),name=rankNames[j][r];
   if(label.textContent!==name){label.getAnimations().forEach(a=>a.cancel());label.textContent=name;
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)label.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
   }
  });
  fitCard();
 }
 function changeRank(delta){
  const next=rank+delta;
  if(next<0||next>2)return false;
  rank=next;update();return true;
 }
 function select(i){selected=i;update()}
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>select(i));t.addEventListener('keydown',e=>{let next=i;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();select(next);tabs[next].focus()})});
 up.addEventListener('click',()=>changeRank(1));down.addEventListener('click',()=>changeRank(-1));
 const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#primary-nav');
 function close(){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false')}
 menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open))});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){close();menu.focus()}});
 document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))close()});
 window.matchMedia('(max-width:900px), (max-height:600px) and (hover:none) and (pointer:coarse)').addEventListener('change',e=>{if(!e.matches)close()});
})();

(()=>{const buttons=[...document.querySelectorAll('.section-dots button')],sections=buttons.map(b=>document.getElementById(b.dataset.section));function active(){let best=sections[0],distance=Infinity;const center=innerHeight*.45;for(const s of sections){const r=s.getBoundingClientRect();const d=r.top<=center&&r.bottom>center?0:Math.min(Math.abs(r.top-center),Math.abs(r.bottom-center));if(d<distance){best=s;distance=d}}buttons.forEach(b=>{if(b.dataset.section===best.id)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}buttons.forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.section).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})));let queued=false;addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{active();queued=false})}},{passive:true});addEventListener('resize',active);active()})();

// Four feature cards. No clones, no infinite scrolling, no auto-play.
(()=>{
 const track=document.querySelector('.feature-grid');
 const cards=[...track.querySelectorAll('.feature')];
 if(!track || cards.length!==4)return;
 let activeStart=0, visibleCount=2, step=0, timer=null, drag=null, suppressDragClick=false;
 const landscape=matchMedia('(orientation: landscape) and (max-height: 600px) and (hover: none) and (pointer: coarse)');
 const prefersReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function sync(index){
  activeStart=clamp(index,0,cards.length-visibleCount);
  cards.forEach((card,i)=>{
   const current=i>=activeStart && i<activeStart+visibleCount;
   const link=card.querySelector('.feature-image-link');
   card.classList.toggle('is-current',current);
   if(current){card.removeAttribute('role');card.removeAttribute('tabindex');card.removeAttribute('aria-label');card.setAttribute('aria-current','true')}
   else{card.setAttribute('role','button');card.tabIndex=0;card.setAttribute('aria-label','Show '+card.querySelector('h3').textContent);card.removeAttribute('aria-current')}
   if(link){link.tabIndex=current?0:-1; if(current)link.removeAttribute('aria-hidden');else link.setAttribute('aria-hidden','true')}
  });
 }
 function go(index,instant=false){
  sync(index);
  track.scrollTo({left:activeStart*step,behavior:instant||prefersReduced()?'instant':'smooth'});
 }
 function layout(){
  const desktopContentOnTouch=landscape.matches;
  visibleCount=!desktopContentOnTouch && matchMedia('(max-width: 800px)').matches?1:2;
  const view=track.clientWidth;
  const gap=parseFloat(getComputedStyle(track).gap)||24;
  const sidePeek=desktopContentOnTouch?clamp(view*.045,16,48):
    visibleCount===1?clamp(view*.11,43,50):clamp(view*.045,32,72);
  const idealWidth=visibleCount===1?Math.min(563,view-2*sidePeek):Math.min(563,(view-2*sidePeek-gap)/2);
  let cardWidth=desktopContentOnTouch?Math.max(1,Math.min(420,idealWidth)):Math.max(200,idealWidth);
  const setCardWidth=()=>{
   track.style.setProperty('--feature-width',cardWidth+'px');
   track.style.setProperty('--gallery-pad',Math.max(0,(view-visibleCount*cardWidth-(visibleCount-1)*gap)/2)+'px');
  };
  // On desktop/tablet, the two active cards must fit vertically when the
  // third navigation dot lands. Measure the real card, including text, rather
  // than using image width alone. Do not over-shrink a single phone card.
  // Landscape phones retain two readable cards and allow vertical scrolling.
  if(visibleCount===2 && !desktopContentOnTouch){
   const section=track.closest('.gameplay');
   const sectionCss=getComputedStyle(section);
   const rootCss=getComputedStyle(document.documentElement);
   const num=v=>parseFloat(v)||0;
   const header=document.querySelector('.site-header');
   const title=section.querySelector('.section-heading');
   const usable=innerHeight-(header?.offsetHeight||90)-num(rootCss.getPropertyValue('--dot-landing-gap'))
     -num(sectionCss.paddingTop)-title.getBoundingClientRect().height
     -num(getComputedStyle(track).marginTop)-Math.max(32,innerHeight*.045);
   for(let pass=0;pass<6;pass++){
    setCardWidth();
    const cardHeight=Math.max(...cards.map(c=>c.getBoundingClientRect().height));
    if(cardHeight<=usable+1 || cardWidth<=320)break;
    cardWidth=Math.max(320,cardWidth-Math.ceil((cardHeight-usable)*1.65));
   }
  }
  setCardWidth();
  step=cardWidth+gap;
  go(activeStart,true);
 }
 function nearest(){return clamp(Math.round(track.scrollLeft/step),0,cards.length-visibleCount)}
 function snap(){if(!step)return;go(nearest(),true)}
 // A dimmed card is a navigation control; the active image is a Rulebook link.
 cards.forEach((card,i)=>{
  card.addEventListener('click',()=>{
   if(card.classList.contains('is-current'))return;
   if(i<activeStart)go(activeStart-1);
   else if(i>=activeStart+visibleCount)go(activeStart+1);
  });
  card.addEventListener('keydown',e=>{
   if(card.classList.contains('is-current') || !['Enter',' '].includes(e.key))return;
   e.preventDefault();go(i<activeStart?activeStart-1:activeStart+1);
  });
 });

 // Pointer capture happens ONLY after a real drag begins. Normal taps on the
 // artwork still follow Rulebook links, and text can be held to drag.
 track.addEventListener('pointerdown',e=>{
  if(drag || e.button!==0)return;
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,startScroll:track.scrollLeft,moved:false};
 },{passive:true});
 track.addEventListener('pointermove',e=>{
  if(!drag || e.pointerId!==drag.id)return;
  drag.lastX=e.clientX;
  const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
  if(!drag.moved){
   if(Math.abs(dx)<8 || Math.abs(dx)<Math.abs(dy)*1.15)return;
   drag.moved=true;
   clearTimeout(timer);
   track.classList.add('dragging');
   try{track.setPointerCapture(e.pointerId)}catch(_){}
  }
  if(e.cancelable)e.preventDefault();
  track.scrollLeft=drag.startScroll-dx;
 });
 function endDrag(e){
  if(!drag || e.pointerId!==drag.id)return;
  const last=drag;
  drag=null;
  track.classList.remove('dragging');
  if(track.hasPointerCapture(last.id))track.releasePointerCapture(last.id);
  if(!last.moved)return;
  // Block the synthetic click after a swipe; a swipe must not open Rulebook.
  suppressDragClick=true;
  setTimeout(()=>{suppressDragClick=false},250);
  clearTimeout(timer);
  const dx=last.lastX-last.startX;
  let dest=nearest();
  if(dest===activeStart && Math.abs(dx)>Math.max(38,step*.10))dest+=dx<0?1:-1;
  go(dest);
 }
 track.addEventListener('pointerup',endDrag);
 track.addEventListener('pointercancel',endDrag);
 track.addEventListener('lostpointercapture',e=>{if(e.target===track && drag && e.pointerId===drag.id)endDrag(e)});
 // Capture phase makes the drag-click guard work even when the gesture began
 // on an active Rulebook anchor or on a card's text.
 track.addEventListener('click',e=>{
  if(!suppressDragClick)return;
  suppressDragClick=false;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 track.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();go(activeStart+(e.key==='ArrowLeft'?-1:1));
 });
 track.addEventListener('scroll',()=>{
  if(drag?.moved)return;
  clearTimeout(timer);
  timer=setTimeout(snap,160);
 },{passive:true});
 track.addEventListener('scrollend',()=>{
  if(drag?.moved)return;
  clearTimeout(timer);
  sync(nearest());
 });
 track.addEventListener('dragstart',e=>e.preventDefault());
 let pending=false;
 const scheduleLayout=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;layout()})};
 addEventListener('resize',scheduleLayout);
 landscape.addEventListener('change',scheduleLayout);
 document.fonts.ready.then(layout);
 layout();
})();

(()=>{const header=document.querySelector('.site-header');function updateHeader(){header.classList.toggle('is-scrolled',scrollY>2)}addEventListener('scroll',updateHeader,{passive:true});updateHeader()})();

// Keep the existing stage and picker positions. The card may grow into the
// empty surrounding space only when the heading, buttons and class tabs permit.
function initResponsiveHeroSize(view) {
  const stage = view.closest('.card-stage');
  const section = view.closest('.heroes');
  const heading = section.querySelector('.section-heading');
  const tabs = section.querySelector('.class-tabs');
  const desktop = matchMedia('(min-width: 901px)');
  const header = document.querySelector('.site-header');
  function fit() {
    if (!desktop.matches) {
      view.style.removeProperty('--hero-card-display-height');
      return;
    }
    const rect = stage.getBoundingClientRect();
    const base = Math.min(stage.clientHeight, stage.clientWidth * 7 / 5);
    if (base <= 0) return;
    const center = (rect.top + rect.bottom) / 2;
    const gap = Math.max(16, Math.min(24, base * .07));
    const verticalLimit = 2 * Math.min(center - heading.getBoundingClientRect().bottom - gap,
      tabs.getBoundingClientRect().top - center - gap);
    const widthLimit = Math.max(base, (stage.clientWidth - 12) * 7 / 5);
    // If the existing class picker already reaches the bottom of the dot's
    // landing viewport, keep the original size. Fade in growth across the
    // first 8px of remaining room; never push the picker or heading around.
    const landingBottom = section.getBoundingClientRect().top + innerHeight - header.offsetHeight;
    const remaining = landingBottom - tabs.getBoundingClientRect().bottom;
    const growth = .10 * Math.min(1, Math.max(0, remaining / 8));
    const height = Math.max(base, Math.min(base * (1 + growth), verticalLimit, widthLimit));
    view.style.setProperty('--hero-card-display-height', height + 'px');
  }
  let frame = 0;
  function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); }
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(schedule);
    [stage, heading, tabs].forEach(el => observer.observe(el));
  }
  addEventListener('resize', schedule, {passive:true});
  if (document.fonts) document.fonts.ready.then(schedule);
  fit();
  return schedule;
}

function initHeroRotation(front) {
  const rotor = front.closest('.hero-card-rotor');
  const view = rotor.closest('.hero-card-view');
  const hoverMedia = matchMedia('(hover: hover) and (pointer: fine)');
  const mobileMedia = matchMedia('(hover: none) and (pointer: coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let angle = 0, motion = 0, target = null, drag = null;
  let pose = null, poseKind = '', lastMouse = null;
  let sensorPose = null, neutral = null, sensorFrame = 0, visible = true;
  let permissionRequested = false;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const signedAngle = n => ((n + 180) % 360 + 360) % 360 - 180;

  function updateFoil() {
    if (view.dataset.rank !== '3') {
      for (const prop of ['--foil-opacity', '--foil-x', '--foil-y']) view.style.removeProperty(prop);
      return;
    }
    const tilt = signedAngle(angle);
    const horizontal = tilt + (pose?.rxY || 0);
    const vertical = pose?.rxX || 0;
    const frontFacing = Math.abs(tilt) <= 90;
    const oblique = Math.min(90, Math.hypot(horizontal, vertical));
    const reflected = Math.max(0, Math.sin(2 * oblique * Math.PI / 180));
    const strength = frontFacing ? .035 + .13 * reflected + (pose ? .025 : 0) : 0;
    const x = pose ? 50 + pose.nx * (poseKind === 'mouse' ? 43 : 35) +
      (poseKind === 'mouse' ? 0 : clamp(tilt, -90, 90) * .15) : 50 + clamp(tilt, -90, 90) * .48;
    const y = pose ? 50 + pose.ny * 43 : 100 - x;
    view.style.setProperty('--foil-opacity', strength.toFixed(3));
    view.style.setProperty('--foil-x', clamp(x, 0, 100).toFixed(1) + '%');
    view.style.setProperty('--foil-y', clamp(y, 0, 100).toFixed(1) + '%');
  }

  // Transform the visual pose, never the hit area. The independent rotor
  // is the only part that flips the card, and never changes Rank.
  function applyPose(next, kind = '') {
    pose = reduced.matches ? null : next;
    poseKind = pose ? kind : '';
    for (const [name, active] of [['is-hovering', kind === 'mouse'], ['is-touching', kind === 'touch'],
      ['is-device-tilting', kind === 'sensor']]) view.classList.toggle(name, !!pose && active);
    if (!pose) {
      for (const prop of ['--hover-x','--hover-y','--hover-scale','--hover-rx','--hover-ry']) view.style.removeProperty(prop);
    } else {
      const move = Math.min(kind === 'sensor' ? 5 : 9, view.clientWidth * .04);
      view.style.setProperty('--hover-scale', kind === 'sensor' ? '1' : '1.05');
      view.style.setProperty('--hover-x', (pose.nx * move).toFixed(2) + 'px');
      view.style.setProperty('--hover-y', (pose.ny * move).toFixed(2) + 'px');
      view.style.setProperty('--hover-rx', pose.rxX.toFixed(2) + 'deg');
      view.style.setProperty('--hover-ry', pose.rxY.toFixed(2) + 'deg');
    }
    updateFoil();
  }

  function pointPose(point, kind) {
    const r = view.getBoundingClientRect();
    if (!r.width || !r.height || (kind === 'mouse' &&
        (point.x < r.left || point.x > r.right || point.y < r.top || point.y > r.bottom))) return false;
    const nx = clamp((point.x-r.left)/r.width*2-1,-1,1);
    const ny = clamp((point.y-r.top)/r.height*2-1,-1,1);
    applyPose({nx, ny, rxX: -ny * 9, rxY: nx * 11}, kind);
    return true;
  }
  function idlePose() {
    if (drag) return;
    if (lastMouse && hoverMedia.matches && pointPose(lastMouse, 'mouse')) return;
    if (visible && !document.hidden && mobileMedia.matches && sensorPose && !reduced.matches) {
      applyPose(sensorPose, 'sensor'); return;
    }
    applyPose(null);
  }
  function trackHover(event) {
    if (event.pointerType !== 'mouse') return;
    lastMouse = {x: event.clientX, y: event.clientY};
    if (!drag) idlePose();
  }
  view.addEventListener('pointerenter', trackHover);
  view.addEventListener('pointermove', trackHover);
  view.addEventListener('pointerleave', () => {lastMouse = null; idlePose();});
  hoverMedia.addEventListener('change', idlePose);

  // Device orientation is optional, local to the card, and never drives
  // the rotor or rank buttons. Calibrate to the user's first holding angle.
  function resetSensor() {
    neutral = null; sensorPose = null;
    cancelAnimationFrame(sensorFrame); sensorFrame = 0;
    idlePose();
  }
  function onOrientation(event) {
    if (!mobileMedia.matches || reduced.matches || !visible || document.hidden ||
        !Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
    const screenAngle = screen.orientation?.angle ?? window.orientation ?? 0;
    if (!neutral || neutral.screenAngle !== screenAngle) {
      neutral = {beta: event.beta, gamma: event.gamma, screenAngle}; sensorPose = null;
      idlePose(); return;
    }
    const b = signedAngle(event.beta - neutral.beta), g = signedAngle(event.gamma - neutral.gamma);
    const radians = screenAngle * Math.PI / 180;
    const x = g * Math.cos(radians) + b * Math.sin(radians);
    const y = b * Math.cos(radians) - g * Math.sin(radians);
    const nx = clamp(x / 25, -1, 1), ny = clamp(y / 25, -1, 1);
    const prev = sensorPose || {nx:0,ny:0};
    const sx = Math.abs(nx) < .025 ? prev.nx * .65 : prev.nx * .65 + nx * .35;
    const sy = Math.abs(ny) < .025 ? prev.ny * .65 : prev.ny * .65 + ny * .35;
    sensorPose = Math.hypot(sx, sy) < .025 ? null : {nx:sx, ny:sy, rxX:-sy*12, rxY:sx*14};
    if (!sensorFrame && !drag) sensorFrame = requestAnimationFrame(() => {sensorFrame = 0; idlePose();});
  }
  // Browsers without sensor permission prompts can deliver events directly.
  // iOS-style prompts must run within a user activation, so use the first
  // deliberate tap (not a swipe or a vertical scroll) on the card.
  function requestSensor() {
    const api = window.DeviceOrientationEvent;
    if (!mobileMedia.matches || reduced.matches || !window.isSecureContext || permissionRequested ||
        typeof api?.requestPermission !== 'function') return;
    permissionRequested = true;
    try { Promise.resolve(api.requestPermission()).catch(() => {}); } catch (_) {}
  }
  window.addEventListener('deviceorientation', onOrientation, {passive:true});
  mobileMedia.addEventListener('change', resetSensor);
  reduced.addEventListener('change', resetSensor);
  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (!visible) resetSensor();
    });
    observer.observe(view);
  }
  screen.orientation?.addEventListener?.('change', resetSensor);
  document.addEventListener('visibilitychange', resetSensor);

  function show(degrees) {
    angle = degrees;
    rotor.style.transform = 'rotateY(' + angle + 'deg)';
    const showingBack = Math.abs(signedAngle(angle)) > 90;
    front.setAttribute('aria-hidden', String(showingBack));
    rotor.querySelector('.hero-card-back').setAttribute('aria-hidden', String(!showingBack));
    updateFoil();
  }
  function stop() {
    cancelAnimationFrame(motion);
    target = null;
    view.classList.remove('is-settling');
  }
  function settle(to, duration) {
    stop();
    if (reduced.matches || Math.abs(to - angle) < 1) { show(to % 360); return; }
    target = to;
    view.classList.add('is-settling');
    const from = angle, start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      show(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) motion = requestAnimationFrame(frame);
      else { target = null; view.classList.remove('is-settling'); show(to % 360); }
    }
    motion = requestAnimationFrame(frame);
  }
  function release() {
    const id = drag?.id;
    drag = null;
    view.classList.remove('is-dragging');
    if (id != null && view.hasPointerCapture(id)) view.releasePointerCapture(id);
  }
  view.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    stop();
    const touch = event.pointerType === 'touch' || event.pointerType === 'pen';
    drag = {id:event.pointerId, touch, startX:event.clientX, startY:event.clientY, x:event.clientX,
      startAngle:angle, lastTime:event.timeStamp, speed:0, travel:0,
      scale:(touch ? 360 : 180) / Math.max(1, view.clientWidth)};
    view.setPointerCapture(event.pointerId);
    view.classList.add('is-dragging');
    if (touch) {
      lastMouse = null;
      pointPose({x:event.clientX,y:event.clientY}, 'touch');
    } else applyPose(null);
  });
  function move(sample) {
    const dx = sample.clientX - drag.x;
    const displacement = sample.clientX - drag.startX;
    const dy = sample.clientY - drag.startY;
    drag.travel = Math.max(drag.travel, Math.hypot(displacement, dy));
    if (drag.touch) pointPose({x:sample.clientX,y:sample.clientY}, 'touch');
    if (!dx) return;
    const next = drag.startAngle + displacement * drag.scale;
    const elapsed = Math.max(8, sample.timeStamp - drag.lastTime);
    drag.speed = .35 * drag.speed + .65 * (next - angle) / elapsed;
    drag.x = sample.clientX;
    drag.lastTime = sample.timeStamp;
    show(next);
  }
  view.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    for (const sample of event.getCoalescedEvents?.() || []) move(sample);
    move(event);
  });
  function finish(event) {
    if (event.pointerId !== drag?.id) return;
    const released = event.type === 'pointerup';
    if (released) move(event);
    const tap = released && event.pointerType === 'touch' && drag.travel < 8;
    const speed = released && drag.travel >= 8 && event.timeStamp - drag.lastTime < 90 ? drag.speed : 0;
    release();
    if (event.pointerType === 'mouse' && released) lastMouse = {x:event.clientX,y:event.clientY};
    else lastMouse = null;
    idlePose();
    const extra = reduced.matches ? 0 : clamp(speed * 160, -360, 360);
    const face = Math.round((angle + extra) / 180) * 180;
    settle(face, Math.min(850, 250 + Math.abs(face - angle) * 1.6));
    if (tap) requestSensor();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) view.addEventListener(type, finish);
  window.addEventListener('blur', () => {
    if (drag) { release(); settle(Math.round(angle / 180) * 180, 250); }
    lastMouse = null; resetSensor();
  });
  // No visible flip button: keyboard-accessible front/back action remains.
  view.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    release(); idlePose();
    const face = Math.round((target ?? angle) / 180);
    settle((face + 1) * 180, 420);
  });
  show(0);
  return () => { release(); stop(); show(0); idlePose(); };
}
