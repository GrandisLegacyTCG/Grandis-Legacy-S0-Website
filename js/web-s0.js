'use strict';
(()=>{
 const classes=[
 {name:'Warrior',key:'warrior',group:'WAR',start:1,hero:'Draxen Blacksand'},
 {name:'Cleric',key:'cleric',group:'CLE',start:1,hero:'Elara Heavens'},
 {name:'Mage',key:'mage',group:'MAG',start:1,hero:'Vaelis Stormweave'},
 {name:'Thief',key:'thief',group:'THF',start:1,hero:'Finnian Copperpot'},
 {name:'Archer',key:'archer',group:'ARC',start:1,hero:'Fenrir Ironfang'}
 ];
 const rankNames=[["Warrior", "Gladiator", "Conqueror"], ["Cleric", "Priest", "Saint"], ["Mage", "Elementalist", "Elemental Lord"], ["Thief", "Rogue", "Renegade"], ["Archer", "Marksman", "Grand Ranger"]];
 let selected=0,rank=0;
 const tabs=[...document.querySelectorAll('[role=tab]')],card=document.querySelector('#hero-card'),panel=document.querySelector('#class-panel'),emblem=document.querySelector('.class-emblem'),down=document.querySelector('#rank-down'),up=document.querySelector('#rank-up'),status=document.querySelector('#rank-status');
 const resetCard = initHeroRotation(card, changeRank);
 const cardView = card.closest('.hero-card-view');
 const fitCard = initResponsiveHeroSize(cardView);
 function update(){
  cardView.dataset.rank=String(rank+1);
  resetCard();
  const c=classes[selected];
  card.src=`card-art/S0-${c.group}-H${String(c.start+rank).padStart(3,'0')}.webp`;
  card.alt=`${c.hero} — ${rankNames[selected][rank]}, Rank ${['I','II','III'][rank]}`;
  status.textContent=card.alt;emblem.src=`assets/site/web-s0/icon-${c.key}.svg`;
  panel.setAttribute('aria-labelledby',`tab-${c.key}`);
  down.disabled=rank===0;up.disabled=rank===2;
  tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===selected));t.tabIndex=i===selected?0:-1;
   const label=t.querySelector('.class-label'),name=rankNames[i][rank];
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
 window.matchMedia('(min-width:901px)').addEventListener('change',e=>{if(e.matches)close()});
})();

(()=>{const buttons=[...document.querySelectorAll('.section-dots button')],sections=buttons.map(b=>document.getElementById(b.dataset.section));function active(){let best=sections[0],distance=Infinity;const center=innerHeight*.45;for(const s of sections){const r=s.getBoundingClientRect();const d=r.top<=center&&r.bottom>center?0:Math.min(Math.abs(r.top-center),Math.abs(r.bottom-center));if(d<distance){best=s;distance=d}}buttons.forEach(b=>{if(b.dataset.section===best.id)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}buttons.forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.section).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})));let queued=false;addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{active();queued=false})}},{passive:true});addEventListener('resize',active);active()})();

// Four feature cards. No clones, no infinite scrolling, no auto-play.
(()=>{
 const track=document.querySelector('.feature-grid');
 const cards=[...track.querySelectorAll('.feature')];
 if(!track || cards.length!==4)return;
 let activeStart=0, visibleCount=2, step=0, timer=null, drag=null, suppressDragClick=false;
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
  visibleCount=matchMedia('(max-width: 800px)').matches?1:2;
  const view=track.clientWidth;
  const gap=parseFloat(getComputedStyle(track).gap)||24;
  const sidePeek=visibleCount===1?clamp(view*.11,43,50):clamp(view*.045,32,72);
  const idealWidth=visibleCount===1?Math.min(563,view-2*sidePeek):Math.min(563,(view-2*sidePeek-gap)/2);
  let cardWidth=Math.max(200,idealWidth);
  const setCardWidth=()=>{
   track.style.setProperty('--feature-width',cardWidth+'px');
   track.style.setProperty('--gallery-pad',Math.max(0,(view-visibleCount*cardWidth-(visibleCount-1)*gap)/2)+'px');
  };
  // On desktop/tablet, the two active cards must fit vertically when the
  // third navigation dot lands. Measure the real card, including text, rather
  // than using image width alone. Do not over-shrink a single phone card.
  if(visibleCount===2){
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
 addEventListener('resize',()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;layout()})});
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

