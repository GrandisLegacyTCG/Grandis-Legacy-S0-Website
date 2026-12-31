/* Mirrors OSA season0-legality.cjs; deck-construction only. */
'use strict';
/* Player Development Rulebook v2.3 deck-construction validator for S0 draft decks.
   Separates explicitly codified deck rules from voluntary 'starter_safe' usability policy. */
const build=()=>window.GL_S0_CATALOG;
const classes={WAR:'Warrior',CLE:'Cleric',MAG:'Mage',THF:'Thief',ARC:'Archer'};
// UI labels only; the internal CLASS shard key remains unchanged for existing deck JSON.
const colorName=c=>({Warrior:'Red',Cleric:'White',Mage:'Blue',Thief:'Yellow',Archer:'Green'})[c]||c;
const rankExpected=['I','II','III'];
const norm=s=>String(s||'').trim().toLowerCase();
const getId=x=>typeof x==='string'?x:x?.card_id;
// Match only the Hero's actual Classes and learned progression, never every specialization of a base class.
function skillEligible(hero,card){
 return !!hero&&Number.isFinite(Number(hero.rank))&&(card?.eligible_rows||[]).some(row=>
  Number(hero.rank)>=Number(row.rank)&&
  [...(hero.accessible_class_path||[]),...(hero.active_lineages||[])].some(cl=>norm(cl)===norm(row.class_name)));
}
function validateDeck(deck,catalog=build(),options={}){
 const strict=options.policy==='starter_safe';const errors=[],warnings=[];
 const err=m=>errors.push(m), warn=m=>warnings.push(m);
 const all=new Map(catalog.cards.map(c=>[c.card_id,c]));
 const main=deck?.main_deck,packages=deck?.legacy_packages,shards=deck?.shard_deck;
 if(!Array.isArray(main))err('main_deck must be array');
 if(!Array.isArray(packages))err('legacy_packages must be array');
 if(!Array.isArray(shards))err('shard_deck must be array');
 const qmap=new Map();let sum=0;
 for(const entry of Array.isArray(main)?main:[]){const id=getId(entry),qty=typeof entry==='string'?1:entry?.quantity;
  if(!id||!Number.isSafeInteger(qty)||qty<=0){err('Main entry requires card_id and positive integer quantity');continue;}
  qmap.set(id,(qmap.get(id)||0)+qty);sum+=qty;
 }
 if(sum!==50)err(`Main Deck must have exactly 50 cards, got ${sum}`);

 const ultimateOwners=new Map();let ultimateCount=0;
 for(const [id,qty] of qmap){const c=all.get(id);
  if(!c){err(`Unknown/unavailable Main Deck card: ${id}`);continue;}
  if(!['Skill','Event','Item'].includes(c.family)){err(`Non-Main card in Main Deck: ${id}`);continue;}
  const cap=c.is_ultimate||c.is_special_event?1:3;
  if(qty>cap)err(`${id} exceeds ${cap}-copy limit (${qty})`);
  if(c.is_ultimate){
   ultimateCount+=qty;
   const owner=norm(c.ultimate_owner);
   if(owner)ultimateOwners.set(owner,(ultimateOwners.get(owner)||0)+qty);else err(`${id} has no Ultimate owner metadata`);
  }
 }
 // Development Rulebook v2.3 p.5: no more than one Ultimate per Hero or three Ultimates total.
 if(ultimateCount>3)err(`Main Deck may contain at most 3 Ultimate Cards, got ${ultimateCount}`);
 for(const [owner,qty] of ultimateOwners){
  if(qty>1)err(`Main Deck may contain at most 1 Ultimate for Hero ${owner}, got ${qty}`);
 }
 const goodPacks=[],usedHeroIds=new Set(),usedProgressions=new Set(),usedLegacyIds=new Set();
 const pk=Array.isArray(packages)?packages:[];
 if(pk.length!==3)err(`Legacy Deck requires exactly 3 Hero progression packages, got ${pk.length}`);
 for(let k=0;k<pk.length;k++){
  const p=pk[k],arr=p?.hero_rank_ids,legacy=p?.legacy_card_id;
  if(!Array.isArray(arr)||arr.length!==3||!legacy){err(`Legacy package ${k+1} requires three Hero ranks and one Legacy`);continue;}
  const heroes=arr.map(id=>all.get(id));
  if(heroes.some(c=>!c||c.family!=='Hero')){err(`Legacy package ${k+1}: missing/invalid Hero`);continue;}
  for(let i=0;i<3;i++){const h=heroes[i];if(h.rank!==i+1)err(`Package ${k+1}: ${h.card_id} must be Rank ${rankExpected[i]}`);
   if(usedHeroIds.has(h.card_id))err(`Hero used in multiple packages: ${h.card_id}`);usedHeroIds.add(h.card_id);
  }
  const line=heroes[0].progression_id,base=heroes[0].base_class;
  if(heroes.some(h=>h.progression_id!==line||h.base_class!==base))err(`Package ${k+1}: Hero ranks must be same progression/Base Class`);
  if(usedProgressions.has(line))err(`Duplicate progression package: ${line}`);usedProgressions.add(line);
  if(usedLegacyIds.has(legacy))err(`Duplicate Legacy Card: ${legacy}`);usedLegacyIds.add(legacy);
  const lc=all.get(legacy);
  if(!lc||lc.family!=='Legacy')err(`Package ${k+1}: unknown Legacy ${legacy}`);
  else if(norm(lc.legacy_required_class)!==norm(base))err(`Package ${k+1}: Legacy ${legacy} requires ${lc.legacy_required_class}, selected Hero is ${base}`);
  goodPacks.push({line,base,heroes,legacy});
 }
 // Exactly 12 Legacy cards is implied by 3 well-formed 4-card packages; fail if not.
 if(goodPacks.length!==3)err(`Legacy Deck cannot form twelve valid cards from ${goodPacks.length} packages`);
 const shardMap=new Map();let shTotal=0,mana=0,regularEntries=0;
 for(const s of Array.isArray(shards)?shards:[]){const q=s?.quantity;
  if(!Number.isSafeInteger(q)||q<1){err('Shard quantity must be positive integer');continue;}shTotal+=q;
  const kind=String(s.kind||'').toUpperCase();
  if(kind==='MANA'){mana+=q;regularEntries++;if(regularEntries>1)err('Duplicate Regular Mana entry');}
  else if(kind==='CLASS'){
   const cl=Object.values(classes).find(x=>norm(x)===norm(s.class_name));if(!cl){err(`Invalid Color Mana Shard Class ${s.class_name}`);continue;}
   shardMap.set(cl,(shardMap.get(cl)||0)+q);
  }else err(`Invalid Shard kind: ${kind}`);
 }
 if(shTotal!==12)err(`Mana Deck must have exactly 12 Mana Shards, got ${shTotal}`);
 // Development Rulebook v2.3, p.5: a Mana Deck can contain any color, at most
 // one Shard of each color, with Regular Mana Shards filling the other slots.
 // Do not force colors from selected Ultimate Skills or selected Heroes here.
 // Hero-derived colors are the Deck Builder's automatic composition policy.
 const allowedColors=new Set(heroColorClasses(pk,catalog));
 for(const [c,q] of shardMap){
  if(!allowedColors.has(c))err(`${colorName(c)} Mana Shard is not a color of this deck`);
  if(q>1)err(`${colorName(c)} Mana Shard exceeds 1`);
 }
 if(mana!==12-[...shardMap.values()].reduce((sum,q)=>sum+q,0))
  err(`Regular Mana Shards do not match the chosen Color Mana Shards`);
 // Usability advisories, not invented Rulebook deck restrictions.
 const chosenHeroes=goodPacks.flatMap(p=>p.heroes);
 
 for(const [id,qty] of qmap){const c=all.get(id);if(!c||c.family!=='Skill')continue;
  const candidates=chosenHeroes.filter(h=>skillEligible(h,c));
  if(!candidates.length){const message=`${id} has no eligible Hero user in selected progressions`;if(strict)err(message);else warn(message);}
  if(c.is_ultimate){const required=c.ultimate_owner;
   if(!required){warn(`${id} owner text needs manual verification: ${c.ultimate_restriction}`);continue;}
   const matching=candidates.some(h=>norm(h.name).startsWith(norm(required)+' '));
   if(!matching){const message=`${id} requires Ultimate owner ${required} among selected Hero progressions`;
    if(strict)err(message);else warn(message);}
  }
 }
 return {ok:errors.length===0,errors,warnings,summary:{main_deck:sum,legacy_deck:goodPacks.length*4,legacy_packages:pk.length,shard_deck:shTotal,color_classes:[...shardMap.keys()].sort(),hero_color_classes:heroColorClasses(pk,catalog),ultimate_cards:ultimateCount,policy:strict?'starter_safe':'rulebook'}};
}
// Read Rank III lineages for the full Hero progression. Pure Heroes have
// one base lineage; hybrids have two different color lineages. Counting only
// Rank I would omit the hybrid's second Color Mana Shard.
function heroColorClasses(packages,catalog=build()){
 const index=new Map((catalog?.cards||[]).map(card=>[card.card_id,card]));
 const colors=new Set(),known=new Set(Object.values(classes));
 for(const pack of Array.isArray(packages)?packages:[]){
  const heroes=(pack?.hero_rank_ids||[]).map(id=>index.get(id)).filter(card=>card?.family==='Hero');
  const highest=heroes.sort((a,b)=>(b.rank||0)-(a.rank||0))[0];
  if(!highest)continue;
  for(const name of [highest.base_class,...(highest.active_lineages||[])]){
   if(known.has(name))colors.add(name);
  }
 }
 return [...colors].sort();
}
function deriveShardDeck(main,catalog=build(),legacy_packages=[]){
 const heroColors=heroColorClasses(legacy_packages,catalog);
 return [{kind:'MANA',quantity:12-heroColors.length},...heroColors.map(class_name=>({kind:'CLASS',class_name,quantity:1}))];
}
window.GL_S0_LEGALITY={validateDeck,deriveShardDeck,heroColorClasses,skillEligible};
