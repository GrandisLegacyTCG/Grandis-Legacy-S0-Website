/* Grandis Legacy Season 0 — shared modal presentation and actions, v1.52.
   Both Deck Builder styles consume these helpers; only navigation differs. */
(function(global){
  'use strict';
  function starterMarkup(starters, progressionById, cover, escapeHtml){
    return starters.map((starter,index)=>{
      const raw=String(starter.deck_name||`Starter ${index+1}`).replace(/^Starter\s*\d+\s*[-–—]\s*/i,'');
      const name=raw.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\//g,' / ');
      const classes=(starter.legacy_deck_package_slots||[])
        .map(slot=>progressionById.get(slot.progression)?.baseClass).filter(Boolean).join(' • ');
      return `<button class="starter-option" type="button" data-starter-index="${index}"><span>STARTER ${index+1}</span><img src="${escapeHtml(cover(starter,index))}" alt=""><strong>${escapeHtml(name)}</strong><small>${escapeHtml(classes)}</small></button>`;
    }).join('');
  }
  function askConfirm(options,escapeHtml){
    const {eyebrow='CONFIRM',title,message,list=[],okLabel='OK',danger=false}=options;
    const get=id=>document.getElementById(id);
    return new Promise(resolve=>{
      const dialog=get('confirmDialog');
      const finish=accepted=>{if(dialog.open)dialog.close();cleanup();resolve(accepted)};
      const cleanup=()=>{
        get('confirmOk').onclick=null;get('confirmCancel').onclick=null;get('confirmClose').onclick=null;dialog.oncancel=null;
        get('confirmOk').disabled=false;
      };
      get('confirmEyebrow').textContent=eyebrow;
      get('confirmTitle').textContent=title||'Confirm action';
      get('confirmMessage').innerHTML=message||'';
      const details=get('confirmList');
      details.hidden=!list.length;
      details.innerHTML=list.map(item=>`<div class="confirm-item"><span>${escapeHtml(item.label)}</span><b>${escapeHtml(item.value)}</b></div>`).join('');
      get('confirmOk').textContent=okLabel;
      get('confirmOk').className=danger?'danger':'primary';
      const ok=get('confirmOk');
      ok.disabled=false;
      ok.onclick=()=>finish(true);
      if(options.choices){
        const selector=document.createElement('select');
        selector.id='importSourceVersion';
        selector.setAttribute('aria-label','Source version');
        selector.style.cssText='display:block;width:100%;margin-top:12px;min-height:40px;padding:6px;color:#f5f3ed;background:#30343e;border:1px solid #727685;border-radius:6px;font-size:13px';
        selector.add(new Option('Select a version','',true,true));
        selector.options[0].disabled=true;
        for(const [value,label] of options.choices)selector.add(new Option(label,value));
        get('confirmMessage').appendChild(selector);
        ok.disabled=true;
        selector.onchange=()=>{ok.disabled=!selector.value};
        ok.onclick=()=>{if(selector.value)finish(selector.value)};
      }
      get('confirmCancel').onclick=()=>finish(false);
      get('confirmClose').onclick=()=>finish(false);
      dialog.oncancel=event=>{event.preventDefault();finish(false)};
      if(!dialog.open)dialog.showModal();
      dialog.querySelector('.confirm-card').scrollTop=0;
      details.scrollTop=0;
      if(options.choices)get('importSourceVersion').focus();
    });
  }
  global.GL_S0_MODAL={starterMarkup,askConfirm};
})(window);