function initHeroRotation(front, changeRank) {
  const rotor = front.closest('.hero-card-rotor');
  const view = rotor.closest('.hero-card-view');
  const hoverMedia = matchMedia('(hover: hover) and (pointer: fine)');
  const back = rotor.querySelector('.hero-card-back');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rankThreshold = 720;
  const jitter = 2; // CSS px; any larger reversal cancels Rank for the whole gesture.
  let angle = 0;
  let motion = 0;
  let target = null;
  let drag = null;

  let hover = null;
  let lastMouse = null;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function updateFoil() {
    if (view.dataset.rank !== '3') {
      for (const prop of ['--foil-opacity', '--foil-x', '--foil-y']) view.style.removeProperty(prop);
      return;
    }
    const tilt = ((angle + 180) % 360 + 360) % 360 - 180;
    const horizontal = tilt + (hover?.rxY || 0);
    const vertical = hover?.rxX || 0;
    const frontFacing = Math.abs(tilt) <= 90;
    const oblique = Math.min(90, Math.hypot(horizontal, vertical));
    const reflected = Math.max(0, Math.sin(2 * oblique * Math.PI / 180));
    const strength = frontFacing ? .17 + .22 * reflected + (hover ? .08 : 0) : 0;
    const x = hover ? 50 + hover.nx * 43 : 50 + clamp(tilt, -90, 90) * .48;
    const y = hover ? 50 + hover.ny * 43 : 100 - x;
    view.style.setProperty('--foil-opacity', strength.toFixed(3));
    view.style.setProperty('--foil-x', clamp(x, 0, 100).toFixed(1) + '%');
    view.style.setProperty('--foil-y', clamp(y, 0, 100).toFixed(1) + '%');
  }

  function setHover(point) {
    if (!point || drag || !hoverMedia.matches || reduced.matches) {
      hover = null;
      view.classList.remove('is-hovering');
      for (const prop of ['--hover-x','--hover-y','--hover-scale','--hover-rx','--hover-ry']) view.style.removeProperty(prop);
      updateFoil();
      return;
    }
    const r = view.getBoundingClientRect();
    if (!r.width || !r.height || point.x < r.left || point.x > r.right || point.y < r.top || point.y > r.bottom) {
      setHover(null); return;
    }
    const nx = clamp((point.x-r.left)/r.width*2-1,-1,1);
    const ny = clamp((point.y-r.top)/r.height*2-1,-1,1);
    const move = Math.min(9, r.width * .04);
    hover = {nx, ny, rxX: -ny * 9, rxY: nx * 11};
    view.classList.add('is-hovering');
    view.style.setProperty('--hover-scale', '1.05');
    view.style.setProperty('--hover-x', (nx * move).toFixed(2)+'px');
    view.style.setProperty('--hover-y', (ny * move).toFixed(2)+'px');
    view.style.setProperty('--hover-rx', hover.rxX.toFixed(2)+'deg');
    view.style.setProperty('--hover-ry', hover.rxY.toFixed(2)+'deg');
    updateFoil();
  }

  function trackHover(event) {
    if (event.pointerType !== 'mouse') return;
    lastMouse = {x: event.clientX, y: event.clientY};
    if (!drag) setHover(lastMouse);
  }
  view.addEventListener('pointerenter', trackHover);
  view.addEventListener('pointermove', trackHover);
  view.addEventListener('pointerleave', () => {lastMouse = null; if (!drag) setHover(null);});
  hoverMedia.addEventListener('change', () => setHover(lastMouse));
  reduced.addEventListener('change', () => setHover(lastMouse));
  window.addEventListener('blur', () => {lastMouse = null; setHover(null);});

  function show(degrees) {
    angle = degrees;
    rotor.style.transform = 'rotateY(' + angle + 'deg)';
    const tilt = ((angle + 180) % 360 + 360) % 360 - 180;
    const showingBack = Math.abs(tilt) > 90;
    front.setAttribute('aria-hidden', String(showingBack));
    back.setAttribute('aria-hidden', String(!showingBack));
    updateFoil();
  }

  function stop() {
    cancelAnimationFrame(motion);
    target = null;
    view.classList.remove('is-settling');
  }

  function settle(to, duration) {
    stop();
    if (reduced.matches || Math.abs(to - angle) < 1) {
      show(to % 360);
      return;
    }
    target = to;
    view.classList.add('is-settling');
    const from = angle;
    const start = performance.now();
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
    drag = {id: event.pointerId, startX: event.clientX, x: event.clientX,
      startAngle: angle, lastTime: event.timeStamp, speed: 0,
      direction: 0, peak: 0, reversed: false, scale: 180 / Math.max(1, view.clientWidth)};
    view.setPointerCapture(event.pointerId);
    view.classList.add('is-dragging');
    setHover(null);
  });
  function move(sample) {
    const dx = sample.clientX - drag.x;
    if (!dx) return;
    const displacement = sample.clientX - drag.startX;
    // Lock the angle-per-pixel ratio once. Retain the original sensitivity
    // where possible, but let a single horizontal swipe reach 720 degrees
    // before hitting the edge of a small screen (especially touch devices).
    if (!drag.direction && Math.abs(displacement) >= jitter) {
      drag.direction = Math.sign(displacement);
      const viewport = document.documentElement.clientWidth;
      const travel = drag.direction < 0 ? drag.startX : viewport - drag.startX;
      const usableTravel = Math.max(1, travel * .88);
      drag.scale = Math.max(drag.scale, rankThreshold / usableTravel);
    }
    if (drag.direction) {
      const progress = displacement * drag.direction;
      drag.peak = Math.max(drag.peak, progress);
      if (drag.peak - progress > jitter) drag.reversed = true;
    }
    const next = drag.startAngle + displacement * drag.scale;
    const elapsed = Math.max(8, sample.timeStamp - drag.lastTime);
    drag.speed = .35 * drag.speed + .65 * (next - angle) / elapsed;
    drag.x = sample.clientX;
    drag.lastTime = sample.timeStamp;
    show(next);
  }
  view.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    // Account for intermediate samples, so a fast reversal cannot be hidden
    // by normal browser event coalescing.
    for (const sample of event.getCoalescedEvents?.() || []) move(sample);
    move(event);
  });
  function finish(event) {
    if (event.pointerId !== drag?.id) return;
    const released = event.type === 'pointerup';
    if (released) move(event);
    const heldRotation = angle - drag.startAngle;
    const rankMove = released && drag.direction && !drag.reversed &&
      Math.abs(heldRotation) >= rankThreshold - 1e-7 ? -drag.direction : 0;
    const speed = released && event.timeStamp - drag.lastTime < 90 ? drag.speed : 0;
    release();
    // Count ONLY rotation while held, never momentum, prior gestures, or a
    // cancelled pointer. One gesture can change at most one Rank.
    if (event.pointerType === 'mouse' && released) lastMouse = {x: event.clientX, y: event.clientY};
    else lastMouse = null;
    if (rankMove && changeRank(rankMove)) { setHover(lastMouse); return; }
    setHover(lastMouse);
    const extra = reduced.matches ? 0 : Math.max(-360, Math.min(360, speed * 160));
    const face = Math.round((angle + extra) / 180) * 180;
    settle(face, Math.min(850, 250 + Math.abs(face - angle) * 1.6));
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(type, finish);
  // No visible flip button: keep the existing front/back action keyboard accessible.
  view.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    release();
    const face = Math.round((target ?? angle) / 180);
    settle((face + 1) * 180, 420);
  });
  show(0);
  return () => { release(); stop(); show(0); setHover(lastMouse); };
}
