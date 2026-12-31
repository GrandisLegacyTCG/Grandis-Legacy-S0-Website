/* Grandis Legacy v1.32.2 — opt-in, loss-reporting Season 1 -> Season 0 name migration.
 * No S1 card ID is used as a canonical mapping. IDs only help disambiguate class/type/rank.
 * Never edits the imported object; never applies a partial migration before confirmation.
 */
(function(global){
 'use strict';
 const str=x=>String(x??'').trim();
 const clean=x=>str(x).normalize('NFKC').replace(/[‘’`´]/g,"'").replace(/\s+/g,' ').toLocaleLowerCase('en');
 const codeClass={ARC:'Archer',CLE:'Cleric',MAG:'Mage',THF:'Thief',WAR:'Warrior'};
 const expandedType=x=>/^(hero|legacy|skill|item|event)$/i.test(str(x))?str(x).toLowerCase():'';
 const typeForId=id=>{const s=str(id).split('-');return s[2]?.startsWith('H')?'hero':s[2]?.startsWith('L')?'legacy':s[1]==='ITM'?'item':s[1]==='EVT'?'event':codeClass[s[1]]?'skill':''};
 const quantity=x=>{const n=Number(x??1);return Number.isSafeInteger(n)&&n>0&&n<=10000?n:0};
 function isSeason1(data){
  const doc=data?.deck?.main_deck?data.deck:data;
  const entries=doc?.main_deck||doc?.mainDeck||[];
  return data?.season==='S1'||(typeof data?.format==='string'&&/season\s*1/i.test(data.format))||
   (Array.isArray(entries)&&entries.some(row=>/^S1-/i.test(str(row.card_id||row.cardId||row.id))))||
   (data?.schema_version==='GL-DECK-1.0'&&data?.season!=='S0');
 }
 function migrate(data,source){
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid deck JSON object');
  const mainCards=source?.mainCards||[],legacyCards=source?.legacyCards||[],progressions=source?.legacyPackages||[];
  if(!mainCards.length||!legacyCards.length)throw Error('Season 0 catalog unavailable');
  const doc=data.deck&&Array.isArray(data.deck.main_deck)?data.deck:data;
  const main=doc.main_deck||doc.mainDeck;
  if(!Array.isArray(main))throw Error('The source deck has no main_deck array');
  const oldExpanded=Array.isArray(data.legacy_deck_expanded)?data.legacy_deck_expanded:Array.isArray(data.side_deck_expanded)?data.side_deck_expanded:[];
  const sourceSlots=Array.isArray(data.legacy_deck_package_slots)?data.legacy_deck_package_slots:Array.isArray(data.side_deck_package_slots)?data.side_deck_package_slots:[];
  const issues=[],deck=new Map(),summaries={source:0,matched:0,skipped:0,heroMatched:0,legacyMatched:0};
  function failure(kind,name,count,why){issues.push({kind,name:name||'(unnamed)',quantity:count,reason:why});if(kind==='Main')summaries.skipped+=count}
  function lookup(pool,name,family,baseClass,rank){
   const matches=pool.filter(card=>clean(card.name)===clean(name))
    .filter(card=>!family||String(card.family).toLowerCase()===family)
    .filter(card=>!baseClass||clean(card.classGroup)===clean(baseClass))
    .filter(card=>rank==null||Number(card.rank||card.rankNumeric||0)===rank);
   return matches.length===1?{card:matches[0]}:{reason:matches.length===0?'NOT FOUND':'AMBIGUOUS'};
  }
  for(const row of main){
   const n=quantity(row?.quantity??row?.qty??1),name=str(row?.card_name||row?.cardName||row?.name),oldId=str(row?.card_id||row?.cardId||row?.id),family=expandedType(row?.card_type||row?.family)||typeForId(oldId);
   if(!n){failure('Main',name,0,'INVALID QUANTITY');continue}
   summaries.source+=n;
   if(!name){failure('Main',oldId,n,'NAME MISSING');continue}
   if(family&&!['skill','item','event'].includes(family)){failure('Main',name,n,'TYPE INVALID');continue}
   let candidates=mainCards.filter(card=>clean(card.name)===clean(name)&&(!family||card.family.toLowerCase()===family));
   // The class prefix disambiguates duplicate Skill names, not the old numeric card ID.
   if((family==='skill'||!family)&&codeClass[oldId.split('-')[1]])candidates=candidates.filter(card=>clean(card.classGroup)===clean(codeClass[oldId.split('-')[1]]));
   if(candidates.length!==1){failure('Main',name,n,candidates.length?'AMBIGUOUS':'NOT FOUND');continue}
   const card=candidates[0];deck.set(card.id,(deck.get(card.id)||0)+n);summaries.matched+=n;
  }
  const slots=[null,null,null].map(()=>({progression:'',legacy:''}));
  const usedP=new Set(),usedL=new Set();
  const positions=['LEFT','CENTER','RIGHT'];
  sourceSlots.slice(0,3).forEach((slot,index)=>{
   const pos=str(slot.slot||positions[index]).toUpperCase(),idx=positions.indexOf(pos),target=idx<0?index:idx;
   const sourceHeroId=str(slot.progression||slot.progressionId),sourceLegacyId=str(slot.legacy||slot.legacyId);
   const sourceHero=oldExpanded.find(c=>c.card_id===sourceHeroId&&expandedType(c.card_type)==='hero');
   const fallbackHero=oldExpanded.find(c=>expandedType(c.card_type)==='hero'&&(str(c.package_id).startsWith(pos+'-')||str(c.package_name)===str(slot.package_name)));
   const hero=sourceHero||fallbackHero;
   const sourceClass=codeClass[sourceHeroId.split('-')[1]]||'';
   const name=str(hero?.card_name||hero?.cardName||'');
   let heroMatch=[];
   if(name)heroMatch=progressions.filter(p=>clean(p.name||p.lineage)===clean(name)&&(!sourceClass||clean(p.baseClass)===clean(sourceClass)));
   if(heroMatch.length===1&&!usedP.has(heroMatch[0].baseCardId)){
    slots[target].progression=heroMatch[0].baseCardId;usedP.add(heroMatch[0].baseCardId);summaries.heroMatched++;
   }else if(sourceHeroId)failure('Hero',name||sourceHeroId,1,!name?'NAME MISSING':heroMatch.length>1?'AMBIGUOUS':heroMatch.length===1?'DUPLICATE':'NOT FOUND');
   if(sourceLegacyId){
    const oldLegacy=oldExpanded.find(c=>c.card_id===sourceLegacyId&&expandedType(c.card_type)==='legacy')||
      oldExpanded.find(c=>expandedType(c.card_type)==='legacy'&&str(c.package_id).startsWith(pos+'-'));
    const oldName=str(oldLegacy?.card_name||oldLegacy?.cardName);
    const matches=oldName?legacyCards.filter(c=>c.family==='LegacyModeDefinition'&&clean(c.name)===clean(oldName)&&(!sourceClass||clean(c.classGroup)===clean(sourceClass))):[];
    if(matches.length===1&&!usedL.has(matches[0].id)&&slots[target].progression){slots[target].legacy=matches[0].id;usedL.add(matches[0].id);summaries.legacyMatched++}
    else failure('Legacy',oldName||sourceLegacyId,1,!oldName?'NAME MISSING':matches.length>1?'AMBIGUOUS':matches.length===1?'INCOMPATIBLE OR DUPLICATE':'NOT FOUND');
   }
  });
  const rows=[...deck].map(([card_id,quantity])=>({card_id,quantity}));
  const migrated={season:'S0',deck_name:str(data.deck_name||data.deckName||data.name)||'Migrated Season 1 Deck',main_deck:rows,
   legacy_deck_package_slots:slots,default_formation:Object.fromEntries(positions.map((p,i)=>[p,slots[i].progression]))};
  const excess=rows.filter(r=>r.quantity>(mainCards.find(c=>c.id===r.card_id)?.maxCopies||3));
  return {deck:migrated,summary:summaries,issues,copyLimitWarnings:excess.map(r=>`${mainCards.find(c=>c.id===r.card_id)?.name}: ×${r.quantity}`)};
 }
 global.GL_S1_TO_S0_IMPORT={isSeason1,migrate};
})(typeof window==='object'?window:globalThis);

/* Season 0 JSON import for both editors. Validate the original snapshot before
   converting any IDs. Only the caller can identify a built-in starter or draft. */
(function(global){
 'use strict';
 const lanes=['LEFT','CENTER','RIGHT'];
 const moves=new Map([
  ['ARC-029','ARC-028'],
  ['CLE-007','CLE-014'],['CLE-008','CLE-007'],['CLE-009','CLE-008'],
  ['CLE-010','CLE-009'],['CLE-011','CLE-010'],['CLE-012','CLE-011'],
  ['CLE-013','CLE-012'],['CLE-014','CLE-013'],['CLE-015','CLE-017'],
  ['WAR-012','WAR-011'],['WAR-013','WAR-012'],['WAR-014','WAR-013']
 ].map(([a,b])=>['S0-'+a,'S0-'+b]));
 const retired=new Map([
  ['S0-ARC-027','Sleeping Dart'],['S0-ARC-028','Midnight Lullaby'],
  ['S0-CLE-017','Lay on Hands'],['S0-CLE-023','Holy Light'],
  ['S0-MAG-014','Glacial Spike'],['S0-WAR-011','Side Step']
 ]);
 const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 function check(pass,message){if(!pass)throw Error(message)}
 function consistent(values,label,key=JSON.stringify){
  if(!values.length)return undefined;
  const first=key(values[0]);
  check(values.every(v=>key(v)===first),'Conflicting '+label+' entries. Check the original JSON before importing.');
  return values[0];
 }
 function sourceVersion(docs){
  const hints=[];
  for(const doc of docs){
   const tag=String(doc.source_authority||'');
   const authority=tag.match(/(?:Artwork|Cards?|MainDeck)[- _]*v?(2\.[0123])\b/i);
   if(authority)hints.push(authority[1]==='2.0'?'old':'current');
   if(/^R3\.\d+-MainDeck/i.test(tag))hints.push('old');
   for(const val of [doc.cards_version,doc.card_version,doc.card_set_version,doc.artwork_version]){
    if(/^v?2\.0(?:\.\d+)?$/i.test(val))hints.push('old');
    if(/^v?2\.[123](?:\.\d+)?$/i.test(val))hints.push('current');
   }
   const builder=String(doc.builder_version||'').trim().match(/^v?(\d+)\.(\d+)(?:\.\d+)?$/i);
   if(builder){
    if(+builder[1]===1)hints.push(+builder[2]<=73?'old':'current');
    if(+builder[1]===2&&+builder[2]<=3)hints.push('current');
   }
  }
  return new Set(hints).size===1?hints[0]:null;
 }
 function mainRows(rows,state){
  check(Array.isArray(rows),'Missing or invalid main_deck.');
  const seen=new Set();
  let total=0;
  return rows.map(row=>{
   check(record(row),'Invalid Main Deck entry.');
   const id=consistent(['card_id','cardId','id'].filter(k=>own(row,k)).map(k=>row[k]),'card ID');
   check(state.byId.has(id),'Unrecognized Season 0 card ID: '+String(id));
   const q=consistent(['quantity','qty'].filter(k=>own(row,k)).map(k=>row[k]),'quantity');
   check(Number.isSafeInteger(q)&&q>0,'Use a positive whole number for the quantity of '+id+'.');
   check(!seen.has(id),'Repeated Main Deck ID: '+id+'. Use one row per card ID.');
   seen.add(id);
   total+=q;
   check(total<=60,'Imported Main Deck exceeds the 60-card draft limit.');
   return [id,q];
  });
 }
 const byId=rows=>JSON.stringify([...rows].sort(([a],[b])=>a.localeCompare(b)));
 function formationSlots(docs,state,internal){
  const values=key=>docs.filter(doc=>own(doc,key)).map(doc=>doc[key]);
  const packages=values('legacy_packages').map(entries=>{
   check(Array.isArray(entries)&&entries.length<=3&&(internal||entries.length===3),'A 3v3 deck requires exactly three Hero packages.');
   return entries.map(p=>{
    const ids=p?.hero_rank_ids,hero=state.progressionById.get(ids?.[0]);
    check(hero&&Array.isArray(ids)&&ids.length===3&&ids.every((id,i)=>hero.cardIds[i]===id),'Invalid Hero progression. Check all three ranks.');
    return [hero.id,p.legacy_card_id??''];
   });
  });
  const slots=['legacy_deck_package_slots','side_deck_package_slots','legacySlots'].flatMap(values).map(entries=>{
   check(Array.isArray(entries)&&entries.length<=3&&(internal||entries.length===3),'A 3v3 deck requires exactly three Hero slots.');
   return entries.map(s=>{
    check(record(s),'Invalid Hero slot.');
    return [s.progression??s.progressionId??'',s.legacy??s.legacyId??''];
   });
  });
  const compact=rows=>rows.filter(([id])=>id);
  const source=consistent([...packages,...slots.map(compact)],'Hero or Legacy',byId);
  check(source&&(internal||source.length===3),'A 3v3 deck requires exactly three Heroes.');
  const heroes=new Set(),legacies=new Set();
  for(const [id,legacy] of source){
   const hero=state.progressionById.get(id);
   check(hero&&!heroes.has(id),'Unknown or duplicate Hero: '+id);
   heroes.add(id);
   if(internal&&legacy==='')continue;
   const card=state.legacyById.get(legacy);
   check(card?.family==='LegacyModeDefinition','Missing or unknown Legacy for '+id+'.');
   check(card.classGroup===hero.baseClass,'Legacy '+legacy+' is incompatible with '+id+'.');
   check(!legacies.has(legacy),'Duplicate Legacy: '+legacy+'.');
   legacies.add(legacy);
  }
  const positions=consistent([...values('default_formation'),...values('formation')].map(f=>{
   check(record(f),'Invalid formation.');
   return lanes.map(pos=>f[pos]??f[pos.toLowerCase()]??'');
  }),'formation');
  let ordered=slots[0]||source;
  if(positions){
   check(positions.filter(Boolean).length===heroes.size&&[...heroes].every(id=>positions.includes(id)),'Formation does not match the selected Heroes.');
   ordered=positions.map(id=>source.find(row=>row[0]===id)||['','']);
  }
  return lanes.map((_,i)=>({progressionId:ordered[i]?.[0]||'',legacyId:ordered[i]?.[1]||''}));
 }
 function checkResources(docs){
  const values=k=>docs.filter(doc=>own(doc,k)).map(doc=>doc[k]);
  const shards=values('shard_deck').map(rows=>{
   check(Array.isArray(rows),'Invalid Mana Deck.');
   return rows.map(s=>{
    check(record(s)&&Number.isSafeInteger(s.quantity)&&s.quantity>0,'Invalid Mana quantity.');
    check(s.kind==='MANA'||(s.kind==='CLASS'&&typeof s.class_name==='string'),'Invalid Mana entry.');
    return [s.kind+':'+(s.class_name||''),s.quantity];
   });
  });
  const chosen=consistent(shards,'Mana Deck',byId);
  const count=consistent([...values('racial_coins'),...values('racial_tokens')],'Racial Coin count');
  check(count===undefined||count===3,'A deck starts with three Racial Coins.');
  const races=consistent([...values('racial_coin_races'),...values('racial_token_races')],'Racial Coin races');
  check(races===undefined||(Array.isArray(races)&&races.length===3&&races.every(r=>r===null||['Human','Elf','Beastman','Dwarf','Dragonborn','Halfling'].includes(r))),'Invalid Racial Coin races.');
 }
 function prepare(data,state,origin='file',choice=null){
  check(record(data)&&(!own(data,'deck')||record(data.deck)),'Invalid deck JSON.');
  const docs=data.deck?[data.deck,data]:[data];
  const internal=origin==='workspace'||origin==='converted';
  for(const doc of docs){
   check(!doc.season||doc.season==='S0','Only Season 0 decks are supported.');
   if(!internal){
    for(const key of ['mode','format','game_mode','gameMode','match_format','deck_format']){
     if(doc[key])check(/^3\s*(?:vs?\.?|x|×)\s*3$/i.test(String(doc[key]).trim()),'Only 3v3 decks are supported.');
    }
    check(!/tutorial|2\s*(?:vs?\.?|x|×)\s*2/i.test([doc.schema,doc.schema_version].join(' ')),'Only 3v3 decks are supported.');
   }
  }
  const rows=consistent(docs.filter(d=>own(d,'main_deck')).map(d=>mainRows(d.main_deck,state)),'Main Deck',byId);
  check(rows,'Missing main_deck.');
  const slots=formationSlots(docs,state,internal);
  checkResources(docs);
  const mana=docs.find(d=>own(d,'shard_deck'))?.shard_deck;
  if(mana){const total=mana.reduce((n,x)=>n+x.quantity,0),colors=new Set(),allowed=new Set(global.GL_S0_LEGALITY.heroColorClasses(slots.filter(x=>x.progressionId).map(slot=>({hero_rank_ids:state.progressionById.get(slot.progressionId).cardIds})),global.GL_S0_CATALOG));let regular=0,regularEntries=0;
   check(mana.length<=6&&total===12,'Mana Deck must have exactly 12 Mana Cards.');
   for(const x of mana){if(x.kind==='MANA'){regular+=x.quantity;regularEntries++;check(regularEntries===1,'Duplicate Regular Mana entry.');continue}check(x.quantity===1&&!colors.has(x.class_name)&&allowed.has(x.class_name),'Invalid or nonmatching Color Mana: '+String(x.class_name));colors.add(x.class_name)}
   check(regular===12-colors.size,'Invalid Regular Mana quantity.');
  }
  const version=origin==='file'?(choice||sourceVersion(docs)):'current';
  if(!version&&rows.some(([id])=>moves.has(id)||retired.has(id)))return {needsVersion:true};
  const deck={},removed=[];
  // Always read the original ID once. A new ID may also be an old ID in the same file.
  for(const [id,q] of rows){
   if(version==='old'&&retired.has(id)){removed.push({id,name:retired.get(id),quantity:q});continue}
   const target=version==='old'?(moves.get(id)||id):id;
   check(state.byId.has(target)&&!own(deck,target),'Could not migrate '+id+' safely.');
   deck[target]=q;
  }
  check(!removed.length,'Missing or retired cards: '+removed.map(c=>c.name+' ('+c.id+')').join(', ')+'. Update the original deck before importing.');
  return {name:String(data.deck_name||data.deckName||data.name||'Imported Deck').slice(0,120),slots,deck,removed,mana:mana?mana.map(x=>({kind:x.kind,quantity:x.quantity,...(x.kind==='CLASS'?{class_name:x.class_name}:{})})):null};
 }
 async function review(data,state,confirm){
  let draft=prepare(data,state);
  if(draft.needsVersion){
   const choice=await confirm({eyebrow:'DECK IMPORT',title:'Which version created this deck?',
    message:'Some card IDs changed between versions. Choose the version used to export this file.',
    choices:[['old','Builder v1.73 or earlier (Cards v2.0)'],['current','Builder v1.74–v2.3 (Cards v2.1–v2.3)']],okLabel:'CONTINUE'});
   if(choice!=='old'&&choice!=='current')return null;
   draft=prepare(data,state,'file',choice);
  }
  if(draft.removed.length){
   const count=Object.values(draft.deck).reduce((a,b)=>a+b,0);
   const ok=await confirm({eyebrow:'DECK IMPORT',title:'Some cards have been removed',
    message:'These cards are no longer available. Continue to load <b>'+count+' Main Deck cards</b> without replacements. Please update your deck before exporting.',
    list:draft.removed.map(c=>({label:c.name+' ('+c.id+')',value:'×'+c.quantity})),okLabel:'CONTINUE'});
   if(!ok)return null;
  }
  return draft;
 }
 global.GL_S0_IMPORT={prepare,review};
})(window);
