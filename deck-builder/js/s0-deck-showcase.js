'use strict';
/* Grandis Legacy: Full Deck Showcase shared by both builder styles.
   The showcase is a read-only projection of the *current* deck state; the
   existing construction, validation and JSON import/export remain authoritative. */
(function(){
  const CLASS_COLORS={Archer:'Green',Cleric:'White',Mage:'Blue',Thief:'Yellow',Warrior:'Red'};
  const MANA_IDS={Regular:'S0-MAN-001',Red:'S0-MAN-002',Blue:'S0-MAN-003',White:'S0-MAN-004',Yellow:'S0-MAN-005',Green:'S0-MAN-006'};
  const ORDER={Skill:0,Event:1,Item:2};
  const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const positive=n=>Math.max(0,Math.trunc(Number(n)||0));
  function manaEntries(shards,assetRoot){
    return (shards||[]).filter(x=>positive(x.quantity)>0).map(entry=>{
      const color=entry.kind==='MANA'?'Regular':CLASS_COLORS[entry.class_name];
      if(!color||!MANA_IDS[color])return null;
      const id=MANA_IDS[color];
      return {id,name:color==='Regular'?'Regular Mana Shard':`${color} Mana Shard`,
        short:color==='Regular'?'REGULAR MANA':`${entry.class_name.toUpperCase()} · SPECIAL`,
        quantity:positive(entry.quantity),thumb:window.GL_S0_CARD_THUMBNAILS?.[id],image:`/card-art/${id}.webp?v=s0-v23-20261231`,color};
    }).filter(Boolean);
  }
  function stack(card,qty,opts={}){
    if(!card)return '<div class="gls-placeholder">Empty</div>';
    const label=opts.label||card.name||card.id||'Card',click=opts.clickable!==false;
    const alt=escapeHtml(label),id=escapeHtml(card.id||'');
    const preview=escapeHtml(card.thumb||card.image||'');
    const artwork=escapeHtml(card.image||'');
    const attrs=click&&id?` data-showcase-card-id="${id}" aria-label="Review ${alt}"`:` aria-label="${alt}"`;
    const tag=click&&id?'button':'div';
    return `<${tag} class="gls-stack"${click&&id?' type="button"':''}${attrs} title="${alt}">
      ${qty>2?`<img class="gls-art gls-rear2" src="${preview}" alt="" aria-hidden="true">`:''}
      ${qty>1?`<img class="gls-art gls-rear1" src="${preview}" alt="" aria-hidden="true">`:''}
      <img class="gls-art gls-front" src="${preview}" data-gl-original-src="${artwork}" alt="${alt}" loading="eager" decoding="async">
      ${opts.quantity?`<span class="gls-badge">×${qty}</span>`:''}
    </${tag}>`;
  }
  function sectionHead(label,title,count,limit){
    return `<div class="gls-section-head"><div><span class="gls-section-label">${escapeHtml(label)}</span><h3 class="gls-section-title">${escapeHtml(title)}</h3></div><div class="gls-section-total"><strong>${count}</strong><span>/ ${limit}</span></div></div>`;
  }
  function mainSort(a,b){return (ORDER[a.family]??9)-(ORDER[b.family]??9)||String(a.id).localeCompare(String(b.id),undefined,{numeric:true})}
  function prepare(model){
    const main=(model.main||[]).filter(x=>positive(x.quantity)>0).map(x=>({...x,quantity:positive(x.quantity)})).sort(mainSort);
    const legacy=(model.legacy||[]).slice(0,3).map(p=>({...p,cards:(p.cards||[]).slice(0,3)}));
    const mana=manaEntries(model.shards,model.assetRoot||'');
    const mainTotal=main.reduce((s,x)=>s+x.quantity,0),legacyTotal=legacy.reduce((s,x)=>s+x.cards.length+(x.legacy?1:0),0);
    const manaTotal=mana.reduce((s,x)=>s+x.quantity,0);
    const counts={Skill:0,Event:0,Item:0};main.forEach(x=>{counts[x.family]=(counts[x.family]||0)+x.quantity});
    const complete=mainTotal===50&&legacyTotal===12&&manaTotal===12;
    const status=model.valid?'Deck Valid':complete?'Deck Invalid':'Deck Incomplete';
    return {...model,tokenImage:'/assets/ui/Racial-Token-Head.webp',main,legacy,mana,mainTotal,legacyTotal,manaTotal,counts,status,complete,allTotal:mainTotal+legacyTotal+manaTotal};
  }
  function render(root,model){
    const m=prepare(model);root.glShowcaseModel=m;root.classList.toggle('gls-many-mana',m.mana.length>4);
    const heroHtml=Array.from({length:3},(_,index)=>{
      const pkg=m.legacy[index];
      if(!pkg)return `<div class="gls-package"><div class="gls-package-header"><strong>Hero Progression ${index+1}</strong></div><div class="gls-placeholder">Select a Hero</div></div>`;
      const heroCards=pkg.cards.map((card,i)=>`<div class="gls-hero-card">${stack(card,1)}<span class="gls-hero-rank">RANK ${['I','II','III'][i]}</span></div>`).join('');
      const last=`<div class="gls-hero-card">${pkg.legacy?stack(pkg.legacy,1):'<div class="gls-placeholder">No Legacy</div>'}<span class="gls-hero-rank">LEGACY</span></div>`;
      return `<div class="gls-package"><div class="gls-package-header"><strong title="${escapeHtml(pkg.name)}">${escapeHtml(pkg.name)}</strong><small>${escapeHtml(pkg.baseClass)}</small></div><div class="gls-progression">${heroCards}${last}</div></div>`;
    }).join('');
    const manaHtml=m.mana.map(card=>`<div class="gls-mana-item">${stack(card,card.quantity,{quantity:true})}<div class="gls-mana-name" title="${escapeHtml(card.name)}">${escapeHtml(card.name)}</div><div class="gls-mana-kind">${escapeHtml(card.short)}</div></div>`).join('')||'<div class="gls-empty-msg">No Mana cards</div>';
    const mainHtml=m.main.map(card=>`<div class="gls-main-item">${stack(card,card.quantity,{quantity:true})}</div>`).join('')||'<div class="gls-empty-msg">No Main Deck cards yet.</div>';
    const statusClass=m.valid?'':m.complete?'invalid':'incomplete';
    root.innerHTML=`<div class="gls-header">
      <img class="gls-logo" src="${escapeHtml(m.logo)}" alt="Grandis Legacy">
      <div class="gls-head-copy"><span class="gls-kicker">DECK VIEW</span><h2 class="gls-title">${escapeHtml(m.name||'New Deck')}</h2><p class="gls-subtitle">Legacy Deck · Mana Deck · Main Deck</p></div>
      <div class="gls-header-status"><span class="gls-valid ${statusClass}">${m.status}</span><span class="gls-total"><strong>${m.allTotal}</strong><small>TOTAL CARDS</small></span></div>
    </div>
    <div class="gls-upper"><section class="gls-section">${sectionHead('LEGACY DECK','Heroes & Legacies',m.legacyTotal,12)}<div class="gls-legacy-grid">${heroHtml}</div></section>
    <section class="gls-section">${sectionHead('MANA DECK','Mana Shards',m.manaTotal,12)}<div class="gls-mana-grid" data-piles="${m.mana.length}">${manaHtml}</div></section></div>
    <section class="gls-section">${sectionHead('MAIN DECK','Skill · Event · Item',m.mainTotal,50)}<div class="gls-main-body">
      <div class="gls-summary"><span>Skills <strong>${m.counts.Skill||0}</strong></span><span>Events <strong>${m.counts.Event||0}</strong></span><span>Items <strong>${m.counts.Item||0}</strong></span><span class="gls-unique">${m.main.length} UNIQUE CARDS</span></div>
      <div class="gls-main-grid">${mainHtml}</div>
    </div></section>`;
  }

  /* Fixed-resolution PNG drawing uses the exact same deck model as the preview.
     It never captures the visible viewport or scrollbars, and includes all cards. */
  // Local files have opaque origins in Firefox. Decode embedded copies only for offline export.
  const bundleURL=new URL('s0-png-art.js?v=s0-v23-20261231',document.currentScript.src);
  let pendingArt;
  function offlineArt(){
    if(!pendingArt)pendingArt=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=bundleURL.href;
      script.onload=()=>{
        if(!window.GL_PNG_ART)return script.onerror();
        const melody=document.createElement('script');
        melody.src=new URL('s0-png-art-melody.js?v=barddraw1',bundleURL.href).href;
        melody.onload=()=>{
          const lucien=document.createElement('script');
          lucien.src=new URL('s0-png-art-lucien.js?v=lucien0101',bundleURL.href).href;
          lucien.onload=async()=>{try{for(let i=1;i<=6;i++){await new Promise((ok,fail)=>{const update=document.createElement('script');update.src=new URL('s0-png-art-20270102-'+i+'.js?v=20270102',bundleURL.href).href;update.onload=ok;update.onerror=fail;document.head.appendChild(update);});}resolve(window.GL_PNG_ART);}catch(e){pendingArt=null;reject(Error('Updated card artwork could not load.'));}};
          lucien.onerror=()=>{pendingArt=null;lucien.remove();melody.remove();script.remove();reject(Error('Updated Lucien artwork could not load.'));};
          document.head.appendChild(lucien);
        };
        melody.onerror=()=>{pendingArt=null;melody.remove();script.remove();reject(Error('Updated Melody artwork could not load.'));};
        document.head.appendChild(melody);
      };
      script.onerror=()=>{
        pendingArt=null;
        script.remove();
        reject(Error('Extract the full ZIP including js/s0-png-art.js before exporting.'));
      };
      document.head.appendChild(script);
    });
    return pendingArt;
  }
  const imageCache=new Map();
  function loadImage(url,fallback){
    if(imageCache.has(url))return imageCache.get(url);
    const promise=new Promise((resolve,reject)=>{
      const img=new Image();img.decoding='async';if(location.protocol!=='file:')img.crossOrigin='anonymous';
      img.onload=()=>img.naturalWidth?resolve(img):reject(Error('Invalid artwork: '+url));
      img.onerror=()=>{
        if(fallback&&fallback!==url)loadImage(fallback).then(resolve,reject);
        else reject(Error('Card artwork could not load: '+url));
      };
      img.src=url;
    });
    imageCache.set(url,promise);return promise;
  }
  async function loadArtwork(m){
    const entries=[{image:m.logo},{image:m.tokenImage}];
    m.legacy.forEach(p=>{entries.push(...p.cards);if(p.legacy)entries.push(p.legacy)});
    entries.push(...m.mana,...m.main);
    const unique=[...new Map(entries.filter(x=>x?.image).map(x=>[x.image,x])).values()];
    const embedded=location.protocol==='file:'?await offlineArt():null;
    const art=new Map();let next=0;
    async function worker(){while(next<unique.length){const e=unique[next++];
      const key=new URL(e.image,document.baseURI).pathname.split('/').pop();
      const src=embedded?embedded[key]:e.image;
      if(!src)throw Error('Missing export artwork: '+key);
      art.set(e.image,await loadImage(src,e.thumb));
    }}
    await Promise.all(Array.from({length:Math.min(7,unique.length)},worker));return art;
  }
  function rounded(ctx,x,y,w,h,r,fill,stroke){
    ctx.beginPath();
    if(typeof ctx.roundRect==='function')ctx.roundRect(x,y,w,h,r);
    else{
      // Browsers without roundRect can trace the same circular corners.
      const radius=Math.min(r,w/2,h/2);
      ctx.moveTo(x+radius,y);
      ctx.arcTo(x+w,y,x+w,y+h,radius);
      ctx.arcTo(x+w,y+h,x,y+h,radius);
      ctx.arcTo(x,y+h,x,y,radius);
      ctx.arcTo(x,y,x+w,y,radius);
      ctx.closePath();
    }
    if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}
  }
  function txt(ctx,text,x,y,size=13,color='#fff',weight='700',maxWidth){
    ctx.fillStyle=color;ctx.font=`${weight} ${size}px "Noto Sans",Arial,sans-serif`;
    ctx.fillText(String(text??''),x,y,maxWidth);
  }
  function titleBlock(ctx,label,title,x,y){txt(ctx,label,x,y,11,'#e5be73','900');txt(ctx,title,x,y+24,19,'#fff','800')}
  function drawStack(ctx,img,x,y,w,h,qty=1,showQty=false){
    if(!img)return;
    if(qty>2){ctx.globalAlpha=.53;ctx.drawImage(img,x+7,y+6,w,h);ctx.globalAlpha=1}
    if(qty>1){ctx.globalAlpha=.68;ctx.drawImage(img,x+4,y+3,w,h);ctx.globalAlpha=1}
    ctx.drawImage(img,x,y,w,h);
    if(showQty){const text=`×${qty}`,badgeW=Math.max(39,text.length*12+11);
      rounded(ctx,x+5,y+h-31,badgeW,27,5,'#11141af5','#777d8c');txt(ctx,text,x+10,y+h-12,16,'#fff','900')}
  }
  function fitLabel(ctx,text,x,y,maxWidth,size=12,color='#eee'){txt(ctx,text,x,y,size,color,'800',maxWidth)}
  async function createPngBlob(m){
    const art=await loadArtwork(m);
    const cols=13,mainRows=Math.ceil(m.main.length/cols);
    const manaRows=1;
    const upperH=208,headerH=83,mainTop=headerH+upperH+17;
    const mainBodyH=55+Math.max(0,mainRows)*(156+8)+22;
    const W=1600,H=mainTop+mainBodyH+17;
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas is not available');
    ctx.fillStyle='#101116';ctx.fillRect(0,0,W,H);
    rounded(ctx,12,10,W-24,H-20,12,'#242630','#484b57');
    rounded(ctx,12,10,W-24,headerH,8,'#1b1d27');
    ctx.strokeStyle='#484b57';ctx.beginPath();ctx.moveTo(13,headerH+10);ctx.lineTo(W-13,headerH+10);ctx.stroke();
    const logo=art.get(m.logo);if(logo){const logoW=148,logoH=Math.min(50,logoW*logo.naturalHeight/logo.naturalWidth);ctx.drawImage(logo,30,24,logoW,logoH)}
    txt(ctx,'DECK VIEW',198,30,10,'#e5be73','900');fitLabel(ctx,m.name||'New Deck',198,60,760,27,'#fff');
    txt(ctx,'Legacy Deck  ·  Mana Deck  ·  Main Deck',198,78,11,'#aeb4c3','600');
    // Starting resources are separate from the deck's card count.
    txt(ctx,'RACIAL COINS',1045,32,11,'#e5be73','900');
    for(let i=0;i<3;i++)ctx.drawImage(art.get(m.tokenImage),1044+i*46,38,42,42);
    rounded(ctx,1260,31,132,31,16,m.valid?'#173421':m.complete?'#401e23':'#3b301b',m.valid?'#397451':m.complete?'#b3665b':'#9a7a3b');
    txt(ctx,m.status,1272,51,12,m.valid?'#9deab3':m.complete?'#ffb2a4':'#efd28a','800',113);
    txt(ctx,String(m.allTotal),1440,55,27,'#fff','900');txt(ctx,'TOTAL CARDS',1438,72,9,'#aeb4c3','800');
    const ux=23,uy=headerH+17,legacyW=m.mana.length>4?1045:1165,manaX=ux+legacyW+9,manaW=W-manaX-23;
    const panel=(x,y,w,h)=>{rounded(ctx,x,y,w,h,7,'#1b1d27','#454957');ctx.fillStyle='#1e202a';ctx.fillRect(x+1,y+1,w-2,43);ctx.strokeStyle='#363a46';ctx.beginPath();ctx.moveTo(x,y+43);ctx.lineTo(x+w,y+43);ctx.stroke()};
    panel(ux,uy,legacyW,upperH);panel(manaX,uy,manaW,upperH);
    titleBlock(ctx,'LEGACY DECK','Heroes & Legacies',ux+12,uy+16);txt(ctx,`${m.legacyTotal} / 12`,ux+legacyW-82,uy+31,17);
    titleBlock(ctx,'MANA DECK','Mana Shards',manaX+12,uy+16);txt(ctx,`${m.manaTotal} / 12`,manaX+manaW-68,uy+31,15);
    const py=uy+49,gap=7,pkgW=(legacyW-24-2*gap)/3,pkgH=upperH-57;
    for(let i=0;i<3;i++){
      const px=ux+8+i*(pkgW+gap),p=m.legacy[i];
      rounded(ctx,px,py,pkgW,pkgH,5,'#222530','#414552');
      if(!p){fitLabel(ctx,'Select Hero',px+12,py+25,pkgW-20);continue}
      fitLabel(ctx,p.name,px+9,py+17,pkgW-68,13);txt(ctx,p.baseClass||'',px+pkgW-65,py+17,11,'#e5be73','800',58);
      const cardGap=6,cardW=Math.min(78,(pkgW-22-3*cardGap)/4),cardH=cardW*7/5;
      const rowX=px+(pkgW-(cardW*4+cardGap*3))/2,rowY=py+27;
      const cardList=[...p.cards,p.legacy].slice(0,4);
      cardList.forEach((c,j)=>{
        const x=rowX+j*(cardW+cardGap);
        if(c?.image)drawStack(ctx,art.get(c.image),x,rowY,cardW,cardH);
        txt(ctx,j===3?'LEGACY':`RANK ${['I','II','III'][j]}`,x,rowY+cardH+15,9,j===3?'#e5be73':'#c2c5ce','900');
      });
    }
    const manaCols=Math.max(1,Math.min(6,m.mana.length)),manaGap=5,
      manaCellW=(manaW-16-(manaCols-1)*manaGap)/manaCols,manaCellH=(upperH-55-(manaRows-1)*5)/manaRows;
    m.mana.forEach((card,i)=>{
      const row=Math.floor(i/manaCols),col=i%manaCols;
      const x=manaX+8+col*(manaCellW+manaGap),y=py+row*(manaCellH+5);
      rounded(ctx,x,y,manaCellW,manaCellH,5,'#222530','#414552');
      const maxH=manaCellH-31,cardW=Math.min(manaCellW-13,maxH*5/7,77),cardH=cardW*7/5;
      drawStack(ctx,art.get(card.image),x+(manaCellW-cardW)/2,y+5,cardW,cardH,card.quantity,true);
      fitLabel(ctx,card.color==='Regular'?'Regular Mana':`${card.color} Mana`,x+5,y+cardH+19,manaCellW-8,9);
    });
    const mx=23,my=mainTop,mw=W-46,mh=H-my-16;panel(mx,my,mw,mh);
    titleBlock(ctx,'MAIN DECK','Skill · Event · Item',mx+13,my+15);txt(ctx,`${m.mainTotal} / 50`,mx+mw-93,my+32,19);
    const summaryY=my+64;
    txt(ctx,`Skills ${m.counts.Skill||0}     Events ${m.counts.Event||0}     Items ${m.counts.Item||0}`,mx+15,summaryY,12,'#abb4c6','650');
    txt(ctx,`${m.main.length} UNIQUE CARDS`,mx+mw-147,summaryY,10,'#aeb4c3','800');
    ctx.strokeStyle='#363a46';ctx.beginPath();ctx.moveTo(mx+11,summaryY+6);ctx.lineTo(mx+mw-11,summaryY+6);ctx.stroke();
    const startY=summaryY+16,cellW=(mw-24)/cols,cardH=149,cardW=cardH*5/7;
    m.main.forEach((card,i)=>{
      const col=i%cols,row=Math.floor(i/cols),cellX=mx+12+col*cellW;
      const x=cellX+(cellW-cardW)/2,y=startY+row*(156+8);
      drawStack(ctx,art.get(card.image),x,y,cardW,cardH,card.quantity,true);
    });
    return new Promise((resolve,reject)=>{
      try{canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG encoding failed')),'image/png');}
      catch(e){reject(e)}
    });
  }
  async function exportPNG(root){
    const m=root.glShowcaseModel;
    if(!m)throw Error('Open Deck View before exporting');
    const png=await createPngBlob(m),url=URL.createObjectURL(png);
    try{
      const a=document.createElement('a');a.href=url;
      a.download=(m.name||'Grandis Legacy Deck').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'-').trim().slice(0,90)+' - Grandis Legacy.png';
      document.body.appendChild(a);a.click();a.remove();
    }finally{setTimeout(()=>URL.revokeObjectURL(url),3000)}
    return png;
  }
  window.GL_S0_DECK_SHOWCASE={render,exportPNG,prepare,manaEntries,createPngBlob};
})();
