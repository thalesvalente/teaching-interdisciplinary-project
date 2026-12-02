(()=>{'use strict';
const $=id=>document.getElementById(id), BANK=JSON.parse($('bank').textContent), KEY='ppi-final-v1', online=!!(window.google&&google.script&&google.script.run);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n===null||n===undefined?'—':Number(n).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
const normalize=s=>s.trim().toUpperCase(), valid=s=>/^[0-9]{8}\.ITA[0-9]{4}$/.test(s);
const trackTitle=k=>BANK.tracks[k]?.title||'—';
const uuid=()=>crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('').replace(/^(........)(....)(....)(....)(............)$/,'$1-$2-$3-$4-$5');
const MAX_MEMBERS=30;
const roster=members=>members.map(x=>typeof x==='string'?normalize(x):normalize(x.matricula)).sort();
const sameRoster=(a,b)=>JSON.stringify(roster(a))===JSON.stringify(roster(b));
const countLabel=n=>n===1?'1 integrante':n+' integrantes';
let s={version:BANK.version,layout:2,attempts:[],lastTeam:[],active:null},selected='',busy=false,serverBest=null,authenticated=false,rosterConfirmed=false,team=[],namesMode=false,storageOK=true;
try{
 const x=JSON.parse(localStorage.getItem(KEY)||'null');
 if(x?.version===BANK.version&&x.layout===2&&Array.isArray(x.attempts)&&Array.isArray(x.lastTeam))s=x;
 else if(x?.version===BANK.version&&x.students&&typeof x.students==='object'){
  for(const [mat,student] of Object.entries(x.students))if(valid(mat)&&Array.isArray(student.attempts))for(const a of student.attempts)s.attempts.push({...a,members:[mat]});
  if(x.active?.mat&&valid(x.active.mat)){s.lastTeam=[x.active.mat];s.active=x.active.id;}
 }
}catch{}
s.attempts=s.attempts.filter(a=>a&&typeof a.id==='string'&&BANK.tracks[a.track]&&Array.isArray(a.answers)&&Array.isArray(a.order)&&Array.isArray(a.members)&&a.members.length>0&&a.members.length<=MAX_MEMBERS&&a.members.every(valid)&&new Set(a.members).size===a.members.length);
const active=()=>s.attempts.find(a=>a.id===s.active);
const restoreTeam=active()?.members||s.lastTeam,restoreNames=active()?.names||s.lastNames||{};
if(Array.isArray(restoreTeam)&&restoreTeam.length<=MAX_MEMBERS&&restoreTeam.every(valid)&&new Set(restoreTeam).size===restoreTeam.length)team=restoreTeam.map(matricula=>({matricula,codigo:'',nome:typeof restoreNames[matricula]==='string'?restoreNames[matricula]:''}));
if(online||!active())s.active=null;else rosterConfirmed=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));storageOK=true}catch{storageOK=false}$('storage').textContent=storageOK?'Progresso salvo neste navegador.':'Não foi possível salvar no navegador: mantenha a página aberta e baixe o PDF.';}
function shuffled(xs){const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function stats(a){const q=BANK.tracks[a.track].questions,parts=[0,0,0,0,0];a.answers.forEach((v,i)=>{if(v===q[i].correct)parts[q[i].mission]+=.5});return {parts,grade:parts.reduce((x,y)=>x+y,0),done:a.answers.filter(Boolean).length};}
const complete=a=>a.answers.length===20&&a.answers.every(Boolean);
function completed(mat){return s.attempts.filter(a=>a.members.includes(mat)&&complete(a));}
function localBest(mat){let by={eda:null,memorias:null},best=null;const rows=completed(mat);for(const a of rows){const g=stats(a).grade;by[a.track]=by[a.track]===null?g:Math.max(by[a.track],g);if(best===null||g>best)best=g;}return {...by,best,attempts:rows.length};}
function rpc(name,...args){return new Promise((resolve,reject)=>{if(!online)return reject(Error('Recebimento indisponível nesta versão.'));const timer=setTimeout(()=>reject(Error('Tempo de confirmação esgotado; tente enviar novamente.')),45000);google.script.run.withSuccessHandler(v=>{clearTimeout(timer);resolve(v)}).withFailureHandler(e=>{clearTimeout(timer);reject(Error(e?.message||'Falha no envio.'))})[name](...args)})}
function setStatus(text,type=''){const n=$('status');n.textContent=text;n.className='status '+type;}
function setMemberError(text){$('memberError').textContent=text;$('memberError').hidden=!text;}
function memberCards(){return [...$('memberRows').querySelectorAll('.member-card')];}
function renumber(){const cards=memberCards();cards.forEach((c,i)=>{c.querySelector('.member-number').textContent='Integrante '+(i+1);c.querySelector('[data-remove]').disabled=cards.length===1||namesMode;c.querySelector('[data-remove]').hidden=namesMode;});$('addMember').disabled=cards.length>=MAX_MEMBERS||namesMode;$('addMember').hidden=namesMode;}
function addMember(member={matricula:'',codigo:''}){
 if(memberCards().length>=MAX_MEMBERS)return;
 const card=document.createElement('div');card.className='member-card';
 card.innerHTML='<div class="member-head"><strong class="member-number"></strong><button type="button" class="secondary" data-remove>Remover</button></div><div class="fields"><label class="name-field">Nome completo <input class="member-name" maxlength="120" autocomplete="name" placeholder="Nome completo do integrante"></label><label>Matrícula <input class="member-mat" maxlength="16" autocomplete="off" placeholder="20260000.ITA0000" spellcheck="false"></label><label>Confirme a matrícula <input class="member-confirm" maxlength="16" autocomplete="off" placeholder="20260000.ITA0000" spellcheck="false"></label>'+(online?'<label class="code-field">Código individual <input class="member-code" type="password" maxlength="20" autocomplete="off" placeholder="Fornecido pelo professor"></label>':'')+'</div>';
 card.querySelector('.member-name').value=member.nome||'';card.querySelector('.member-mat').value=member.matricula||'';card.querySelector('.member-confirm').value=member.matricula||'';
 if(online)card.querySelector('.member-code').value=member.codigo||'';if(namesMode){card.querySelector('.member-mat').readOnly=true;card.querySelector('.member-confirm').readOnly=true;if(online)card.querySelector('.code-field').hidden=true;}
 card.addEventListener('input',()=>{if(!busy)setMemberError('');});
 card.querySelector('[data-remove]').onclick=()=>{if(!busy&&memberCards().length>1){card.remove();renumber();setMemberError('');}};
 $('memberRows').append(card);renumber();return card;
}
function openTeam(){if(busy||active())return;namesMode=false;$('teamDialogTitle').textContent='Integrantes da atividade';$('confirmTeam').textContent='Confirmar integrantes';$('memberRows').replaceChildren();(team.length?team:[{}]).forEach(addMember);setMemberError('');$('teamDialog').showModal();}
const nameValid=nome=>typeof nome==='string'&&nome.trim().length>=3&&nome.length<=120&&/^[\p{L}][\p{L}\p{M} .’'\-]+$/u.test(nome.trim());
const namesFor=members=>Object.fromEntries(members.map(m=>[m.matricula,m.nome]));
const missingNames=a=>a.members.some(m=>!nameValid(a.names?.[m]));
function attachNames(a){if(!a.names)a.names={};for(const m of team)if(a.members.includes(m.matricula)&&!nameValid(a.names[m.matricula])&&nameValid(m.nome))a.names[m.matricula]=m.nome;}
function openNames(a){namesMode=true;$('teamDialogTitle').textContent='Completar nomes do comprovante';$('confirmTeam').textContent='Salvar nomes';$('memberRows').replaceChildren();a.members.forEach(m=>addMember({matricula:m,nome:a.names?.[m]||team.find(t=>t.matricula===m)?.nome||'',codigo:''}));setMemberError('');$('teamDialog').showModal();}

async function confirmTeam(){
 if(busy)return;
 try{
  let members=memberCards().map((c,i)=>{
   const nome=c.querySelector('.member-name').value.trim().replace(/\s+/g,' '),m=normalize(c.querySelector('.member-mat').value),confirm=normalize(c.querySelector('.member-confirm').value),codigo=online&&!namesMode?normalize(c.querySelector('.member-code').value):'';
   if(!nameValid(nome))throw Error('Integrante '+(i+1)+': informe o nome completo.');
   if(!valid(m)||m!==confirm)throw Error('Integrante '+(i+1)+': informe e confirme a matrícula no formato 20260000.ITA0000.');
   if(online&&!namesMode&&!/^[A-F0-9]{20}$/.test(codigo))throw Error('Integrante '+(i+1)+': informe o código individual.');
   return {matricula:m,codigo,nome};
  });
  if(!members.length||members.length>MAX_MEMBERS||new Set(members.map(m=>m.matricula)).size!==members.length)throw Error('Informe matrículas distintas, sem duplicatas.');
  members.sort((a,b)=>a.matricula.localeCompare(b.matricula));
  setMemberError('');busy=true;$('confirmTeam').disabled=true;$('closeTeam').disabled=true;$('addMember').disabled=true;memberCards().forEach(c=>{c.querySelector('[data-remove]').disabled=true;c.querySelectorAll('input').forEach(i=>i.disabled=true);});
  let response=null;
  if(online){response=await rpc('consultarFinalEquipe',members.map(({matricula,codigo})=>({matricula,codigo})));if(!response?.ok||!sameRoster(response.members,members))throw Error('Não foi possível confirmar todos os integrantes.');}
  team=members;authenticated=online;rosterConfirmed=true;serverBest=online&&team.length===1?response.summary:null;s.lastTeam=roster(team);s.lastNames=namesFor(team);save();
  $('teamDialog').close();setStatus(countLabel(team.length)+' confirmado(s). Escolham a trilha.','ok');render();
 }catch(e){setMemberError(e.message)}finally{busy=false;$('confirmTeam').disabled=false;$('closeTeam').disabled=false;memberCards().forEach(c=>c.querySelectorAll('input').forEach(i=>i.disabled=false));renumber()}
}
function teamConfirmed(){return team.length>0&&team.every(m=>nameValid(m.nome))&&rosterConfirmed&&(!online||authenticated);}
function drawTeam(){
 $('teamCount').textContent=countLabel(team.length);$('teamList').innerHTML=team.length?team.map((m,i)=>'<span class="team-person">'+esc(m.nome||'Nome a confirmar')+'<small>'+esc(m.matricula)+'</small></span>').join(''):'<p class="muted">Nenhum integrante cadastrado.</p>';
 $('editTeam').textContent=team.length?'Editar integrantes':'Cadastrar integrantes';
}
function history(){
 const h=$('history');h.replaceChildren();if(!teamConfirmed()){h.textContent='Cadastre os integrantes para consultar as tentativas.';return;}
 const rows=s.attempts.filter(a=>complete(a)&&sameRoster(a.members,team));
 if(!rows.length){h.textContent='Nenhuma tentativa concluída para esta formação neste navegador.';return;}
 for(const a of rows.slice().reverse()){const row=document.createElement('div');row.className='history-item';const p=document.createElement('span');p.textContent=trackTitle(a.track)+' · '+fmt(stats(a).grade)+'/10 · '+(a.receipt?'registrada':'local')+' · '+countLabel(a.members.length);const b=document.createElement('button');b.className='secondary';b.textContent='Reabrir comprovante';b.onclick=()=>{if(!teamConfirmed()||!sameRoster(a.members,team))return;s.active=a.id;a.feedback=false;attachNames(a);save();render();$('finish').focus();};row.append(p,b);h.append(row);}
}
function bestCard(){
 drawTeam();const group=team.length>1;$('individualSummary').hidden=group;$('groupSummary').hidden=!group;
 if(!group){
  const m=team[0]?.matricula,b=teamConfirmed()?(online?serverBest:localBest(m)):null;
  $('bestE').textContent=fmt(b?.eda);$('bestM').textContent=fmt(b?.memorias);$('bestAll').textContent=fmt(b?.best);$('countAttempts').textContent=b?.attempts||0;
  $('bestCaption').textContent=online&&authenticated?'Maior nota registrada na planilha para esta matrícula.':'Maior nota concluída neste navegador; não equivale a registro no Google.';
 }
 history();
}
async function start(k){if(busy)return;try{
 if(!teamConfirmed()){openTeam();return;}
 const members=roster(team);
 const unfinished=s.attempts.find(a=>a.track===k&&!complete(a)&&sameRoster(a.members,members));
 if(unfinished){s.active=unfinished.id;attachNames(unfinished);selected='';save();render();$('qPrompt').focus();return;}
 const a={id:uuid(),members,names:namesFor(team),track:k,answers:[],order:BANK.tracks[k].questions.map(q=>shuffled(q.options.map(o=>o.id))),created:new Date().toISOString(),receipt:null};
 s.attempts.push(a);s.active=a.id;selected='';save();render();$('qPrompt').focus();
 }catch(e){setStatus(e.message,'err')}}
function goHome(){if(busy)return;s.active=null;selected='';save();render();$('identity').scrollIntoView({block:'start'});}
function diagram(q,choice){
 if(q.kind==='table'){const o=q.options.find(v=>v.id===choice),ok=choice===q.correct;return '<div class="visual-diagram"><div class="symbol-title">Dados e teste da regra</div><div class="sim-table" role="table" aria-label="Simulação tabular">'+q.evidence.map(e=>'<div role="row"><b role="cell">'+esc(e[0])+'</b><span role="cell">'+esc(e[1])+'</span></div>').join('')+'<div role="row" class="'+(ok?'accepted':'rejected')+'"><b role="cell">'+(ok?'✓':'✕')+' Efeito</b><span role="cell">'+esc(o.effect)+'</span></div></div></div>';}if(!q.diagram)return '';
 const d=q.diagram,i=q.options.findIndex(o=>o.id===choice), isLinks=q.kind==='links';
 if(isLinks){const max=d.max[i],min=d.min[i];return '<div class="visual-diagram"><div class="symbol-title">Modelo escolhido: '+esc(d.left)+' 1 — '+esc(d.mult[i])+' '+esc(d.right)+'</div><div class="demo-links"><strong>'+esc(q.evidence[0][0])+'</strong><div class="connector"></div><div class="link-items"><div class="record accepted">✓ Primeiro vínculo</div><div class="record '+(max>=2?'accepted':'rejected')+'">'+(max>=2?'✓ Aceito':'✕ Bloqueado')+' · segundo vínculo</div></div></div><div class="demo-zero '+(min===0?'accepted':'rejected')+'">'+(min===0?'✓':'✕')+' '+esc(q.evidence[1][0])+' · '+(min===0?'ausência de vínculo aceita':'ausência viola o mínimo')+'</div></div>';}
 const sym=d.symbols[i],style=sym==='filled'?'filled':sym==='empty'?'empty':sym==='triangle'?'triangle':'line';
 return '<div class="visual-diagram"><div class="symbol-title">Notação selecionada</div><div class="uml-rel" role="img" aria-label="'+esc(d.left+' — '+q.options[i].label+' — '+d.right)+'"><span>'+esc(d.left)+'</span><div class="uml-edge '+style+'"><i></i></div><span>'+esc(d.right)+'</span></div><p class="small">'+(sym==='filled'?'Losango preenchido no todo.':sym==='empty'?'Losango vazio no todo.':sym==='triangle'?'Triângulo vazio aponta para a classe geral.':'Traço simples, sem propriedade composta implícita.')+'</p></div>';
}
function renderModel(q,choice,done){
 const html=PPIModelDiagram(q,choice);$('questionModel').hidden=done||!html;
 $('jumpModel').hidden=done||!html||!choice;$('modelPreview').innerHTML=done?'':html;$('modelState').textContent=choice?'Proposta selecionada':'A completar';
 $('modelHint').textContent=choice?'Visualize a proposta escolhida. Confirme para compará-la com o modelo correto.':'Selecione uma alternativa para visualizar a proposta, antes de confirmar.';
}
function modelComparison(q,choice){
 const proposed=PPIModelDiagram(q,choice);if(!proposed)return '';
 const ok=choice===q.correct;
 return '<div class="model-compare '+(ok?'single':'')+'"><div class="compare-card '+(ok?'':'is-wrong')+'"><h4>'+(ok?'✓ Sua proposta corresponde ao modelo de referência':'✕ Sua proposta')+'</h4>'+proposed+'</div>'+(!ok?'<div class="compare-card"><h4>✓ Modelo correto de referência</h4>'+PPIModelDiagram(q,q.correct)+'</div>':'')+'</div>';
}
function visual(q,choice){const o=q.options.find(x=>x.id===choice),right=q.options.find(x=>x.id===q.correct),ok=choice===q.correct;
 const icon=ok?'✓':'✕',title=q.kind==='table'?'Simulação da regra':q.kind==='links'?'Simulação dos vínculos':q.kind==='uml'?'Consequência no modelo':'Rastreabilidade da decisão';
 return '<div class="feedback '+(ok?'ok':'err')+'" role="status"><div class="tag">'+esc(title)+'</div><h3>'+icon+' '+(ok?'Resposta correta · +0,5 ponto':'Resposta incorreta · 0 ponto')+'</h3>'+modelComparison(q,choice)+(q.kind==='links'||q.kind==='table'?diagram(q,choice):'')+'<div class="outcome"><div class="source-box"><b>Evidências usadas</b>'+q.evidence.map(e=>'<p><strong>'+esc(e[0])+':</strong> '+esc(e[1])+'</p>').join('')+'</div><div class="flow-arrow" aria-hidden="true">↓</div><div class="result-box '+(ok?'accepted':'rejected')+'"><strong>'+icon+' Resultado da sua escolha</strong><p>'+esc(o.effect)+'</p></div>'+(!ok?'<div class="result-box accepted"><strong>✓ Modelo ou decisão adequada</strong><p>'+esc(right.label)+'</p><p>'+esc(right.effect)+'</p></div>':'')+'</div><p class="why"><strong>Por quê?</strong> '+esc(q.why)+'</p></div>';
}
function render(){
 bestCard();const a=active();$('home').hidden=!!a;$('question').hidden=!a; $('finish').hidden=true;
 if(!a)return;
 const st=stats(a),i=a.answers.length,comp=i===20,qIndex=a.reviewIndex!==undefined?a.reviewIndex:(a.feedback===true&&i>0?i-1:i), q=BANK.tracks[a.track].questions[qIndex];
 $('attemptTeam').textContent=countLabel(a.members.length)+' · '+a.members.map(m=>(a.names?.[m]?a.names[m]+' ('+m+')':m)).join(' · ')+' · composição fixa nesta tentativa';$('trackNow').textContent=trackTitle(a.track);$('progress').value=i;$('progress').max=20;$('progressText').textContent=i+'/20 respondidas';$('score').textContent=fmt(st.grade);$('xp').textContent=String(st.grade*10)+' XP';
 $('missions').innerHTML=BANK.missions.map((m,j)=>'<div class="mission '+(j===Math.min(4,Math.floor(qIndex/4))?'current':'')+'"><span>'+String(j+1).padStart(2,'0')+'</span><div><b>'+esc(m)+'</b><small>'+Math.max(0,Math.min(4,i-j*4))+'/4 · '+fmt(st.parts[j])+' ponto(s)</small></div></div>').join('');
 if(comp&&!a.feedback&&a.reviewIndex===undefined){$('question').hidden=true;renderFinish(a,st);return;}
 if(!q){a.feedback=false;render();return;}
 const chosen=a.answers[qIndex],done=!!chosen;
 $('qTag').textContent='MISSÃO '+(q.mission+1)+' · QUESTÃO '+(qIndex+1)+' DE 20';$('qPrompt').textContent=q.prompt;
 $('evidence').innerHTML=q.evidence.map(e=>'<div class="evidence"><span>'+esc(e[0])+'</span><p>'+esc(e[1])+'</p></div>').join('');
 $('choices').innerHTML=a.order[qIndex].map((id,j)=>{const o=q.options.find(o=>o.id===id);return '<button class="choice '+(done&&id===chosen?(id===q.correct?'chosen correct':'chosen wrong'):'')+'" data-id="'+id+'" '+(done?'disabled':'')+' aria-pressed="'+String((done?chosen:selected)===id)+'"><span class="letter">'+String.fromCharCode(65+j)+'</span><span>'+esc(o.label)+'</span></button>'}).join('');
 $('check').hidden=done;$('check').disabled=!selected;$('next').hidden=!done;$('next').textContent=comp?'Ver resultado final →':'Próxima questão →';$('feedback').innerHTML=done?visual(q,chosen):'';
 renderModel(q,done?chosen:selected,done);$('qStatus').textContent=done?'A resposta desta tentativa foi registrada.':'Selecione e confirme uma alternativa.';
}
function renderFinish(a,st){$('finish').hidden=false;$('finalTrack').textContent=trackTitle(a.track)+' · '+countLabel(a.members.length)+' · Tentativa: '+a.id.slice(0,8);$('finalTeam').innerHTML=a.members.map(m=>'<span class="team-person">'+esc(a.names?.[m]||'Nome a completar')+'<small>'+esc(m)+'</small></span>').join('');$('finalGrade').textContent=fmt(st.grade)+'/10';$('finalCorrect').textContent=st.grade*2+'/20 acertos';$('finalParts').innerHTML=BANK.missions.map((m,i)=>'<div class="part"><span>'+esc(m)+'</span><progress value="'+st.parts[i]+'" max="2"></progress><strong>'+fmt(st.parts[i])+'/2</strong></div>').join('');
 $('attemptReceipt').textContent=a.receipt?'Registro confirmado · '+a.receipt.receipt:(online?'Tentativa ainda não registrada. Envie para garantir a nota.':'Comprovante local — sem envio automático.');$('attemptReceipt').className='status '+(a.receipt?'ok':'warn');$('send').hidden=!online;$('send').disabled=!!a.receipt||busy;$('pdf').disabled=busy;$('homeFromFinish').disabled=busy;
}
async function send(){const a=active();if(!a||!complete(a)||busy)return;try{
 if(!teamConfirmed()||!sameRoster(a.members,team))throw Error('Confirme novamente os mesmos integrantes.');
 busy=true;renderFinish(a,stats(a));$('attemptReceipt').textContent='Registrando na planilha…';
 const r=await rpc('registrarFinal',{version:BANK.version,id:a.id,members:team.map(({matricula,codigo})=>({matricula,codigo})),track:a.track,answers:a.answers.slice()});
 if(!r?.ok||r.id!==a.id||!sameRoster(r.members,a.members)||r.track!==a.track||r.grade!==stats(a).grade)throw Error('Recibo incompatível. Nenhum registro confirmado nesta tela.');
 a.receipt=r;if(team.length===1)serverBest=r;save();bestCard();
 }catch(e){$('attemptReceipt').textContent=e.message;$('attemptReceipt').className='status err';return;}finally{busy=false;$('send').disabled=!!a.receipt;$('pdf').disabled=false;$('homeFromFinish').disabled=false;}renderFinish(a,stats(a));}
async function pdf(){
 const a=active();if(!a||!complete(a)||busy)return;
 if(missingNames(a)){openNames(a);return;}
 try{
  if(!window.PPIFinalPDF)throw Error('Gerador PDF indisponível. Recarregue e tente novamente.');
  busy=true;renderFinish(a,stats(a));const mats=a.members,mat=mats[0],r=a.receipt,best=mats.length===1?(r?.best??localBest(mat).best):null;
  const bytes=await PPIFinalPDF.generate({bank:BANK,attempt:a,best}),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),link=document.createElement('a');
  link.href=url;link.download='PPI-FINAL-'+(mats.length===1?mat:'GRUPO-'+mats.length)+'-'+a.track+'-'+a.id.slice(0,8)+'.pdf';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch(e){$('attemptReceipt').textContent=e.message;$('attemptReceipt').className='status err';return;}finally{busy=false;$('send').disabled=!!a.receipt;$('pdf').disabled=false;$('homeFromFinish').disabled=false;}
}
$('jumpModel').onclick=()=>{$('questionModel').scrollIntoView({block:'start'});$('questionModel').focus({preventScroll:true});};$('editTeam').onclick=openTeam;$('addMember').onclick=()=>{const c=addMember();c?.querySelector('input').focus();};$('confirmTeam').onclick=confirmTeam;$('closeTeam').onclick=()=>{if(!busy)$('teamDialog').close();};$('teamDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault();});document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>start(b.dataset.track));$('choices').onclick=e=>{const b=e.target.closest('[data-id]');if(!b||b.disabled)return;selected=b.dataset.id;$('choices').querySelectorAll('[data-id]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.id===selected)));$('check').disabled=false;const a=active();if(a)renderModel(BANK.tracks[a.track].questions[a.answers.length],selected,false)};$('check').onclick=()=>{const a=active(),i=a?.answers.length;if(!a||i>=20||!selected||a.feedback)return;const q=BANK.tracks[a.track].questions[i];if(!q.options.some(o=>o.id===selected))return;a.answers.push(selected);a.feedback=true;selected='';save();render();$('feedback').scrollIntoView({block:'nearest'});};$('next').onclick=()=>{const a=active();if(!a||!a.feedback)return;a.feedback=false;delete a.reviewIndex;save();render();(a.answers.length===20?$('finish'):$('qPrompt')).focus()};$('back').onclick=goHome;$('homeFromFinish').onclick=goHome;$('send').onclick=send;$('pdf').onclick=pdf;
$('mode').textContent=online?'Modo conectado · Google Planilhas':'Modo local · PDF sem registro no Google';$('portal').href=online?'https://thalesvalente.github.io/teaching-interdisciplinary-project/':'../../';
if(online)setStatus('Cadastre ou reconfirme todos os integrantes e seus códigos individuais.');else setStatus(team.length?'Cadastro restaurado deste navegador. Confiram a formação antes de iniciar.':'Cadastrem os integrantes para iniciar. O comprovante PDF é local e não envia notas automaticamente.','warn');
save();render();
})();
