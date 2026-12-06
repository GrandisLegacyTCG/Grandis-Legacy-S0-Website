/* Tutorial v0.10. F56 Instructor-first, delayed Strategic Advisor. Observes public presentation and the player's own Hand.
 * No action synthesis, event cancellation, lesson gate, AI pause or state mutation. */
(()=>{'use strict';
 const E=()=>window.GL_GAME_ENGINE,U=()=>window.GL_GAME_UI,touch=()=>window.GL_PLATFORM?.isTouch?.()===true;
 const qs=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],state=()=>U()?.state?.();
 const card=id=>E()?.cardView?.(id)||{},review=id=>window.GL_DB166_REVIEW_CARDS?.[id]||{};
 const phaseTips={Draw:'Your Heroes become Ready, then you Draw and gain Mana Shards. A Hero still Casting stays Exhausted.',Deploy:'Prepare for battle: use Tactical or Support Skills, Items, Events or Abilities. Check Mana, Class and Rank requirements.',Battle:'Play Attack Skills with Ready Heroes. Position determines which enemies you can attack. Your opponent may Respond.',Reform:'Tribute up to two Skills for EXP. Rank Up at 300 or 700 EXP to unlock stronger Skills and gain 1 Mana Regen.',End:'Poison deals damage before Status durations decrease. Casting Time updates; discard down to 10 cards if needed.'};
 const ADVISOR_DELAY_MS=60000;let phaseClockKey='',phaseEnteredAt=0;
 const lessonDuration=text=>Math.max(6500,Math.min(16000,1800+String(text||'').length*65));
 const firstTurn='You go first! You skip your first Draw and cannot Attack this turn. Mana Regen still applies.';
 const keywordTips={MELEE:'MELEE can only target the directly opposite Active Hero.',RANGE:'RANGE allows attacks outside normal Area of Attack. MELEE takes priority.',PIERCING:'PIERCING attacks cannot be Blocked.','SURE HIT':'SURE HIT attacks cannot be Dodged.',BLOCK:'BLOCK reduces incoming Attack damage by the stated amount.',DODGE:'DODGE avoids an Attack.',BUFF:'BUFF Skills and Events do not change their user’s Ready or Exhausted state.',CONDITION:'CONDITION requirements must be met before activation.',REACTION:'REACTION can be used when its trigger occurs, in any Phase.',HEAL:'HEAL restores HP up to Max HP. Bleed prevents Healing.',REVIVE:'REVIVE restores a defeated Hero as stated on the card.',INVINCIBLE:'INVINCIBLE prevents opposing damage and new opposing Status. Existing Status remains active.','ALL OPPONENTS':'ALL OPPONENTS affects all opposing Active Heroes, regardless of Area of Attack.',REFLECT:'REFLECT deals the stated damage back to the attacker when this Hero is hit.','MANA BURN':'MANA BURN removes opposing Mana Shards. Missing shards become Mana Debt.','MANA STEAL':'MANA STEAL removes opposing Mana Shards and gains the printed number from your Mana Deck. Missing opposing shards become Mana Debt.'};
 const typeTips={Skill:'Skills require a Hero with the matching Class and Rank. They can also be Tributed during Reform.',Item:'Items provide recovery, protection or utility and do not Exhaust their user by default.',Event:'Events affect the battle; a normal Event needs an eligible Active Hero.'};
 const subtypeTips={'Physical Attack':'Physical Attack Skills deal Physical damage in Battle.','Magical Attack':'Magical Attack Skills deal Magical damage in Battle.','Area Attack':'Area Attacks automatically target all opposing Active Heroes in the user’s Area of Attack.','Casting Attack':'Casting locks a position, not a Hero, and releases later. Moving or Stun cancels it.',Defense:'Defense Skills can be used during Response and do not Exhaust their user.',Tactical:'Tactical Skills are normally used during Deploy.',Support:'Support Skills are normally used during Deploy or Reform.',Consumable:'Consumable Items resolve once, such as Healing or resource gain.',Utility:'Utility Items perform special effects as printed on the card.',Protection:'Protection Items are normally used during Response.',Buff:'Buff Items are Deploy-only and may remain as Attachments.','Normal Event':'Normal Events normally Exhaust an eligible Hero after costs.','Special Event':'Special Events have a one-copy limit and follow their printed requirements.'};
 const statusTips={Bleed:'Bleed prevents Healing and deals no damage.',Burn:'Burn increases incoming damage from Attacks, Cards or Abilities by 10.',Freeze:'Freeze prevents DODGE and position swaps.',Poison:'Poison deals 10 damage during the Hero owner’s End Phase.',Sleep:'Sleep prevents Skills and Events except Skills with DODGE; another Attack that hits wakes the Hero.',Stun:'Stun prevents Skills, Events, Racial Traits, Class Abilities, BLOCK, DODGE and swaps.'};
 const seen=new Set();let queue=[],active=null,activeUntil=0,context=null,contextUntil=0,hoverKey='',hoverTimer=0,hoverPoint=null;
 let portal=null,guide=null,portrait=null,copy=null,toggle=null,enabled=true,lastPhase='',lastResponse='',inMatch=false,renderedText='';
 let touchStart=null,layoutKey='',dockMemo=null,hoverSince=0,hoverRevision='',actionDockUntil=0,actionDockPhase='',actionDock=false;const observedCards=new Set(),observedEvents=new Set();
 function reset(){phaseClockKey='';phaseEnteredAt=0;actionDockUntil=0;actionDockPhase='';actionDock=false;hoverSince=0;hoverRevision='';popup=null;adviceCache.clear();adviceSignature='';strategy=null;lessonBreakUntil=0;defenseKey='';defenseText='';seen.clear();observedCards.clear();observedEvents.clear();queue=[];active=null;activeUntil=0;context=null;contextUntil=0;lastPhase='';lastResponse='';hoverKey='';hoverPoint=null;clearTimeout(hoverTimer);renderedText='';layoutKey='';dockMemo=null;}
 function mount(){if(portal?.isConnected)return true;portal=document.createElement('div');portal.className='gl-tutorial-portal';portal.hidden=true;
   portrait=document.createElement('img');portrait.className='gl-tutorial-portrait';portrait.src='assets/tutorial/general-arvon.webp';portrait.alt='General Arvon';portrait.draggable=false;
   guide=document.createElement('aside');guide.className='gl-tutorial-guide';guide.setAttribute('aria-label','Optional tutorial guide');
   const bubble=document.createElement('div');bubble.className='gl-tutorial-speech';bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');
   const title=document.createElement('strong');title.textContent='General Arvon';copy=document.createElement('p');copy.className='gl-tutorial-copy';bubble.append(title,copy);
   toggle=document.createElement('button');toggle.type='button';toggle.className='gl-tutorial-toggle';toggle.textContent='HIDE';toggle.setAttribute('aria-label','Hide tutorial guide');toggle.addEventListener('click',()=>{enabled=!enabled;clearHover();hoverPoint=null;guide.classList.toggle('is-off',!enabled);toggle.textContent=enabled?'HIDE':'GUIDE';toggle.setAttribute('aria-label',enabled?'Hide tutorial guide':'Show tutorial guide');if(enabled&&!active)active={text:phaseTips[state()?.phase]||'Defeat both opposing Heroes at your own pace.',priority:0};updateDisplay();layout();});
   guide.append(bubble,toggle);portal.append(portrait,guide);document.body.append(portal);return true;
 }
 function enqueue(key,text,priority=1){if(!text||seen.has(key))return;seen.add(key);queue.push({key,text,priority});queue.sort((a,b)=>b.priority-a.priority);}
 // Popup context is authoritative while a decision or inspection is active.
 // Do not let hover, a queued lesson, or stale strategy overwrite it.
 const modalSelector='.gl-vsai-choice-overlay.open,.gl-center-choice-stage.open,.gl-phone-ability-overlay.open,.gl-touch-action-popup.open,.gl-touch-response-overlay.open,.gl-played-detail-overlay.open,.gl-card-review-overlay.open,.gl-exp-inspector-overlay.open,.gl-progression-overlay.open,#choiceOverlay.open,#infoOverlay.open,#responseOverlay.open,#previewOverlay.open';
 const owner=p=>p&&(p.decision_side||p.response_owner||p.side||p.source_side||(p.type==='hand_limit_discard'?'PLAYER':null));
 let popup=null,adviceCache=new Map(),adviceSignature='',strategy=null,lessonBreakUntil=0,defenseKey='',defenseText='';
 function pendingTip(p,s){
   const count=(n,fallback=1)=>Math.max(1,Number(n)||fallback);
   const n=count(p.required_count||p.required_choices||p.required||p.quota||p.max_count);
   const name=card(p.card_id||p.source_card_id||p.action?.card_id).name||'this card';
   switch(p.type){
     case 'trial_rankup_return_exp': {const k=Math.min(count(p.quota,p.rank===3?3:2),(p.candidates||[]).length);return `Choose ${k} Skill Card${k===1?'':'s'} to return to Hand. Think about which cards will be most useful for your next moves.`;}
     case 'mana_shard_payment_choice':return `Pay ${p.cost??'the required'} Mana. Matching Color Mana can count as 2 for Skills; consider saving colors for later.`;
     case 'response_payment_choice':return 'Pay the Response costs. Check any additional Hand cost and keep useful Mana for later.';
     case 'opponent_mana_selection':return `Choose ${count(p.required_count||p.required||p.amount||n)} Color Mana Shard(s) to discard. Keep the colors you need for future Skills.`;
     case 'hand_limit_discard':return `Discard ${count(p.required)} card(s) to reach 10 in Hand. Keep useful attacks, defenses and future Rank Up options.`;
     case 'manual_reposition':return 'Choose two adjacent Ready Heroes to swap. Both Exhaust; consider whether you still need them Ready.';
     case 'optional_swap':case 'optional_target_swap':return 'You may swap the eligible Heroes or skip. Consider attack coverage and whether moving a Casting Hero will cancel Casting.';
     case 'legacy_defeat_choice':return 'Choose a Legacy matching the defeated Hero’s Base Class. Its Ability can help your remaining Hero.';
     case 'legacy_cost_selection':return 'Discard the required matching Skill Card(s) to activate this Legacy. Keep useful Skills for your living Hero.';
     case 'legacy_hero_target_selection':return 'Choose a legal Hero for this Legacy Ability. Consider which Hero benefits most.';
     case 'source_selection':return 'Choose an eligible Hero to use '+name+'. Consider its Class, Rank and whether you need it Ready for another action.';
     case 'target_selection':return 'Choose a legal target for '+name+'. Consider damage, healing or the effect before paying.';
     case 'tribute_target':return card(p.card_id).isUltimate?'Choose this Ultimate’s owning Active Hero for 200 EXP and spend 1 matching Color Mana Shard.':'Choose an Active Hero to gain 100 EXP. Consider which Hero is closest to Rank Up.';
     case 'warp_scroll_selection':return 'Choose two eligible Heroes to swap without manual Reposition Exhaust. Moving a Casting Hero cancels its Casting.';
     case 'scouting_target_selection':return 'Choose an opposing Hero with eligible EXP. Removing EXP can delay its Rank Up.';
     case 'post_attack_reposition_choice':return 'You may swap eligible Heroes after this Attack. Consider attack coverage and Casting before choosing.';
     case 'legacy_card_choice':return 'Choose the card(s) for the Legacy Ability. Consider what your remaining Hero can use.';
     case 'scouting_exp_selection':return 'Choose a normal opposing EXP Skill to discard. Ultimate EXP cannot be selected.';
     case 'saint_purify_choice':case 'status_removal_choice':return 'Choose which negative Status to remove. Consider which effect is most dangerous now.';
     case 'draw_replacement_choice':return 'Keep the drawn card or shuffle it back and redraw. Think about your current Hand and upcoming actions.';
     case 's0_bard_draw_choice':return 'You may replace cards in Hand by discarding and drawing. Keep cards that fit your next moves.';
     case 'racial_stoneblood':return 'You may spend a Racial Token to prevent this Hero’s Defeat. Consider whether to save the Hero now.';
     case 'racial_target_selection':case 'hero_ability_target_selection':return 'Choose a legal target for this Ability. Consider its effect before confirming.';
     case 'optional_magical_surge':return 'You may pay the additional Mana cost to increase Magical damage. Consider whether the extra damage is useful.';
     case 'exact_two_target_selection':return 'Choose the eligible targets for this Attack before paying its costs.';
     case 'double_casting_target_selection':return 'Choose the additional Casting target position. The target is a position, not a Hero.';
     case 'opponent_hand_choice':return 'Select an opposing card as required by this effect. Face-down cards are unknown until revealed.';
     case 'magic_scope_reveal':return 'Inspect the revealed opposing Hand to plan your next actions. You may close this view when ready.';
     case 'crystal_ball_reorder':return 'Arrange the revealed cards in the order you want to draw them. Consider your Mana and Hero requirements.';
     case 'card_search_choice':
       if(p.resolve_to==='source_exp')return 'Choose a normal Skill from Hand to Tribute for EXP. Consider whether it will Rank Up this Hero.';
       if(p.resolve_to==='discard_then_draw_three'||p.zone==='hand')return 'Choose the required Hand card(s) for this effect. Keep cards you need for your next actions.';
       return `Choose ${n} eligible card${n===1?'':'s'} for ${name==='this card'?'the effect':name}. Check which Skills your Heroes can use and afford.`;
     case 'response_window':return '';
     default:return '';
   }
 }
 function detectPopup(s){
   const els=qa(modalSelector),p=s?.pending,rw=s?.responseWindow,own=p&&owner(p)==='PLAYER';
   const center=qs('.gl-center-choice-stage.open'),framed=qs('.gl-vsai-choice-overlay.open');
   let text='',kind='';
   if(own&&p.type!=='response_window'){kind=p.type;text=pendingTip(p,s);}
   if(!text&&qs('.gl-phone-ability-overlay.open')){kind='ability-confirm';text='Review this Ability and its cost. Activate it only if it helps your current plan.';}
   if(!text&&framed){const title=qs('.gl-choice-title',framed)?.textContent||'';kind='inspect:'+title;
     if(/legacy deck/i.test(title))text='Your Legacy Deck contains Hero progression and Legacy Cards. Tribute Skills to gain EXP and Rank Up your Heroes.';
     else if(/discard/i.test(title))text='The Discard Pile contains used and discarded cards. Some effects can recover eligible cards from it.';
     else if(/hand/i.test(title))text='Review the visible cards and their requirements. Choose only if this effect requires a selection.';
     else text='Review this collection and close it whenever you are ready.';
   }
   if(!text&&qs('.gl-exp-inspector-overlay.open')){kind='exp-inspect';text='These are EXP Cards beneath this Hero. Rank Up requires 300 or 700 total EXP.';}
   if(!text&&qs('.gl-played-detail-overlay.open')){kind='history';text='Review the action and its Responses to see how the effect resolved.';}
   if(!text&&qs('.gl-card-review-overlay.open,.gl-progression-overlay.open,#previewOverlay.open')){kind='review';text='Inspect the card’s Class, Rank, cost and effect. Close the review when ready.';}
   if(!text&&qs('.gl-touch-action-popup.open')){kind='touch-action';text='Choose PLAY or TRIBUTE if available. You can also drag a card to an eligible Hero.';}
   if(!text&&rw?.response_owner==='PLAYER'){kind='response';text='You can play an eligible Defense or REACTION, or PASS. Check the incoming effect and the cost of responding.';}
   if(!text&&own){kind=p.type;text='Choose the eligible target or required option for this action. Consider its costs and effect before confirming.';}
   if(!text&&els.length){kind='popup';text='Review the current information or choice. Continue when ready.';}
   if(!text)return null;
   return {kind,text,center:!!center};
 }
 function strategySignature(s){return JSON.stringify([s.turn,s.round,s.phase,s.openingCoinFlip?.firstPlayer,s.playerHand,s.playerHeroes,s.aiHeroes,s.playerManaPoolCards,s.aiManaPoolCards,s.manaRegen,s.aiManaRegen,s.racial,s.aiRacial,s.manaDebt,s.aiManaDebt,s.tributeCountThisReform,s.playerRacialTokenSpentTurn,s.manualRepositionUsedTurnKey,s.activeAttachments,s.pendingCastings,s.playerDiscard,s.aiDiscard,s.playerDeck?.length,s.aiDeck?.length,s.aiHand?.length,s.playerDeckCount,s.aiDeckCount,s.aiHandCount,s.cardsDrawnThisTurn]);}
 // Only a new round/turn/phase resets this timer. Playing cards, Tribute,
 // hovering and opening/closing a choice in the same Phase do not reset it.
 function phaseClock(s){return s?[s.round,s.turn,s.phase].join('|'):'';}
 function advisorReady(s,now=Date.now()){
   return !!(s&&s.turn==='PLAYER'&&!s.preGame&&!s.gameOver&&phaseClockKey===phaseClock(s)&&now-phaseEnteredAt>=ADVISOR_DELAY_MS);
 }
 function syncPhaseLearning(s){
   const key=phaseClock(s);if(key===phaseClockKey)return;
   phaseClockKey=key;phaseEnteredAt=Date.now();strategy=null;adviceCache.clear();adviceSignature='';clearHover();
   queue=queue.filter(x=>!x.key.startsWith('phase:'));
   if(active?.key?.startsWith('phase:')){active=null;activeUntil=0;}
   if(s.turn==='PLAYER'&&phaseTips[s.phase]){
     enqueue('phase:'+s.phase,phaseTips[s.phase],11);
     if(s.phase==='Reform'&&touch())enqueue('mobile-tribute','Drag a Skill Card onto an eligible Hero to Tribute.',6);
   }
 }
 function currentAdvice(s,idx){
   if(!advisorReady(s)||s.pending||s.responseWindow||popup)return null;
   const sig=strategySignature(s);if(sig!==adviceSignature){adviceSignature=sig;adviceCache.clear();}
   const key=Number.isInteger(idx)?idx:'idle';if(adviceCache.has(key))return adviceCache.get(key);
   const result=E()?.getTutorialAdvice?.(Number.isInteger(idx)?idx:undefined)||null;adviceCache.set(key,result);return result;
 }
 function strategicText(rec){return rec?.text?'TIP: '+rec.text:'';}
 function idleText(s){
   if(!s)return 'Inspect a card to learn its Mana Cost, Class, Rank and effect.';
   if(s.pending||s.responseWindow)return 'Read the current card and choose an available Response or option.';
   if(s.turn!=='PLAYER')return 'Watch the opponent’s '+(s.phase||'current')+' Phase. You may use a legal Response when its window opens.';
   if(advisorReady(s)&&!U()?.isPresentationBusy?.()){
     if(strategy?.text)return strategicText(strategy);
     if(s.phase==='Reform'){const left=Math.max(0,2-Number(s.tributeCountThisReform||0));return left?`TIP: You have ${left} Tribute${left===1?'':'s'} left. Check which Skills could help your Heroes Rank Up.`:'TIP: Both Tributes are used. Finish Reform when ready.';}
     return 'TIP: Check your available actions, or save resources and move to the next Phase.';
   }
   if(s.phase==='Battle'&&s.openingCoinFlip?.firstPlayer==='PLAYER'&&Number(s.round||1)===1)return firstTurn;
   return phaseTips[s.phase]||'Defeat both opposing Heroes. Read the cards to learn their effects.';
 }
 function refreshStrategy(s){if(!advisorReady(s)||s.pending||s.responseWindow||popup||U()?.isPresentationBusy?.()){strategy=null;return;}const hidden=qa('.hand.bottom .gl-presentation-hidden,.hand.bottom .gl-draw-reservation-slot,.hand.bottom .hand-slot-placeholder').length;strategy=hidden?null:currentAdvice(s);}
 function resumeIdle(s){clearContext();refreshStrategy(s);updateDisplay();}

 function contextual(key,text,persistent=false){if(!enabled||!text||popup||detectPopup(state()))return;context={key,text,hover:persistent};contextUntil=persistent?Infinity:Date.now()+lessonDuration(text);updateDisplay();layout();}
 function clearContext(){context=null;contextUntil=0;hoverRevision='';}
 function clearHover(){hoverKey='';hoverSince=0;clearTimeout(hoverTimer);clearContext();}

 function updateDisplay(){if(!portal||!enabled)return;const t=Date.now();if(context&&contextUntil<t){context=null;contextUntil=0;}
   if(popup){if(renderedText!==popup.text){copy.textContent=popup.text;renderedText=popup.text;}return;}
   if(context&&active)activeUntil=Math.max(activeUntil,t+900);
   const s=state(),advising=advisorReady(s)&&!s.pending&&!s.responseWindow&&!U()?.isPresentationBusy?.();
   if(!context&&active&&t>=activeUntil){active=null;lessonBreakUntil=t;}
   if(!context&&!advising&&!active&&queue.length&&t>=lessonBreakUntil){active=queue.shift();activeUntil=t+lessonDuration(active.text);}
   const text=context?.text||(advising?idleText(s):active?.text||idleText(s));
   if(renderedText!==text){copy.textContent=text;renderedText=text;}
 }
 function ultimateTip(id){const r=review(id),printed=r.ultimate?.owner||'',owner=printed.match(/Only\s+(.+?)\s+can use/i)?.[1],color=printed.match(/\b(Red|White|Blue|Green|Yellow) Mana Shard/i)?.[1];
   return `${card(id).name||'Ultimate'}: Tribute for 200 EXP only to ${owner||'its owner'} by spending 1 ${color||'matching Color'} Mana Shard.`;
 }
 function keysFor(id){const r=review(id),all=new Set((r.keywords||[]).map(k=>String(k).toUpperCase()));
   // Registry keywords are the printed flags, not guessed from names or hidden opponent cards.
   return Object.keys(keywordTips).filter(k=>all.has(k));
 }
 function printedSummary(id){const r=review(id),c=card(id),rows=r.rows||[],unique=[...new Set(rows.map(x=>String(x.effect_text||x.text||'').trim()).filter(Boolean))];
   if(unique.length===1&&unique[0].length<=150)return unique[0];
   if(r.text&&String(r.text).length<=125)return String(r.text);
   return subtypeTips[r.classification||c.subtype]||typeTips[c.family]||'Read the Class, Rank and printed effect.';
 }
 function encounterCard(id,priority=3,ownCard=false){if(!id)return;const seenKey=(ownCard?'own:':'public:')+id;if(observedCards.has(seenKey))return;const c=card(id),r=review(id);if(!typeTips[c.family])return;observedCards.add(seenKey);
   const keys=keysFor(id),newKeys=keys.filter(k=>!seen.has('keyword:'+k)),subtype=r.classification||c.subtype;
   // One actionable lesson per new own card. Teach the first new keyword in
   // that same lesson; don't bury advice under redundant family/subtype copy.
   if(ownCard){const detail=c.isUltimate?ultimateTip(id):`${c.name}${r.cost&&r.cost!=='—'?' ('+r.cost+')':''}: ${newKeys.length?keywordTips[newKeys[0]]:printedSummary(id)}`;
     enqueue('card:'+id,detail,Math.min(9,priority+1));if(c.isUltimate)seen.add('ultimate:'+id);
     if(newKeys.length&&!c.isUltimate)seen.add('keyword:'+newKeys[0]);
   }else if(c.isUltimate)enqueue('ultimate:'+id,ultimateTip(id),priority);
   for(const k of newKeys)enqueue('keyword:'+k,`${c.name}: ${keywordTips[k]}`,Math.min(8,priority));
 }
 function sideHero(s,lane){return (lane?.dataset.side==='PLAYER'?s.playerHeroes:s.aiHeroes)?.[lane?.dataset.lane];}
 function heroTip(side,lane,s){const h=(side==='PLAYER'?s.playerHeroes:s.aiHeroes)?.[lane];if(!h)return null;const v=card(h.active_legacy_card_id||h.card_id);if(h.legacy_mode)return `${v.name}: ${h.exhausted?'Exhausted until its owner’s Draw Phase.':'A Ready Legacy can use its Ability in Deploy or Reform.'}`;
   const exp=Number(h.exp_total||0),next=exp<300?300:exp<700?700:null;return `${v.name}: ${h.hp}/${h.maxHp||h.hp} HP. ${h.exhausted?'Exhausted; cannot take actions requiring Ready.':'Ready; eligible actions depend on Class and Rank.'}${next&&side==='PLAYER'?' '+(next-exp)+' EXP to next Rank.':''}`;}
 function handTip(index,s,button=''){const id=s?.playerHand?.[index];if(!id)return '';const c=card(id),r=review(id),m=E()?.getHandModel?.()?.[index],keyword=keysFor(id)[0],shortRule=keywordTips[keyword]||'';
   if(button==='tribute')return c.isUltimate?ultimateTip(id):`${c.name}: Tribute for 100 EXP during Reform; no printed Mana Cost.`;
   if(s.responseWindow?.response_owner==='PLAYER'&&(s.responseWindow.options||[]).some(x=>x.hand_index===index))return `${c.name}: available as a Response. ${shortRule}`.trim();
   if(c.isUltimate&&s.phase==='Reform')return ultimateTip(id);
   if(m?.canPlay&&m?.canTribute)return `${c.name}: you can PLAY or TRIBUTE for ${c.isUltimate?'200':'100'} EXP. ${c.isUltimate?ultimateTip(id).split(': ')[1]:shortRule}`.trim();
   if(m?.canPlay){const lanes=[...new Set((E()?.getLegalActions?.('PLAYER')||[]).filter(a=>a.hand_index===index&&a.card_id===id&&a.type==='PLAY_CARD').map(a=>a.source_lane).filter(Boolean))];return `${c.name}: ${lanes.length?'play with '+lanes.map(l=>l.toLowerCase()).join(' or ')+' Hero.':'available to play.'} ${shortRule||printedSummary(id)}`.trim();}
   if(m?.canTribute)return c.isUltimate?ultimateTip(id):`${c.name}: Tribute for 100 EXP.`;
   const reason=(m?.playReasons||[]).find(r=>/not enough mana/i.test(r))?'Not enough Mana.':(m?.playReasons||[]).some(r=>/wrong phase/i.test(r))?'Not usable in this Phase.':(m?.playReasons||[]).some(r=>/no legal source/i.test(r))?'No eligible Hero is available.':c.isResponse?'Usable during an eligible Response Window.':s.turn!=='PLAYER'?'Wait for your turn or a valid Response.':'Check Class, Rank and current requirements.';
   return `${c.name} — ${r.classification||c.family}: ${reason} ${shortRule||printedSummary(id)}`.trim();
 }
 function describe(target,s,point=null){if(!(target instanceof Element)||!s||s.preGame||s.gameOver||target.closest('.gl-tutorial-portal,.gl-lobby-overlay,.gl-coin-overlay,.gl-result-overlay'))return null;
   const lane=target.closest('.hero-lane[data-lane]'),h=sideHero(s,lane),pick=(key,text)=>text?{key,text}:null;
   const onArt=(wrap,selector)=>{const img=wrap?.querySelector(selector);if(!img||!visible(img)||wrap.closest('.gl-presentation-hidden,.gl-revive-return-hidden'))return false;if(target===img||img.contains(target))return true;if(!point)return false;const r=img.getBoundingClientRect();return point.x>=r.left&&point.x<r.right&&point.y>=r.top&&point.y<r.bottom&&wrap.contains(target);};
   if(lane&&!h)return null;
   // Controls must be inspected before their containing Hero lane or Hand card.
   const ability=target.closest('.gl-hero-action');if(ability){const title=ability.dataset.glGuideTitle||ability.getAttribute('aria-label')||ability.textContent,help=ability.dataset.glGuideHelp;return pick('ability:'+title+':'+help,`${title}: ${help||'Use this available Ability or choice when you are ready.'}`);}
   const status=target.closest('.gl-status-stack button');if(status){const name=status.getAttribute('aria-label')||'',st=(h?.statuses||[]).find(x=>String(E()?.getStatusLabel?.(x)||x.name||x.status).toLowerCase()===name.toLowerCase());return pick('status:'+lane?.dataset.side+lane?.dataset.lane+name,st?`${statusTips[name]||E()?.getStatusDetail?.(st)||name} ${st.duration?st.duration+' turn(s) remaining.':''}`.trim():heroTip(lane.dataset.side,lane.dataset.lane,s));}
   const attach=target.closest('.attachment-card[data-gl-card-id]');if(attach){const id=attach.dataset.glCardId,c=card(id),r=review(id);return pick('attachment:'+id,`${c.name}: occupies one of this Hero’s two Attachment Slots. ${keysFor(id).length?keywordTips[keysFor(id)[0]]:'Its effect remains active as printed.'}`);}
   const exp=target.closest('.gl-hero-exp-indicator');if(exp)return pick('exp:'+lane?.dataset.side+lane?.dataset.lane,`${exp.textContent}. Rank II requires 300 EXP; Rank III requires 700 EXP. Click to inspect EXP Cards.`);
   const hand=target.closest('.hand.bottom .hand-card[data-hand-index]:not(.gl-presentation-hidden)');if(hand&&(target.closest('.card-actions button')||onArt(hand,'.hand-art'))){const idx=Number(hand.dataset.handIndex),b=target.closest('.card-actions button'),mode=b?.classList.contains('tribute')?'tribute':b?.classList.contains('play')?'play':'';return pick(`hand:${idx}:${s.playerHand?.[idx]}:${mode}`,handTip(idx,s,mode));}
   const mana=target.closest('.mana-card[data-uid]');if(mana){const title=mana.querySelector('img')?.alt||'Mana Shard';return pick('mana:'+mana.dataset.uid,mana.dataset.shardKind==='CLASS'?`${title}: counts as up to 2 Mana for a matching Skill, otherwise 1.`:'Regular Mana Shards count as 1 Mana. Spent shards return to the Mana Deck.');}
   if(target.closest('.mana-pool'))return pick('pool','The Mana Pool holds up to 12 shards. Matching Color Mana can pay up to 2 for Skills.');
   if(target.closest('.racial-row'))return pick('racial','Racial Tokens activate eligible Racial Traits. You can spend at most 1 per player per turn.');
   if(target.closest('.gl-phone-sidebar-toggle'))return pick('sidebar','Tap the menu to open Card History, Active Card and Battle Log.');
   const primary=target.closest('#phasePrimaryAction');if(primary){const t=primary.textContent.trim().toUpperCase();return pick('primary:'+t,t==='REPOSITION'?'Swap two adjacent Ready Heroes once per turn; both Exhaust.':t==='PASS'?'PASS resolves the current action without playing a Response.':t==='CANCEL'?'Cancel the current selection when allowed.':'Use this available action.');}
   if(target.closest('.phase-action.next'))return pick('next','NEXT PHASE advances the turn. You may skip optional actions.');
   const label=target.closest('.phase-label');if(label){const p=Object.keys(phaseTips).find(x=>label.textContent.toUpperCase().startsWith(x.toUpperCase()));return pick('phase:'+p,phaseTips[p]);}
   const zone=target.closest('.zone[data-zone-type]');if(zone){const z=zone.dataset.zoneType;return pick('zone:'+z,{'Main Deck':'Draw from your Main Deck. An empty mandatory Draw loses the match.','Legacy Deck':'Contains Rank Up and Legacy Cards.','Shard Deck':'Supplies Mana Shards; spent shards return to the bottom.','Discard Pile':'Resolved and discarded cards are stored here.'}[z]);}
   if(lane&&onArt(target.closest('.hero-card'),':scope > img.heroImg'))return pick('hero:'+lane.dataset.side+lane.dataset.lane,heroTip(lane.dataset.side,lane.dataset.lane,s));
   const ac=target.closest('.active-card-stage[data-active-key]');if(ac){const id=ac.dataset.activeKey.split('|')[0],c=card(id);if(c.name&&review(id).id)return pick('active:'+id,`${c.name}: ${keywordTips[keysFor(id)[0]]||subtypeTips[review(id).classification]||'Inspect the card for its effect and requirements.'}`);}
   return null;
 }
 // Observe the hit-tested screen coordinate, not the lane's click target.
 // The renderer can replace Hand/Ability elements while the pointer is still.
 // Reconcile on every guide tick so a stale Hero or card lesson cannot linger.
 function anchorAt(target,point){if(!(target instanceof Element)||target.closest('.gl-tutorial-portal,.gl-tutorial-locked,.gl-lobby-overlay,.gl-coin-overlay'))return null;
   const anchor=target.closest('.gl-hero-action,.gl-status-stack button,.attachment-card,.gl-hero-exp-indicator,.card-actions button,.hand.bottom .hand-card,.mana-card,.racial-row button,.racial-row img,.phase-action,.phase-label,.zone .zoneCard,.hero-card,.active-card-stage img,.gl-phone-sidebar-toggle');
   if(!anchor||!visible(anchor)||anchor.closest('.gl-presentation-hidden,.gl-revive-return-hidden'))return null;
   if(anchor.matches('.hero-card,.hand-card')){const img=anchor.querySelector(anchor.matches('.hero-card')?':scope > img.heroImg':'.hand-art');if(!img||!visible(img))return null;const r=img.getBoundingClientRect();if(point.x<r.left||point.x>=r.right||point.y<r.top||point.y>=r.bottom)return null;}
   const lane=anchor.closest('.hero-lane'),hand=anchor.closest('.hand-card');
   const key=[anchor.matches('.hero-card')?'hero':anchor.matches('.hand-card')?'hand':anchor.matches('.gl-hero-action')?'ability':anchor.className?.baseVal||anchor.className,anchor.dataset.glGuideTitle,anchor.dataset.glGuideHelp,anchor.dataset.uid,anchor.dataset.glCardId,anchor.getAttribute('aria-label'),lane?.dataset.side,lane?.dataset.lane,hand?.dataset.handIndex,hand?.dataset.glCardId,anchor.dataset.zoneType,anchor.matches('button,.phase-label')?anchor.textContent.trim():''].join('|');return {key,target};
 }
 function syncHover(s){if(touch()||!hoverPoint||!enabled||popup||!inMatch)return;
   const target=document.elementFromPoint(hoverPoint.x,hoverPoint.y),hit=anchorAt(target,hoverPoint),key=hit?.key||'';
   if(key!==hoverKey){const wasInspecting=!!hoverKey||!!context;hoverKey=key;hoverSince=Date.now();clearContext();if(!key&&wasInspecting)resumeIdle(s);}
   if(!key){if(context?.hover)resumeIdle(s);return;}
   if(Date.now()-hoverSince<160)return;
   const rev=key+'|'+strategySignature(s);if(hoverRevision===rev&&context?.hover)return;
   const d=describe(hit.target,s,hoverPoint);hoverRevision=rev;
   if(d){context={key:d.key,text:d.text,hover:true};contextUntil=Infinity;}else{if(context)resumeIdle(s);else clearContext();}
 }
 function hover(e){if(e.pointerType==='touch'||touch()||!inMatch||!enabled)return;hoverPoint={x:e.clientX,y:e.clientY};if(popup)return;
   // Mouse interaction ends keyboard/click context even on blank padding.
   if(context&&!context.hover)clearContext();syncHover(state());clearTimeout(hoverTimer);if(hoverKey&&!context)hoverTimer=setTimeout(()=>{if(!popup&&inMatch){syncHover(state());updateDisplay();layout();}},170);updateDisplay();layout();
 }
 document.addEventListener('pointermove',hover,{capture:true,passive:true});document.addEventListener('pointerover',hover,{capture:true,passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&e.pointerType!=='touch'){hoverPoint=null;clearHover();if(!popup&&inMatch)resumeIdle(state());else updateDisplay();}},{passive:true});
 window.addEventListener('blur',()=>{hoverPoint=null;clearHover();if(!popup&&inMatch)resumeIdle(state());else updateDisplay();},{passive:true});
 document.addEventListener('click',e=>{if(touch()||popup)return;if(e.detail>0){hoverPoint={x:e.clientX,y:e.clientY};syncHover(state());return;}const d=describe(e.target,state());if(d)contextual(d.key,d.text);},true);
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchStart={x:e.clientX,y:e.clientY,id:e.pointerId};},{capture:true,passive:true});
 document.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||touchStart?.id!==e.pointerId)return;const p=touchStart;touchStart=null;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return;const d=describe(e.target,state(),{x:e.clientX,y:e.clientY});if(d)contextual(d.key,d.text);else{if(!popup)resumeIdle(state());}},{capture:true,passive:true});
 document.addEventListener('pointercancel',()=>{touchStart=null;},{passive:true});
 document.addEventListener('focusin',e=>{if(touch()||hoverPoint||popup)return;const d=describe(e.target,state());if(d)contextual(d.key,d.text);},true);
 // Mirror the actual app transform, including the rotated mobile portrait stage.
 // All guide geometry is in the same logical coordinate system as the field.
 function geometry(app=qs('.app')){if(!app)return null;const a=app.getBoundingClientRect(),w=app.offsetWidth,h=app.offsetHeight;if(!w||!h)return null;
   const css=getComputedStyle(app),matrix=new DOMMatrix(css.transform==='none'?undefined:css.transform),corners=[[0,0],[w,0],[0,h],[w,h]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(matrix));
   const minX=Math.min(...corners.map(p=>p.x)),minY=Math.min(...corners.map(p=>p.y));matrix.e+=a.left-minX;matrix.f+=a.top-minY;
   const inv=matrix.inverse(),local=el=>{const r=el.getBoundingClientRect(),p=[[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(inv));return {left:Math.min(...p.map(x=>x.x)),top:Math.min(...p.map(x=>x.y)),right:Math.max(...p.map(x=>x.x)),bottom:Math.max(...p.map(x=>x.y))};};return {matrix,w,h,local};}
 const width=r=>r.right-r.left,height=r=>r.bottom-r.top;
 function place(el,r){const v=[r.left,r.top,width(r),height(r)].map(x=>Math.round(x*10)/10+'px');if(el.style.left!==v[0])el.style.left=v[0];if(el.style.top!==v[1])el.style.top=v[1];if(el.style.width!==v[2])el.style.width=v[2];if(el===portrait&&el.style.height!==v[3])el.style.height=v[3];}
 // Protect actual popup content rather than its full-screen dimming layer.
 // Framed dialogs are protected as a whole. Frameless stages protect text,
 // cards and controls individually, including raised card margins.
 const framedContent='.gl-vsai-choice-overlay.open .choice-panel,.gl-phone-ability-overlay.open .gl-phone-ability-panel,.gl-played-detail-overlay.open .gl-played-detail-panel,.gl-card-review-overlay.open .gl-card-review-panel,.gl-exp-inspector-overlay.open .gl-exp-inspector-panel,.gl-progression-overlay.open .gl-progression-card,.gl-touch-response-overlay.open .gl-touch-response-panel,.gl-touch-action-popup.open,#choiceOverlay.open>section,#infoOverlay.open>section,#responseOverlay.open>section,#previewOverlay.open>section';
 const framelessContent='.gl-center-choice-stage.open .gl-center-choice-title,.gl-center-choice-stage.open .gl-center-choice-helper,.gl-center-choice-stage.open .gl-center-choice-status,.gl-center-choice-stage.open .gl-outgoing-notice:not([hidden]),.gl-center-choice-stage.open .gl-center-choice-card,.gl-center-choice-stage.open .gl-center-choice-actions button,.gl-center-choice-stage.open .gl-stoneblood-panel,.gl-response-route-guide.open,.gl-conditional-attack.show';
 function visible(el){const r=el.getBoundingClientRect(),css=getComputedStyle(el);return r.width>1&&r.height>1&&css.visibility!=='hidden'&&css.display!=='none'&&!el.hidden&&!el.closest('[hidden]');}
 function rectIn(g,r){const inv=g.matrix.inverse(),p=[[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(inv));return {left:Math.min(...p.map(x=>x.x)),top:Math.min(...p.map(x=>x.y)),right:Math.max(...p.map(x=>x.x)),bottom:Math.max(...p.map(x=>x.y))};}
 function obstacles(g){
   const obs=[];const add=(r,pad=5)=>{const a={left:Math.max(0,r.left-pad),top:Math.max(0,r.top-pad),right:Math.min(g.w,r.right+pad),bottom:Math.min(g.h,r.bottom+pad)};if(width(a)>1&&height(a)>1)obs.push(a);};
   // Only the history (Card Played) portion of the visible Sidebar is available.
   qa('.active-card-pane,.sidebar > .sidebox:first-child,.sidebar .bottom-actions,.sidebar #battleLogBtn').filter(visible).forEach(e=>add(g.local(e),7));
   qa(framedContent).filter(visible).forEach(e=>add(g.local(e),7));
   qa(framelessContent).filter(visible).forEach(e=>{
     if(e.matches('.gl-center-choice-title,.gl-center-choice-helper')){const range=document.createRange();range.selectNodeContents(e);[...range.getClientRects()].forEach(r=>add(rectIn(g,r),6));}
     else add(g.local(e),e.matches('.gl-center-choice-card')?14:6);
   });
   // Target-selection controls remain usable even when there is no framed
   // popup. Highlighted lanes and buttons are protected while routing.
   if(popup&&(!qs('.gl-center-choice-stage.open,.gl-vsai-choice-overlay.open,.gl-phone-ability-overlay.open'))){
     qa('.hero-lane:not(.gl-tutorial-locked),#phasePrimaryAction,.phase-action.next,.gl-pay-button,.hand.bottom .hand-card').filter(visible).forEach(e=>add(g.local(e),4));
   }
   return obs;
 }
 const intersects=(a,b)=>a.left<b.right-.25&&a.right>b.left+.25&&a.top<b.bottom-.25&&a.bottom>b.top+.25;
 function freeRegions(g,obs){
   // Maximal rectangular candidate regions from obstacle edges. The small
   // cap bounds work with a dense 12-Mana picker or many text fragments.
   let regions=[{left:5,top:5,right:g.w-5,bottom:g.h-5}];
   for(const b of obs){const next=[];for(const a of regions){if(!intersects(a,b)){next.push(a);continue;}
     next.push({left:a.left,top:a.top,right:Math.min(a.right,b.left),bottom:a.bottom},
       {left:Math.max(a.left,b.right),top:a.top,right:a.right,bottom:a.bottom},
       {left:a.left,top:a.top,right:a.right,bottom:Math.min(a.bottom,b.top)},
       {left:a.left,top:Math.max(a.top,b.bottom),right:a.right,bottom:a.bottom});}
     const sorted=next.filter(r=>width(r)>28&&height(r)>20).sort((a,b)=>width(b)*height(b)-width(a)*height(a));regions=[];
     for(const r of sorted){if(regions.some(a=>r.left>=a.left-.1&&r.top>=a.top-.1&&r.right<=a.right+.1&&r.bottom<=a.bottom+.1))continue;regions.push(r);if(regions.length>=96)break;}
   }return regions;
 }
 function layout(){if(!inMatch||!portal||portal.hidden)return;const g=geometry(),lane=qs('.opponent-field .gl-tutorial-guide-slot');if(!g||!lane)return;
   const a=g.local(lane),w=width(a),h=height(a);if(w<=0||h<=0)return;
   const sidebarOpen=!!qs('.app.gl-phone-sidebar-open'),obs=popup||actionDock||sidebarOpen?obstacles(g):[],dockContext=[actionDock?'action':popup?.kind||'battlefield',sidebarOpen,g.w,g.h,Math.round(a.left),Math.round(a.top),Math.round(a.right),Math.round(a.bottom),enabled].join('|');
   if(dockMemo?.context!==dockContext)dockMemo=null;
   const key=[...Object.values(a).map(n=>Math.round(n*10)),g.w,g.h,g.matrix.toString(),enabled,renderedText,document.documentElement.dataset.glFormFactor,popup?.kind||'',...obs.flatMap(r=>Object.values(r).map(n=>Math.round(n)))].join('|');
   if(layoutKey===key)return;layoutKey=key;
   portal.style.width=g.w+'px';portal.style.height=g.h+'px';portal.style.transform=g.matrix.toString();
   const phone=document.documentElement.dataset.glFormFactor==='phone',pad=Math.max(4,Math.min(8,w*.018)),gap=Math.max(3,pad*.6);
   const prW=Math.min((w-pad*2)*(phone?.24:.32),(h-pad*2)*.78);
   const normal={left:a.left+pad,top:a.top+pad,right:a.right-pad,bottom:a.bottom-pad};
   portrait.hidden=!enabled;guide.hidden=false;guide.dataset.dock='arvon';portal.dataset.layout=popup||actionDock||sidebarOpen?'popup':'battlefield';
   guide.style.removeProperty('height');guide.style.removeProperty('max-height');guide.style.removeProperty('--gl-guide-fit-font');guide.style.removeProperty('--gl-guide-fit-title');
   const speech=qs('.gl-tutorial-speech',guide);
   if(!enabled){
     if(!popup&&!actionDock){guide.style.height=h+'px';place(guide,a);return;}
     const free=freeRegions(g,obs).filter(r=>width(r)>=toggle.offsetWidth+8&&height(r)>=toggle.offsetHeight+8);const r=free.find(r=>!obs.some(b=>intersects(a,b))&&width(r)>=w&&height(r)>=h)||free[0];
     if(r){guide.style.height=Math.min(height(r),toggle.offsetHeight+8)+'px';place(guide,{left:r.left,top:r.top,right:r.left+toggle.offsetWidth+8,bottom:r.top+toggle.offsetHeight+8});}else guide.hidden=true;return;
   }
   function fit(area,portraitWidth,bodyWidth,minScale=1){
     const aw=width(area),ah=height(area);if(aw<=0||ah<=0||bodyWidth<45)return false;
     const gx=area.right-portraitWidth-gap-bodyWidth,gy=area.top,pr={left:area.right-portraitWidth,top:gy,right:area.right,bottom:gy+portraitWidth*499/502};
     if(gx<area.left-.5||height(pr)>ah+.5)return false;
     guide.style.width=bodyWidth+'px';guide.style.setProperty('--gl-guide-title-reserve',(toggle.offsetWidth+9)+'px');guide.style.removeProperty('--gl-guide-fit-font');guide.style.removeProperty('--gl-guide-fit-title');
     const base=parseFloat(getComputedStyle(speech).fontSize)||15,titleBase=parseFloat(getComputedStyle(qs('strong',speech)).fontSize)||14;
     if(guide.offsetHeight>ah||copy.scrollWidth>copy.clientWidth+1){for(let f=base-1;f>=Math.max(11,base*minScale);f--){guide.style.setProperty('--gl-guide-fit-font',f+'px');guide.style.setProperty('--gl-guide-fit-title',Math.max(11,titleBase-(base-f))+'px');if(guide.offsetHeight<=ah&&copy.scrollWidth<=copy.clientWidth+1)break;}}
     const gh=guide.offsetHeight,gr={left:gx,top:gy,right:gx+bodyWidth,bottom:gy+gh};
     if(gh>ah+.5||copy.scrollWidth>copy.clientWidth+1||obs.some(b=>intersects(gr,b)||intersects(pr,b)))return false;
     place(portrait,pr);place(guide,gr);dockMemo={context:dockContext,area:{...area},pw:portraitWidth,bw:bodyWidth,minScale};return true;
   }
   // Stay on the chosen anchor for the entire decision context. Re-evaluate
   // actual collision against the current obstacles, but do not re-rank free
   // rectangles just because copy/selection/animation changes. Font/height
   // can fit within the anchored region before a relocation is considered.
   if(dockMemo&&fit(dockMemo.area,dockMemo.pw,dockMemo.bw,Math.min(dockMemo.minScale,.78)))return;
   if(!popup&&!actionDock&&!sidebarOpen){for(const compact of [1,.85,.65,.45]){const pw=prW*compact;if(fit(normal,pw,width(normal)-gap-pw,.68))return;}place(portrait,{left:normal.right-prW*.45,top:normal.top,right:normal.right,bottom:normal.top+prW*.45});place(guide,{left:normal.left,top:normal.top,right:normal.right-gap-prW*.45,bottom:normal.bottom});guide.style.maxHeight=height(normal)+'px';return;}
   const normalBody=width(normal)-gap-prW;
   // Keep the portrait close to the right screen edge (owner's reference X)
   // in decision contexts. Move vertically first. Only if no readable fit
   // exists on that edge is horizontal relocation considered.
   const inset=Math.max(5,Math.min(9,g.w*.005)),right=g.w-inset;
   const played=qs('.sidebar .played-box'),playedRect=played&&visible(played)?g.local(played):null;
   const payment=/^(mana_shard_payment_choice|mana_spend_choice|response_payment_choice)$/.test(popup?.kind||'');
   const desiredY=playedRect?playedRect.top+pad:Math.max(inset,g.h*.11);
   const regions=freeRegions(g,obs).map(r=>({left:Math.max(r.left,inset),top:Math.max(r.top,inset),right:Math.min(r.right,right),bottom:Math.min(r.bottom,g.h-inset)})).filter(r=>width(r)>28&&height(r)>20);
   const minBody=Math.max(phone?210:160,normalBody*.65),preferredY=dockMemo?.area?.top??desiredY;
   const edge=regions.filter(r=>r.right>=right-1);
   function score(r){return Math.min(width(r),w*1.6)*Math.min(height(r),h*1.25)-.25*(r.top-preferredY)**2-.8*(r.right-right)**2;}
   function tryRegions(list){list.sort((x,y)=>score(y)-score(x));
     for(const compact of [1,.85,.65,.48,.32])for(const r of list){
       const pw=Math.min(prW*compact,height(r)*.9,width(r)*.27);if(pw<(phone?25:22)||width(r)<minBody+pw+gap)continue;
       for(const cap of [w*1.05,w*1.45,width(r)]){
         const bw=Math.min(width(r)-pw-gap,cap);if(bw<minBody)continue;
         // Prefer reference Y but allow the same X to slide to safe space.
         const top=Math.max(r.top,Math.min(preferredY,r.bottom-Math.max(pw,70)));
         for(const y of [...new Set([top,r.top])])if(fit({...r,top:y},pw,bw,compact<=.48?.74:.9))return true;
       }
     }return false;
   }
   if(tryRegions(edge))return;
   if(tryRegions(regions))return;
   // Only use the normal slot as a fallback if popup content really clears it.
   if(!payment){for(const compact of [1,.85,.65,.45]){const pw=prW*compact;if(fit(normal,pw,width(normal)-gap-pw,.75))return;}}
   // Extreme viewport/full-screen inspection: no safe rectangle for readable
   // advice. Preserve all game controls and automatically restore the Guide.
   // Do not treat a temporary fit failure as the player's HIDE preference.
   portrait.hidden=true;guide.hidden=true;portal.dataset.layout='no-safe-space';
 }

 // F47.14: lightweight inline welcome and coin guidance; no actions, overlays
 // or new mandatory steps. These live inside the existing transformed stages.
 const welcome='Welcome to Grandis Legacy! This tutorial uses a shorter 2v2 match. Explore freely and play at your own pace.';
 const coinIntro='The coin flip determines who chooses the first turn.';
 const coinWin='The first player skips their first Draw and cannot Attack. Mana Regen still applies.';
 function introPanel(host,kind,text){let panel=qs('.gl-tutorial-intro--'+kind,host);if(!panel){panel=document.createElement('aside');panel.className='gl-tutorial-intro gl-tutorial-intro--'+kind;panel.setAttribute('aria-label','General Arvon tutorial introduction');const im=document.createElement('img');im.src='assets/tutorial/general-arvon.webp';im.alt='General Arvon';im.draggable=false;const speech=document.createElement('div'),name=document.createElement('strong'),p=document.createElement('p');name.textContent='General Arvon';p.className='gl-tutorial-intro-copy';speech.append(name,p);panel.append(im,speech);if(kind==='lobby')host.prepend(panel);else host.append(panel);}
   const p=qs('.gl-tutorial-intro-copy',panel);if(p.textContent!==text)p.textContent=text;return panel;
 }
 // Choose a free rectangle beside or above/below the existing centered
 // coin card, in the coin stage's logical coordinates (also rotated phones).
 let coinLayoutKey='';
 function layoutCoinIntro(coin,panel){const g=geometry(coin),card=qs('.gl-coin-card',coin);if(!g||!card)return;
   const r=g.local(card),gap=12,key=[g.w,g.h,...Object.values(r).map(n=>Math.round(n*10)),qs('.gl-tutorial-intro-copy',panel).textContent].join('|');
   if(key===coinLayoutKey&&panel.dataset.placed==='yes')return;
   const regions=[
     {left:r.right+gap,top:gap,right:g.w-gap,bottom:g.h-gap,mode:'column'},
     {left:gap,top:gap,right:r.left-gap,bottom:g.h-gap,mode:'column'},
     {left:gap,top:gap,right:g.w-gap,bottom:r.top-gap,mode:'row'},
     {left:gap,top:r.bottom+gap,right:g.w-gap,bottom:g.h-gap,mode:'row'}];
   panel.hidden=false;panel.dataset.placed='no';
   for(const area of regions){const aw=width(area),ah=height(area),col=area.mode==='column';if(aw<(col?145:210)||ah<42)continue;
     panel.dataset.layout=area.mode;const pw=Math.min(aw,col?310:500);panel.style.width=pw+'px';
     for(const size of col?[108,78,52,36]:[65,48,32]){panel.style.setProperty('--gl-coin-portrait-size',size+'px');
       const ph=panel.offsetHeight;if(ph>ah+.5)continue;
       panel.style.left=Math.round(area.left+(aw-pw)/2)+'px';panel.style.top=Math.round(area.top+(ah-ph)/2)+'px';panel.dataset.placed='yes';coinLayoutKey=key;return;
     }
   }
   // At an unusually tiny viewport, do not cover coin controls. The original
   // result text remains visible if the independent introduction cannot fit.
   panel.hidden=true;coinLayoutKey=key;
 }
 function syncIntroductions(){const lobby=qs('.gl-lobby-overlay.open .gl-lobby-foot');if(lobby)introPanel(lobby,'lobby',welcome);
   const coin=qs('.gl-coin-overlay.open');if(coin){const won=!!qs('.gl-coin-winner.player-wins',coin),lost=!!qs('.gl-coin-winner.ai-wins',coin);const message=won?coinWin:lost?'The first player skips their first Draw and cannot Attack.':coinIntro;const intro=introPanel(coin,'coin',message);intro.classList.toggle('gl-tutorial-coin-result',won||lost);layoutCoinIntro(coin,intro);}else coinLayoutKey='';
 }
 function tick(){syncIntroductions();const s=state(),coin=qs('.gl-coin-overlay.open .gl-coin-touch-tip');if(touch()&&coin&&!coin.classList.contains('gl-tutorial-coin-tip')){coin.classList.add('gl-tutorial-coin-tip');coin.textContent='TIP: Tap a card to enlarge. Open the menu for the sidebar.';}
   if(!s||qs('.gl-lobby-overlay.open,.gl-coin-overlay.open')||s.preGame||s.gameOver){if(inMatch){reset();inMatch=false;}if(portal)portal.hidden=true;return;}
   if(!inMatch){reset();inMatch=true;mount();portal.hidden=false;enqueue('welcome','Defeat both opposing Heroes. Your two Heroes use cards from Hand, and Mana Shards pay their costs. Explore at your own pace.',13);if(s.openingCoinFlip?.firstPlayer==='PLAYER')enqueue('first-turn',firstTurn,12);if(touch())enqueue('mobile-controls','Tap cards to enlarge them; use the menu for the sidebar.',2);}
   syncPhaseLearning(s);
   const previousPopup=popup;popup=detectPopup(s);
   const phaseKey=[s.round,s.turn,s.phase].join('|'),decision=!!(popup&&(s.pending||s.responseWindow||['response','ability-confirm','touch-action'].includes(popup.kind)))||!!(actionDock&&actionDockPhase===phaseKey&&(s.pending||s.responseWindow));
   if(decision){actionDockPhase=phaseKey;actionDockUntil=Date.now()+900;}
   else if(actionDockPhase===phaseKey&&actionDockUntil&&U()?.isPresentationBusy?.())actionDockUntil=Date.now()+900;
   else if(actionDockPhase!==phaseKey||popup){actionDockUntil=0;actionDockPhase='';}
   const prevActionDock=actionDock;actionDock=decision||(!popup&&actionDockUntil>Date.now()&&actionDockPhase===phaseKey);
   if((popup?.kind||'')!==(previousPopup?.kind||'')||prevActionDock!==actionDock){clearHover();layoutKey='';if(!(prevActionDock&&actionDock))dockMemo=null;if(active&&popup)activeUntil=Date.now()+lessonDuration(active.text);}

   if(!enabled||popup){updateDisplay();layout();return;}
   syncHover(s);
   if(!context)refreshStrategy(s);
   if(s.turn!=='PLAYER')strategy=null;
   // Scan newly visible own cards, not hidden incoming cards or the opponent's Hand/Deck.
   qa('.hand.bottom .hand-card[data-gl-card-id]:not(.gl-presentation-hidden):not(.gl-draw-reservation-slot)').forEach(el=>{const i=Number(el.dataset.handIndex);if(s.playerHand?.[i]===el.dataset.glCardId)encounterCard(el.dataset.glCardId,s.round===1&&s.turn==='PLAYER'&&s.phase==='Deploy'&&[...observedCards].filter(k=>k.startsWith('own:')).length<5?4:8,true);});
   const rw=s.responseWindow;if(rw?.card_id&&rw.response_owner==='PLAYER')encounterCard(rw.card_id,7);
   const publicId=qs('.active-card-stage')?.dataset.activeKey?.split('|')[0];if(publicId)encounterCard(publicId,3);
   for(const sh of s.playerManaPoolCards||[]){if(sh.kind==='CLASS')enqueue('color-mana','Matching Color Mana Shards count as up to 2 Mana for Skills; otherwise 1.',4);}
   for(const h of Object.values({...s.playerHeroes,...Object.fromEntries(Object.entries(s.aiHeroes||{}).map(([k,v])=>['AI-'+k,v]))})){for(const st of h?.statuses||[]){const name=E()?.getStatusLabel?.(st)||st.name||st.status;enqueue('status:'+name,statusTips[name],5);}if(h?.legacy_mode)enqueue('legacy','A defeated Hero becomes a Legacy. Its Ability requires Ready.',5);if(h?.casting)enqueue('casting','Casting targets a position. It can release later unless canceled or paused.',4);}
   for(const evt of s.presentationEvents||[]){if(!evt?.id||observedEvents.has(evt.id))continue;observedEvents.add(evt.id);if(evt.side==='PLAYER'&&/RANK_UP/.test(evt.type||''))enqueue('rankup','Rank Up increases Mana Regen by 1 and returns eligible EXP Cards.',5);}
   if(Number(s.manaDebt||0)>0)enqueue('debt','Mana Debt reduces your Mana gain in future Draw Phases.',5);
   
   // A new urgent first encounter should not wait behind old phase/type lessons.
   if(!context&&active&&queue[0]?.priority>active.priority&&active.priority<=3&&queue[0].priority>=8){if(Date.now()<activeUntil)queue.push(active);activeUntil=0;}
   updateDisplay();layout();
 }
 setInterval(tick,140);
 // Observe popup openings immediately (without touching gameplay events).
 let popupFrame=0;const popupObserver=new MutationObserver(records=>{if(!inMatch||popupFrame)return;if(!records.some(r=>r.target instanceof Element&&r.target.matches(modalSelector.replace(/\.open/g,''))))return;popupFrame=requestAnimationFrame(()=>{popupFrame=0;tick();});});popupObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});window.addEventListener('resize',()=>requestAnimationFrame(layout),{passive:true});window.addEventListener('glviewportchange',()=>requestAnimationFrame(layout),{passive:true});tick();
})();
