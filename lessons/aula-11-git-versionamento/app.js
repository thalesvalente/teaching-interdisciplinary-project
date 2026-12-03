/* Interface do Laboratório Vivo de Git. Todas as operações são fictícias e locais. */
(function(){
'use strict';
const E=window.GitLabEngine,C=window.GitLabContent,P=window.GitLabProgress;
if(!E||!C||!P){document.getElementById('resumeHint').textContent='Não foi possível carregar os módulos da aula. Recarregue a página ou use os cartões de leitura.';return;}
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={
 monitor:'<rect x="2.5" y="3.5" width="19" height="14" rx="2"/><path d="M12 17.5v3M7 21h10"/>',
 cloud:'<path d="M6.5 18a4.5 4.5 0 0 1-.8-8.93A6 6 0 0 1 17.2 8.7a4.65 4.65 0 0 1 .3 9.3Z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z"/><path d="M3 10h18"/>',
 box:'<path d="m3 7 9-4 9 4-9 4Z M3 7v10l9 4 9-4V7 M12 11v10 M7.5 5l9 4"/>',
 commit:'<circle cx="12" cy="12" r="4"/><path d="M2 12h6m8 0h6"/>',
 branch:'<circle cx="6" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 8v8m12-7c0 6-12 5-12 10"/>',
 merge:'<circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="12" cy="19" r="3"/><path d="M5 8c0 5 7 5 7 8m7-8c0 5-7 5-7 8"/>',
 terminal:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h5"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m7.5 12 3 3 6-6"/>',
 alert:'<path d="M12 3 2.5 20h19Z M12 9v5m0 3h.01"/>',
 x:'<circle cx="12" cy="12" r="9"/><path d="m8.5 8.5 7 7m0-7-7 7"/>',
 'arrow-right':'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 'arrow-left':'<path d="M20 12H5m6-6-6 6 6 6"/>',
 'arrow-up':'<path d="M12 20V5m-6 6 6-6 6 6"/>',
 'arrow-down':'<path d="M12 4v15m-6-6 6 6 6-6"/>',
 sync:'<path d="M4 8a8 8 0 0 1 13-3l3 3m0-4v4h-4 M20 16a8 8 0 0 1-13 3l-3-3m0 4v-4h4"/>',
 history:'<path d="M3 12a9 9 0 1 1 3 6.7M3 7v5h5 M12 7v5l4 2"/>',
 file:'<path d="M6 3h8l4 4v14H6Z M14 3v5h4 M9 12h6m-6 4h6"/>',
 book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2Z M12 7v15"/>',
 projector:'<rect x="3" y="3" width="18" height="13" rx="1.5"/><path d="M12 16v3l-5 3m5-3 5 3M8 8h8m-8 4h5"/>',
 motion:'<path d="M3 7h11m-11 5h8m-8 5h11m1-12 5 7-5 7"/>',
 flask:'<path d="M9 3h6m-5 0v7l-6 8a2 2 0 0 0 1.6 3h12.8a2 2 0 0 0 1.6-3l-6-8V3M7 15h10"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 route:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v5h12v1"/>',
 brain:'<path d="M10 4a4 4 0 0 0-6 3 4 4 0 0 0-1 6 4 4 0 0 0 4 5c0 3 5 3 5 0V5c0-2-2-2-2-1Zm4 0a4 4 0 0 1 6 3 4 4 0 0 1 1 6 4 4 0 0 1-4 5c0 3-5 3-5 0V5c0-2 2-2 2-1Z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 bulb:'<path d="M9 18h6m-5 3h4M8 15a7 7 0 1 1 8 0l-1 3H9Z"/>',
 home:'<path d="m3 10 9-7 9 7v11H3Z M9 21v-7h6v7"/>',
 download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 rotate:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 review:'<path d="M4 4h16v12H9l-5 4Z M8 9l2 2 5-5"/>',
 dot:'<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
 archive:'<rect x="4" y="4" width="16" height="4" rx="1"/><path d="M5 8v12h14V8m-9 4h4"/>'
};
const icon=(name,cls='')=>'<svg class="ic '+esc(cls)+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(ICONS[name]||ICONS.info)+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const opt=(q,id)=>q.options.find(o=>o.id===id);
const qSteps=new Map(C.steps.filter(s=>s.type==='question').map(s=>[s.question.id,C.steps.indexOf(s)]));
let storageOK=true,student=P.newProgress(),teacher=P.newProgress(),reduced=false;
try{
 const raw=localStorage.getItem(P.KEY);if(raw)student=P.sanitize(JSON.parse(raw));
 reduced=localStorage.getItem(P.KEY+'-motion')==='true';
}catch(e){storageOK=false}
let mode=new URLSearchParams(location.search).get('modo')==='docente'?'teacher':'student',started=mode==='teacher';
let savedModes={student,teacher},view={selection:'',replay:false,inspector:null,inspectOpen:false,console:null,notesOpen:false,terminalOpen:false,areasOpen:false};
let openNotes=new Set(),lastPdfTrigger=null,pdfBusy=false;
const current=()=>savedModes[mode];
const currStep=()=>C.steps[current().cursor]||null;
function save(){if(mode==='teacher')return;try{localStorage.setItem(P.KEY,JSON.stringify(current()));storageOK=true}catch(e){storageOK=false}}
function announce(message){$('announce').textContent=message}
function focusTo(id,scroll=true){
 const el=$(id);if(!el)return;
 try{if(scroll)el.scrollIntoView({block:'start',behavior:'instant'});el.focus({preventScroll:true});}catch(e){el.focus()}
}
function activeFrame(step=currStep()){
 if(!step||step.type==='diagnostic')return{state:null,n:0,event:null,previous:null,answer:null,answered:!!(step&&current().diagnostic&&!view.replay)};
 const p=current(),n=step.type==='actions'?(p.runs[step.id]||0):(p.answers[step.question.id]&&!view.replay?1:0),event=n?step.events[n-1]:null;
 return{state:step.frames[n],n,event,previous:n?step.frames[n-1]:null,answer:step.type==='question'&&n?p.answers[step.question.id]:null,answered:step.type==='question'&&n===1};
}
function tipScope(s,source){return source==='remote'?s.remote.branches.main:E.tip(s)}
function known(s,scope){return scope==='remote'?s.remote.known:scope==='local'?(s.local?.known||[]):s.peer?.known||[]}
function initialInspector(step){
 if(!step?.frames)return null;
 const f=activeFrame(step),s=f.state;
 if(step.initialInspector){
   if(f.answered&&f.event?.view?.kind==='commit')return{...step.initialInspector,id:f.event.view.id,compare:'C3'};
   return {...step.initialInspector};
 }
 if(f.event?.view?.kind==='diff')return{kind:'diff',staged:f.event.view.staged,files:f.event.view.files};
 if(f.event?.view?.kind==='conflict')return{kind:'work',file:f.event.view.file};
 const source=s.local?'local':'remote',id=tipScope(s,source);
 return id?{kind:'commit',source,id,file:E.FS,compare:s.commits[id].parents[0]||''}:null;
}
function resetView(step=currStep()){
 view={selection:'',replay:false,inspector:null,inspectOpen:false,console:null,notesOpen:openNotes.has(step?.mission),terminalOpen:false,areasOpen:false};
 if(step?.frames){const f=activeFrame(step);view.inspector=initialInspector(step);view.inspectOpen=!!step.initialInspector||!!(f.event?.view?.kind==='diff'||f.event?.view?.kind==='conflict')}
}
function enter(i,focus=true){
 const p=current();if(!P.canVisit(p,i,mode==='teacher'))return;
 p.cursor=i;resetView();save();render();
 if(focus)focusTo(i===C.steps.length?'resultTitle':'stepTitle');
}
function switchMode(m,start=true){
 mode=m;started=start;resetView();render();focusTo(start?(currStep()?'stepTitle':'resultTitle'):'start');
 announce(m==='teacher'?'Modo professor, demonstração independente do progresso do estudante.':'Modo estudante, seu progresso foi preservado.');
}
function home(){
 started=false;save();render();focusTo('start');
}
function updateSettings(){
 document.body.classList.toggle('teacher-mode',mode==='teacher');
 document.body.classList.toggle('reduce-motion',reduced);
 $('modeToggle').setAttribute('aria-pressed',String(mode==='teacher'));
 $('modeText').textContent=mode==='teacher'?'Voltar ao modo estudante':'Modo professor';
 $('motionToggle').setAttribute('aria-pressed',String(reduced));
 $('motionText').textContent=reduced?'Animações reduzidas':'Reduzir animações';
}
function renderHome(){
 const s=P.stats(savedModes.student),resuming=s.completeSteps>0||Object.values(savedModes.student.runs).some(n=>n>0);
 $('start').innerHTML=(resuming?(s.finished?'Ver resultado do percurso':'Continuar de onde parei'):'Começar percurso')+' '+icon('arrow-right');
 $('resumeHint').textContent=resuming?s.finished?'Percurso concluído neste navegador. Você pode revisar as missões ou gerar o comprovante.':s.answered+' de '+C.questions.length+' questões respondidas. O progresso fica neste navegador.':'Sem cadastro ou instalação. Experimente no computador ou no celular.';
 $('homeMissions').innerHTML=C.missions.filter(m=>m.id>=1&&m.id<=6).map(m=>'<div class="home-mission"><p class="eyebrow">'+icon(m.icon)+' MISSÃO '+m.id+' · '+m.minutes+' min</p><h3>'+esc(m.title)+'</h3><p>'+esc(m.goal)+'</p></div>').join('');
}
function renderMeta(){
 const p=current(),st=P.stats(p),step=currStep(),mi=step?step.mission:7;
 $('modeBadge').className='pill '+(mode==='teacher'?'purple':'blue');
 $('modeBadge').innerHTML=icon(mode==='teacher'?'projector':'monitor')+(mode==='teacher'?' Modo professor':' Modo estudante');
 $('progressInfo').innerHTML=mode==='teacher'?'<div class="progress-head"><span>Demonstração · etapa '+Math.min(p.cursor+1,C.steps.length)+' de '+C.steps.length+'</span><span>Sem pontuação</span></div><progress aria-label="Posição no roteiro" class="progress-meter" value="'+Math.min(p.cursor+1,C.steps.length)+'" max="'+C.steps.length+'"></progress>':
  '<div class="progress-head"><span>'+st.answered+'/10 respostas · '+st.completeSteps+'/'+st.totalSteps+' etapas</span><span class="progress-score">'+st.correct.toLocaleString('pt-BR')+'/10 <small> · primeira resposta</small></span></div><progress aria-label="Etapas concluídas" class="progress-meter" value="'+st.completeSteps+'" max="'+st.totalSteps+'"></progress>';
 $('missionNav').innerHTML=C.missions.map(m=>{
   const list=C.steps.map((x,i)=>({x,i})).filter(({x})=>x.mission===m.id),idx=list[0].i;
   const done=list.every(({x})=>p.done[x.id]),currentMission=mi===m.id,accessible=P.canVisit(p,idx,mode==='teacher');
   return '<button type="button" class="mission-tab '+(done?'finished':'')+'" data-nav-mission="'+m.id+'" '+(currentMission?'aria-current="step" ':'')+(!accessible?'disabled ':'')+' aria-label="'+esc((m.id===0?'Abertura':m.id===7?'Síntese':'Missão '+m.id)+': '+m.title+(done?', concluída':'')+', '+m.minutes+' minutos')+'"><span class="tab-top">'+icon(done?'check':!accessible?'lock':m.icon)+' '+(m.id>=1&&m.id<=6?'M'+m.id:'')+'</span><span class="tab-name">'+esc(m.short)+'</span><span class="tab-time">'+m.minutes+' min</span></button>'
 }).join('');
 $('teacherJump').hidden=mode!=='teacher';
 if(mode==='teacher'){
  $('jumpSelect').innerHTML=C.steps.map((s,i)=>'<option value="'+i+'" '+(p.cursor===i?'selected':'')+'>'+esc((s.mission===0?'Abertura':s.mission===7?'Síntese':'M'+s.mission)+' · '+s.title)+'</option>').join('')+'<option value="'+C.steps.length+'" '+(p.cursor===C.steps.length?'selected':'')+'>Encerramento docente</option>';
 }
 $('persistenceHint').textContent=mode==='teacher'?'A demonstração docente fica nesta sessão e não modifica as respostas do estudante.':storageOK?'Progresso e respostas ficam apenas neste navegador. Nomes e matrículas são opcionais e não são salvos.':'O armazenamento local está indisponível; seu progresso funciona nesta sessão, mas pode ser perdido ao recarregar.';
}
function snippet(text,file){
 if(text===null||text===undefined)return '(arquivo ausente)';
 if(file===E.FS){const t=text.match(/<h1>.*?<\/h1>/);return t?t[0]:text.split('\n').filter(Boolean)[0]||'(vazio)'}
 return text.split('\n').filter(Boolean).at(-1)||'(vazio)';
}
function pointer(name,id,kind,previous){
 return '<div class="ref-row '+esc(kind||'')+(previous!==undefined&&previous!==id?' changed-ref':'')+'"><span>'+icon(kind==='tracking'?'cloud':'branch')+esc(name)+'</span><span aria-label="aponta para '+esc(id)+'">→ <output>'+esc(id)+'</output></span></div>';
}
function graphPlot(s,source,ids,prev,orientation){
 const N=ids.length,lanes=ids.some(id=>s.commits[id].lane!==0)?2:1,old=new Set(prev?known(prev,source):[]),isVertical=orientation==='vertical',h=isVertical?N*70+10:lanes===1?88:138;
 const points={};ids.forEach((id,i)=>{
   const l=s.commits[id].lane?1:0;
   points[id]=isVertical?{x:lanes===1?17:l?36:13,y:(i*70+39)/h*100}:{x:(i+.5)/N*100,y:lanes===1?50:l?75:27};
 });
 let edges='';
 for(const id of ids){
  for(const parent of s.commits[id].parents){
   if(!points[parent])continue;
   const p=points[parent],c=points[id];
   let path;
   if(isVertical){const mid=(p.y+c.y)/2;path='M '+p.x+' '+p.y+' C '+p.x+' '+mid+' '+c.x+' '+mid+' '+c.x+' '+c.y}
   else{const mid=(p.x+c.x)/2;path='M '+p.x+' '+p.y+' C '+mid+' '+p.y+' '+mid+' '+c.y+' '+c.x+' '+c.y}
   edges+='<path class="'+(s.commits[id].lane?'edge-feature':'edge-main')+'" d="'+path+'"/>';
  }
 }
 const active=view.inspectOpen&&view.inspector?.kind==='commit'?view.inspector:null;
 let buttons=ids.map(id=>{
  const c=s.commits[id],pt=points[id],selected=active?.id===id&&active?.source===source,cl='commit-node'+(c.lane?' feature':'')+(prev&&!old.has(id)?' new-node':'');
  return '<button type="button" class="'+cl+'" data-commit="'+esc(id)+'" data-source="'+source+'" aria-pressed="'+String(selected)+'" aria-label="'+esc('Inspecionar '+id+' no '+(source==='local'?'Git local':'GitHub fictício')+': '+c.message+'; '+(c.parents.length?'pai(s) '+c.parents.join(', '):'primeiro commit'))+'" title="'+esc(id+' · '+c.message)+'" style="--x:'+pt.x+'%;--y:'+pt.y+'%">'+esc(id)+'</button>'+(isVertical?'<span class="graph-msg" style="--y:'+pt.y+'%;--label-left:'+(lanes===1?30:47)+'%" aria-hidden="true">'+esc(c.message)+'</span>':'');
 }).join('');
 return '<div class="graph-plot graph-'+orientation+'" style="--graph-height:'+h+'px;--vertical-height:'+h+'px;--plot-min:'+Math.max(120,N*58)+'px"><svg class="graph-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+edges+'</svg>'+buttons+'</div>';
}
function graphVisual(s,source,prev){
 const ids=s.order.filter(id=>known(s,source).includes(id));
 return '<div class="graph '+(ids.length<=2?'graph-small':'')+'" data-count="'+ids.length+'" aria-label="História: linhas ligam cada pai ao commit descendente."><div class="graph-scroll" data-graph-scroll="'+source+'" aria-label="Histórico de commits; percorra horizontalmente se necessário">'+graphPlot(s,source,ids,prev,'horizontal')+'</div><p class="graph-lane-label">Mais antigo → mais recente · toque ou clique nos commits<span class="pan-hint"> · deslize o histórico se necessário</span></p></div>';
}
function quickCommit(s,source,historyOnly=false){
 const i=view.inspectOpen&&view.inspector?.kind==='commit'&&view.inspector.source===source?view.inspector:null;
 if(!i||!known(s,source).includes(i.id))return '<p class="explore-idle">'+icon('eye')+' Selecione um commit para ver sua versão, aqui mesmo.</p>';
 const c=s.commits[i.id],title=c.tree[E.FS]?.match(/<h1>(.*?)<\/h1>/)?.[1],hasMap=!!c.tree[E.FS]?.includes('id="mapa"'),parent=c.parents[0],files=parent?E.diffTrees(s.commits[parent].tree,c.tree):[],added=files.reduce((n,f)=>n+f.lines.filter(x=>x.kind==='add').length,0),removed=files.reduce((n,f)=>n+f.lines.filter(x=>x.kind==='del').length,0);
 const preview=title?'<div class="snapshot-preview"><div class="snapshot-caption">'+icon('monitor')+' Representação da página registrada</div><strong class="snapshot-title">'+esc(title)+'</strong><div class="snapshot-map '+(hasMap?'present':'absent')+'">'+icon(hasMap?'check':'info')+' '+(hasMap?'Seção do mapa presente':'Seção do mapa ausente')+'</div></div>':'';
 if(historyOnly)return '<div class="quick-commit quick-first"><div class="quick-main"><span class="pill blue">'+esc(c.id)+' · selecionado</span><strong>'+esc(c.message)+'</strong></div>'+preview+'</div>';
 return '<div class="quick-commit"><div class="quick-main"><span class="pill '+(source==='local'?'blue':'green')+'">'+icon('commit')+' '+esc(c.id)+' · selecionado</span><strong>'+esc(c.message)+'</strong></div>'+(historyOnly?preview:'')+'<div class="quick-meta"><span>'+icon('branch')+' '+(c.parents.length?'Pai(s): '+esc(c.parents.join(', ')):'Primeiro commit')+'</span><span>'+esc(c.author)+'</span></div>'+(parent?'<div class="quick-diff">Desde '+esc(parent)+' (primeiro pai): <span class="added">+'+added+'</span> <span class="removed">−'+removed+'</span> <span class="muted">linha(s)</span></div>':'<div class="quick-diff muted">Sem commit anterior.</div>')+'<button type="button" class="secondary quick-open" data-action="open-inspection">'+icon('file')+' Código e comparação</button></div>';
}
function renderGraph(s,source,prev,historyOnly=false){
 const ids=s.order.filter(id=>known(s,source).includes(id)),l=source==='local',loc=s.local,branches=l?loc.branches:s.remote.branches,oldRefs=prev?(l?prev.local?.branches:prev.remote.branches):null;
 const refs=Object.entries(branches).map(([b,id])=>pointer(b,id,b==='main'?'':'feature',oldRefs?oldRefs[b]||'ausente':undefined)).join('');
 const head=l?'<p class="head-ref" data-head-ref="'+esc(loc.head)+'">'+icon('branch')+' HEAD → '+esc(loc.head)+' → '+esc(E.tip(s))+'</p>':'';
 const tracking=l&&!s.scope.startsWith('Histórico de consulta')&&Object.keys(loc.tracking).length?'<p class="tracking-caption">Referências de acompanhamento guardadas no computador (última informação do remoto)</p><div class="ref-list">'+Object.entries(loc.tracking).map(([b,id])=>pointer(b,id,'tracking',prev?.local?.tracking?prev.local.tracking[b]||'ausente':undefined)).join('')+'</div>':'';
 return '<section class="repo-history" data-history="'+source+'" aria-label="'+(l?'Histórico de commits local':'Histórico de commits remoto')+'"><div class="history-head"><h4>'+icon('commit')+' '+(l?'Histórico Git local':'Histórico GitHub')+'</h4><p class="small">'+ids.length+' '+(ids.length===1?'commit disponível':'commits disponíveis')+'</p></div>'+
 graphVisual(s,source,prev)+'<div class="quick-slot" data-quick-source="'+source+'">'+quickCommit(s,source,historyOnly)+'</div>'+head+'<div class="ref-list">'+refs+'</div>'+tracking+
 '<p class="hist-tip">Cada círculo é um commit. Inspecionar não altera arquivos nem a branch selecionada.</p></section>';
}
function area(s,kind,prev){
 const isWork=kind==='work',l=s.local,t=isWork?l.working:l.index,old=prev?.local?(isWork?prev.local.working:prev.local.index):null,rows=E.status(s),changed=old&&!E.eq(t,old),n=rows.filter(x=>isWork?x.dirty||x.conflict:x.staged).length;
 return '<section class="area '+(isWork?'working':'stage')+(changed?' changed':'')+'" aria-label="'+(isWork?'Área de trabalho':'Staging area')+'"><div class="area-head">'+icon(isWork?'folder':'box')+'<div><h4>'+(isWork?'Área de trabalho':'Staging area')+'</h4><small>'+(isWork?'Arquivos da pasta · edição':'Índice · conteúdo a registrar')+'</small></div></div><div class="file-list">'+rows.map(x=>{
   const file=x.file,hasConflict=l.merge?.conflicts?.[file]&&!l.merge.conflicts[file].staged,
   label=isWork?(x.conflict?x.label:x.dirty?'Modificado'+(x.staged?' após add':''):'Sem edição pendente'):(hasConflict?'Sem entrada normal · conflito':x.staged||l.merge?.conflicts?.[file]?.staged?'Preparado':'Igual ao último commit'),
   cls=hasConflict?'conflict':isWork&&x.dirty?'dirty':!isWork&&(x.staged||l.merge?.conflicts?.[file]?.staged)?'staged':'';
   return '<button type="button" class="file-btn" data-file="'+esc(file)+'" data-area="'+kind+'"><span class="file-name">'+icon('file')+esc(file)+'</span><span class="file-state '+cls+'">'+esc(label)+'</span><code class="file-snippet">'+esc(hasConflict&&!isWork?'Índice de conflito':snippet(E.value(t,file),file))+'</code></button>'
 }).join('')+'</div><p class="area-note">'+(isWork?n?n+' '+(n===1?'arquivo pendente':'arquivos pendentes'):'Sem edição não preparada':n?n+' '+(n===1?'alteração preparada':'alterações preparadas'):l.merge?'Aguardando preparação da resolução':'Sem alterações preparadas em relação a HEAD')+'</p></section>';
}
function repoChanged(s,source,prev){
 if(!prev)return false;
 return source==='local'?JSON.stringify(s.local)!==JSON.stringify(prev.local):JSON.stringify(s.remote)!==JSON.stringify(prev.remote);
}
function peerCard(s){
 if(!s.peer)return '';
 const p=s.peer,remote=s.remote.branches[p.branch],updated=remote===p.tip;
 return '<section class="peer-card" aria-label="Computador de Pedro, segundo desenvolvedor fictício">'+icon('monitor')+'<div><b>Computador de Pedro · colega fictício</b><p>'+esc(p.branch)+' → '+esc(p.tip)+' no computador dele.</p><span class="pill purple">'+icon('arrow-up')+' Publicou '+esc(p.tip)+' no GitHub</span><p>'+ (updated?'A publicação mais recente da main é essa versão.':'A main na nuvem avançou para '+esc(remote)+'. Pedro ainda não atualizou.')+'</p></div></section>';
}
function renderPR(s){
 const p=E.prState(s);if(!p)return '';
 const statuses={review:['amber','Aguardando revisão'],conflict:['red','Bloqueada: conflito'],approved:['green','Revisão aprovada'],merged:['green','Integrada'],missing:['red','Branch indisponível']},v=statuses[p.status];
 return '<section class="pr-card '+(p.status==='conflict'?'conflict':'')+'" aria-label="Pull request fictício"><h4>'+icon('review')+' Pull request (PR) · GitHub fictício</h4><span class="pill '+v[0]+'">'+icon(p.status==='conflict'?'alert':p.status==='merged'||p.status==='approved'?'check':'branch')+v[1]+'</span><div class="pr-refs"><span>'+esc(p.head)+' → '+esc(p.headTip)+'</span><span aria-hidden="true">⇢</span><span>'+esc(p.base)+' → '+esc(p.baseTip)+'</span></div><p>'+(p.status==='conflict'?'O remoto tem alterações incompatíveis em '+esc(p.conflicts.join(', '))+'. Resolva na feature e publique antes de integrar.':p.status==='merged'?'A main remota recebeu '+esc(p.mergeId)+'. Não houve atualização automática do computador de Ana.':p.status==='approved'?'Pronta para integrar com a estratégia escolhida.':'Proposta de revisão, sem alteração automática da branch principal.')+'</p><button type="button" class="quiet" data-action="prdiff">'+icon('eye')+' Ver diff da proposta</button></section>';
}
function flow(event){
 const t=event?.transport;
 let horiz='dot',vert='dot',lab='Sem transferência',note=event?'Operação local ou consulta':'Estado antes da ação',kind='';
 if(t==='upload'){horiz='arrow-right';vert='arrow-down';lab='Envio';note='Ana → GitHub';kind='upload'}
 else if(t==='download'){horiz='arrow-left';vert='arrow-up';lab=event.action.op.type==='clone'?'Clonagem':'Busca';note='GitHub → Ana';kind='download'}
 else if(t==='integrate'){horiz='arrow-left';vert='arrow-up';lab='Busca e integração';note='GitHub → Ana';kind='integrate'}
 else if(t==='peer'){horiz='cloud';vert='cloud';lab='Ação de Pedro';note='Outro computador → GitHub';kind='peer'}
 else if(t==='remote'){horiz='merge';vert='merge';lab='Merge na nuvem';note='Sem atualizar Ana';kind='peer'}
 const cmd=t==='upload'?'git push':t==='download'?(event.action.op.type==='clone'?'git clone':'git fetch'):t==='integrate'?'git pull --ff-only':'';
 return '<div class="flow-column '+kind+(t?' active':'')+'" aria-label="'+esc(lab+': '+note+(cmd?' · '+cmd:''))+'"><div class="flow-symbol">'+icon(horiz,'horizontal-arrow')+icon(vert,'vertical-arrow')+'</div><div><span class="flow-label">'+esc(lab)+'</span>'+(cmd?'<code class="flow-command">'+esc(cmd)+'</code>':'')+'<small>'+esc(note)+'</small></div></div>';
}
function conflictPanel(s){
 const m=s.local?.merge;if(!m)return '';
 return Object.entries(m.conflicts).map(([file,c])=>{
   const label=c.staged?'Resolução preparada · falta commit':c.edited?'Resolução editada · falta add':'Conflito aberto · nenhuma versão nova registrada';
   return '<section class="conflict-panel"><h3>'+icon('alert')+' '+esc(file)+' · '+esc(label)+'</h3><div class="conflict-grid">'+[['Base '+m.base,c.base],['Ana · '+E.tip(s),c.ours],['Pedro · '+m.target,c.theirs]].map(([l,text])=>'<div class="conflict-version"><b>'+esc(l)+'</b><code>'+esc(snippet(text,file))+'</code></div>').join('')+'</div><p class="small">'+(c.edited?'A versão editada pode ser consultada na área de trabalho. O merge só termina com o commit.':'As duas alterações modificam a mesma linha. Abra o arquivo da área de trabalho para ver os marcadores e a incompatibilidade.')+'</p><button type="button" class="secondary" data-file="'+esc(file)+'" data-area="work">'+icon('eye')+' Ver arquivo em resolução</button></section>'
 }).join('');
}
function localFlow(event){
 const t=event?.action?.op?.type;
 if(t!=='add'&&t!=='commit')return '';
 const from=t==='add'?['folder','Área de trabalho']:['box','Índice'],to=t==='add'?['box','Índice']:['commit','Histórico local'];
 return '<div class="local-flow" aria-label="'+esc(from[1]+' para '+to[1])+'"><span>'+icon(from[0])+esc(from[1])+'</span>'+icon('arrow-right')+'<span>'+icon(to[0])+esc(to[1])+'</span><code>'+esc(t==='add'?'git add':'git commit')+'</code></div>';
}
function mobileOverview(s){
 const local=s.local,remote=s.remote;
 const list=refs=>Object.entries(refs).map(([name,id])=>'<span>'+esc(name)+' → <b>'+esc(id)+'</b></span>').join('');
 return '<section class="mobile-compare" aria-label="Resumo dos ponteiros: computador e nuvem"><div class="quick-repo local"><strong>'+icon('monitor')+' Ana · local</strong>'+(local?list(local.branches)+'<small>HEAD: '+esc(local.head)+'</small>'+(local.tracking['origin/main']?'<small>Última info: origin/main → <b>'+esc(local.tracking['origin/main'])+'</b></small>':''):'<span>Sem cópia local</span>')+'</div><div class="quick-repo remote"><strong>'+icon('cloud')+' GitHub · nuvem</strong>'+list(remote.branches)+'</div></section>';
}
function board(step,f){
 const s=f.state;if(!s)return '';
 const historical=step.layout==='history',local=s.local,prev=f.previous;
 const areasFirst=['editar-status','preparar-editar-diff','prever-indice'].includes(step.id);
 const workHtml=local?'<div class="areas">'+area(s,'work',prev)+area(s,'index',prev)+'</div>':'';
 const workSummary=local?'<div class="file-summary">'+[E.FS,E.README].map(file=>'<button type="button" class="file-summary-item" data-file="'+esc(file)+'" data-area="work"><b>'+esc(file)+'</b><code>'+esc(snippet(E.value(local.working,file),file))+'</code></button>').join('')+'</div>':'';
 const compactAreas=local&&!historical?'<details class="areas-detail" id="areasDetails" '+(view.areasOpen?'open':'')+'><summary>'+icon('folder')+' Arquivos e índice · '+E.status(s).filter(x=>x.dirty||x.conflict).length+' pendente(s) · '+E.status(s).filter(x=>x.staged).length+' preparado(s)</summary>'+workHtml+'</details>'+workSummary:'';
 const graphAndFiles=local?(historical?renderGraph(s,'local',prev,true):areasFirst?workHtml+renderGraph(s,'local',prev):renderGraph(s,'local',prev)+compactAreas):'';
 const localRepo='<section class="repo local'+(repoChanged(s,'local',prev)?' changed':'')+'" data-repo="local"><header class="repo-heading">'+icon('monitor')+'<div><h3>Computador · Ana</h3><p>Git local · não é a nuvem</p></div></header><div class="repo-body">'+(!local?'<div class="empty-repo"><div>'+icon('folder')+'<b>Sem cópia local</b><p>O projeto existe somente no remoto. A clonagem vai criar a pasta e o Git local.</p></div></div>':localFlow(f.event)+graphAndFiles+(s.drafts.length&&!historical&&step.mission===3?'<div class="draft-box">'+icon('archive')+' Rascunho do exercício anterior preservado. <button type="button" class="secondary" data-action="draft">Consultar rascunho fictício</button></div>':''))+'</div></section>';
 const remoteRepo='<section class="repo remote'+(repoChanged(s,'remote',prev)?' changed':'')+'" data-repo="remote"><header class="repo-heading">'+icon('cloud')+'<div><h3>GitHub · nuvem fictícia</h3><p>Repositório remoto · outra cópia</p></div></header><div class="repo-body">'+renderGraph(s,'remote',prev)+peerCard(s)+renderPR(s)+'</div></section>';
 return '<section class="board" id="board" aria-labelledby="boardTitle"><div class="board-title"><h3 id="boardTitle" tabindex="-1">Mapa visual do repositório</h3><button type="button" class="quiet" data-action="inspect-default">'+icon('eye')+' '+'Explorar código'+'</button></div>'+(historical?'':mobileOverview(s))+'<div class="board-grid '+(historical?'history-only':'')+'">'+localRepo+(historical?'':flow(f.event)+remoteRepo)+'</div>'+conflictPanel(s)+operationEvidence(step,f)+'</section>';
}
function operationEvidence(step,f){
 const v=f.event?.view;
 if(!v||!['diff','conflict','work'].includes(v.kind))return '';
 const action=v.kind==='diff'?(v.staged?'git diff --staged · HEAD → índice':'git diff · índice → pasta'):'Arquivo de trabalho';
 const evidence=v.kind==='diff'?diffList(E.repoDiff(f.state,!!v.staged).map(d=>({...d,lines:d.lines.filter(x=>x.kind!=='same')}))):'';
 return '<section class="operation-evidence" aria-label="Evidência visual da última ação"><h4>'+icon('eye')+' '+esc(action)+'</h4>'+evidence+'<button type="button" class="secondary" data-action="event-detail">'+icon('file')+' Explorar código e diferenças</button></section>';
}
function historyStudy(step,f){
 const s=f.state;
 return '<section class="history-study" id="board" aria-label="Histórico e questão da etapa"><section class="history-focus local" aria-labelledby="boardTitle"><div class="history-nav"><div class="history-focus-head">'+icon('monitor')+'<div><h3 id="boardTitle" tabindex="-1">Computador · Ana</h3><small>Histórico Git local</small></div><div class="history-ref" data-head-ref="'+esc(s.local.head)+'">'+icon('branch')+' HEAD → '+esc(s.local.head)+' → '+esc(E.tip(s))+'</div></div>'+graphVisual(s,'local',f.previous)+'<div class="quick-slot" data-quick-source="local">'+quickCommit(s,'local',true)+'</div></div><div class="history-code-row"><span>Consultar um commit não muda HEAD.</span><button type="button" class="secondary quick-open" data-action="open-inspection">'+icon('file')+' Código e comparação</button></div></section><aside class="history-question" aria-label="Questão da etapa">'+prediction(step,f)+'</aside></section>';
}
function labelSource(source){return source==='remote'?'GitHub fictício':'computador de Ana'}
function diffMarkup(lines){
 if(!lines||!lines.some(x=>x.kind!=='same'))return '<p class="no-diff">Sem diferenças entre esses conteúdos.</p>';
 const add=lines.filter(x=>x.kind==='add').length,del=lines.filter(x=>x.kind==='del').length;
 return '<div class="diff-lines" aria-label="Diferenças: '+add+' linha(s) adicionada(s), '+del+' removida(s)">'+lines.map(row=>'<div class="diff-row '+row.kind+'"><span aria-hidden="true" class="sign">'+(row.kind==='add'?'+':row.kind==='del'?'−':' ')+'</span><span class="sr-only">'+(row.kind==='add'?'Adicionada: ':row.kind==='del'?'Removida: ':'Sem mudança: ')+'</span><code>'+esc(row.text||' ')+'</code></div>').join('')+'</div>';
}
function codeBox(label,text){return '<div class="code-box"><div class="code-head">'+esc(label)+'</div><pre class="source-code">'+esc(text===null||text===undefined?'(arquivo ausente)':text)+'</pre></div>'}
function diffBox(label,lines){return '<div class="code-box"><div class="code-head">'+esc(label)+'</div>'+diffMarkup(lines)+'</div>'}
function diffList(files){return files.length?'<div class="diff-files">'+files.map(d=>d.unmerged&&d.staged?'<div class="code-box"><div class="code-head">'+esc(d.file)+'</div><p class="no-diff">Conflito: ainda não há entrada normal preparada no índice.</p></div>':diffBox(d.file+(d.unmerged?' · conflito: comparação com a versão de Ana':' · − removida / + adicionada'),d.lines)).join('')+'</div>':'<p class="no-diff">Nenhuma alteração nesta comparação.</p>'}
function verifyInspector(s){
 let i=view.inspector;
 if(!i)return null;
 if(i.kind==='commit'&&!known(s,i.source).includes(i.id)){
   const source=s.local?'local':'remote',id=tipScope(s,source);
   i={kind:'commit',source,id,file:E.FS,compare:s.commits[id].parents[0]||''};view.inspector=i;
 }
 if((i.kind==='work'||i.kind==='index'||i.kind==='diff'||i.kind==='draft')&&!s.local){i={kind:'commit',source:'remote',id:s.remote.branches.main,file:E.FS,compare:''};view.inspector=i}
 return i;
}
function renderInspector(step,f){
 if(!view.inspectOpen)return '';
 const s=f.state,i=verifyInspector(s);if(!i)return '';
 let title='Inspeção',body='';
 if(i.kind==='commit'){
  const c=s.commits[i.id],file=Object.keys(c.tree).includes(i.file)?i.file:Object.keys(c.tree)[0],ks=s.order.filter(id=>known(s,i.source).includes(id)),cmp=ks.includes(i.compare)&&i.compare!==c.id?i.compare:'';
  i.file=file;i.compare=cmp;
  title='Commit '+c.id+' · '+labelSource(i.source);
  body='<div class="inspect-meta"><div><span>ID e hash ilustrativo</span><b>'+esc(c.id+' · '+c.hash)+'</b></div><div><span>Autor fictício</span><b>'+esc(c.author)+'</b></div><div><span>Pai(s)</span><b>'+esc(c.parents.join(', ')||'Nenhum · inicial')+'</b></div></div><p><b>'+esc(c.message)+'</b> · Leitura de um snapshot, sem mudar HEAD.</p><div class="inspect-select"><div><label for="inspectFile">Arquivo da versão</label><select id="inspectFile">'+Object.keys(c.tree).map(x=>'<option value="'+esc(x)+'" '+(x===file?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div><div><label for="inspectCompare">Comparar a partir de</label><select id="inspectCompare"><option value="" '+(!cmp?'selected':'')+'>Sem comparação</option>'+ks.filter(id=>id!==c.id).map(id=>'<option value="'+id+'" '+(cmp===id?'selected':'')+'>'+esc(id+' · '+s.commits[id].message)+'</option>').join('')+'</select></div></div><div class="code-grid">'+codeBox(c.id+' · '+file,E.value(c.tree,file))+(cmp?diffBox(cmp+' → '+c.id+' · '+file,E.diffLines(E.value(s.commits[cmp].tree,file),E.value(c.tree,file))):'<div class="code-box"><div class="code-head">Como comparar?</div><p class="no-diff">Selecione outro commit para ver o que foi adicionado ou removido.</p></div>')+'</div>';
 }else if(i.kind==='work'||i.kind==='index'){
  const l=s.local,isW=i.kind==='work',file=i.file,conf=l.merge?.conflicts?.[file],tree=isW?l.working:l.index,ref=isW?l.index:E.headTree(s),
  compareLabel=isW?'Índice → área de trabalho':'HEAD → índice';
  title=(isW?'Área de trabalho':'Staging area')+' · '+file;
  body=conf&&!conf.staged?(isW?'<p>O índice ainda possui entradas de conflito, sem uma versão normal preparada. Veja o arquivo de trabalho e uma comparação didática com a versão de Ana (não é um diff normal do índice).</p><div class="code-grid">'+codeBox(title,E.value(tree,file))+diffBox('Versão de Ana → edição em conflito',E.diffLines(conf.ours,E.value(tree,file)))+'</div>':'<p>O índice está com entradas especiais de conflito para este arquivo: base, nossa versão e versão recebida. Ainda não há um snapshot normal preparado.</p><div class="code-grid">'+codeBox('Base comum',conf.base)+codeBox('Nossa versão',conf.ours)+codeBox('Versão recebida',conf.theirs)+'</div>'):
   '<p>'+ (isW?'Esta é a versão que está na pasta do projeto.':'Esta é a versão que fará parte do próximo snapshot, se estiver preparada.')+'</p><div class="code-grid">'+codeBox(title,E.value(tree,file))+diffBox(compareLabel,E.diffLines(E.value(ref,file),E.value(tree,file)))+'</div>';
 }else if(i.kind==='diff'){
  title=i.staged?'git diff --staged · HEAD e índice':'git diff · índice e área de trabalho';
  body='<p>'+ (i.staged?'Alterações preparadas para o próximo commit.':'Alterações rastreadas que ainda não foram preparadas.')+'</p>'+diffList(E.repoDiff(s,!!i.staged));
 }else if(i.kind==='prdiff'){
  const p=E.prState(s);if(!p)return '';
  let h=p.headTip,b=p.baseTip;
  if(p.merged){const parents=s.commits[p.mergeId].parents;b=parents[0];h=parents[1]}
  const base=E.commonAncestor(s,b,h);
  title='Diff da PR fictícia';body='<p>Comparação da base comum '+esc(base)+' até a ponta '+esc(h)+' da feature. O diff não significa merge automático.</p>'+diffList(E.diffTrees(s.commits[base].tree,s.commits[h].tree));
 }else if(i.kind==='draft'){
  const d=s.drafts.at(-1);if(!d)return '';
  title='Rascunho do exercício anterior';body='<p>Esta cópia fictícia conserva as edições que ficaram fora do commit '+esc(d.base)+'. O checkpoint limpo não descartou as alterações do exemplo.</p>'+diffList(E.diffTrees(s.commits[d.base].tree,d.working));
 }
 return '<section class="inspector" id="inspector" aria-labelledby="inspectorTitle"><div class="inspector-head"><h3 id="inspectorTitle" tabindex="-1">'+icon('eye')+esc(title)+'</h3></div><div class="inspector-body">'+body+'</div></section>';
}
let lastInspectTrigger=null,inspectionPageY=0,lastInspectSource=null;
function inspectorScope(s){
 const i=view.inspector;
 return i?.kind==='commit'?i.source:i?.kind==='prdiff'||!s.local?'remote':'local';
}
function updateQuickSlots(){
 const step=currStep(),s=activeFrame(step).state;if(!s)return;
 document.querySelectorAll('#board [data-quick-source]').forEach(el=>{const html=quickCommit(s,el.dataset.quickSource,step.layout==='history');if(el.innerHTML!==html)el.innerHTML=html});
 document.querySelectorAll('[data-commit]').forEach(b=>b.setAttribute('aria-pressed',String(!!(view.inspectOpen&&view.inspector?.kind==='commit'&&view.inspector.source===b.dataset.source&&view.inspector.id===b.dataset.commit))));
}
function renderInspectionDialog({keepGraph=false}={}){
 const step=currStep(),f=activeFrame(step),s=f.state;if(!s)return;
 const source=inspectorScope(s);
 const history=$('inspectHistory'),detail=$('inspectDetail'),oldScroll=detail.scrollTop,oldX=history.querySelector('.graph-scroll')?.scrollLeft||0;
 const ctx=source==='local'?icon('monitor')+' Computador · Ana':icon('cloud')+' GitHub · nuvem fictícia';
 if(!keepGraph||history.dataset.source!==source){
   history.dataset.source=source;
   history.className='inspect-history '+source;
   const names=step.layout==='history'?s.local.branches:source==='local'?s.local.branches:s.remote.branches;
   const ref=Object.entries(names).map(([n,id])=>esc(n)+' → <b>'+esc(id)+'</b>').join(' · ');
   history.innerHTML='<h3>'+ctx+'</h3>'+graphVisual(s,source,null)+'<p class="inspect-ref">'+ref+'</p>'+(step.layout==='history'?'':'<p class="inspect-ref other-ref">'+icon(source==='local'?'cloud':'monitor')+' '+(source==='local'?'Nuvem · main → '+esc(s.remote.branches.main):s.local?'Local · HEAD → '+esc(E.tip(s)):'Computador sem cópia local')+'</p>')+'<p class="inspect-note">Clique nos commits para comparar. Consultar não altera HEAD.</p>';
   history.querySelector('.graph-scroll').scrollLeft=oldX;
 }
 detail.innerHTML=renderInspector(step,f);
 detail.scrollTop=oldScroll;
 updateQuickSlots();
}
function openInspection(trigger){
 const d=$('inspectionDialog');
 if(!view.inspector)return;
 view.inspectOpen=true;
 if(!d.open){lastInspectTrigger=trigger||document.activeElement;lastInspectSource=inspectorScope(activeFrame().state);inspectionPageY=window.scrollY;renderInspectionDialog();d.showModal();panNodeIntoView($('inspectHistory').querySelector('[data-commit][aria-pressed="true"]'));$('closeInspection').focus({preventScroll:true});}
 else renderInspectionDialog({keepGraph:true});
}
function observation(step,f){
 if(!f.event)return '<div class="obs neutral" id="observation" tabindex="-1">'+icon('eye')+'<div><strong>Observe o estado inicial</strong><p>'+(step.type==='question'?'Analise os ambientes antes de confirmar a previsão. Nenhuma operação deste desafio foi executada ainda.':'Execute a ação indicada e acompanhe quais arquivos, commits ou referências mudam.')+'</p></div></div>';
 const ev=f.event,warn=!!f.state?.local?.merge,desc=ev.notice;
 return '<div class="obs '+(warn?'warn':ev.error?'err':'')+'" id="observation" tabindex="-1">'+icon(warn?'alert':ev.error?'x':'check')+'<div><strong>'+(step.type==='question'?'Resultado observado · simulação de referência':warn?'Estado de integração':'O que mudou')+'</strong><p>'+esc(desc)+'</p>'+(step.type==='question'?'<button type="button" class="quiet" data-action="go-feedback" style="padding:5px 0">Ler a explicação da previsão</button>':'')+'</div></div>'
}
function actionControl(step,f){
 const n=f.n,complete=n===step.actions.length,a=step.actions[n];
 if(complete)return '<div class="step-action is-complete"><div><p class="action-label">'+icon('check')+' Experimento concluído</p><p class="operation-description">'+n+'/'+step.actions.length+' ações concluídas. Observe o estado final antes de avançar.</p></div><button type="button" class="secondary" data-action="next">Avançar etapa '+icon('chevron')+'</button></div>';
 return '<section class="step-action" aria-label="Próxima ação"><div><p class="action-label">'+icon(a.kind==='command'?'terminal':'eye')+' '+(a.kind==='command'?'COMANDO FICTÍCIO':'AÇÃO FICTÍCIA')+' · '+(n+1)+' de '+step.actions.length+'</p><p class="operation-name">'+(a.command?'<code>'+esc(a.label)+'</code>':esc(a.label))+'</p><p class="operation-description">'+esc(a.detail)+'</p></div><button type="button" id="executeStep" class="primary" data-action="run">'+icon(a.kind==='command'?'terminal':'check')+' '+(a.kind==='command'?'Executar comando':'Simular ação')+'</button></section>';
}
function terminal(step,f){
 if(step.type==='diagnostic')return '';
 const e=view.console||f.event,has=f.state?.local,canType=!!has||step.type==='actions'&&step.actions[f.n]?.command,
 label=e?(e.command?('$ '+e.command):e.action?.command?('$ '+e.action.command):('AÇÃO FICTÍCIA · '+(e.action?.label||'Consulta'))):'';
 const next=step.type==='actions'?step.actions[f.n]:null,placeholder=next?.command||'git status';
 return '<section class="terminal" aria-labelledby="terminalTitle"><div class="term-head"><span id="terminalTitle" tabindex="-1">'+icon('terminal')+' Terminal virtual</span><small>Saídas didáticas resumidas · não executa comandos reais</small></div><div class="term-body">'+(e?'<code class="term-command">'+esc(label)+'</code><pre class="term-output" tabindex="0" aria-label="Saída simulada">'+esc(e.output||'(sem saída)')+'</pre>':'<p class="muted-term">Nenhuma operação executada neste passo. Use a ação indicada ou consulte o estado.</p>')+'</div>'+
 (has?'<div class="term-tools" aria-label="Consultas livres, sem modificar o repositório">'+['git status','git log --oneline','git diff','git diff --staged'].map(cmd=>'<button type="button" data-query="'+esc(cmd)+'">'+esc(cmd)+'</button>').join('')+'</div>':'')+
 (canType?'<details id="terminalDetails" '+(view.terminalOpen?'open':'')+'><summary>Digitar comando (opcional)</summary><form id="terminalForm"><label for="terminalInput">Use o comando proposto ou uma consulta permitida.</label><input id="terminalInput" type="text" placeholder="'+esc(placeholder)+'" maxlength="180" autocomplete="off" spellcheck="false" autocapitalize="off"><button type="submit" class="cmd-submit">Executar no simulador</button><p class="terminal-hint">O terminal aceita apenas os comandos didáticos previstos. Não há shell, rede ou acesso aos arquivos reais.</p></form></details>':'')+'</section>';
}
function pointersMini(local,remote,tracking){
 const fmt=x=>Object.entries(x||{}).map(([r,id])=>esc(r)+' → <b>'+esc(id)+'</b>').join(' · ')||'Sem referência';
 return '<div class="mini-state"><div><span>'+icon('monitor')+' Local</span><p>'+fmt(local)+'</p>'+(tracking&&Object.keys(tracking).length?'<small>Última info: '+fmt(tracking)+'</small>':'')+'</div><div><span>'+icon('cloud')+' Nuvem</span><p>'+fmt(remote)+'</p></div></div>';
}
function stateMini(s){return pointersMini(s.local?.branches,s.remote.branches,s.local?.tracking)}
function predictionPreview(step,choice,ref=false){
 const q=step.question,s=step.frames[0],after=step.frames[1],id=choice.id;
 if(q.id==='Q1'){const c=s.commits[choice.snapshot];return '<div class="mini-preview">'+icon('commit')+' <b>'+esc(c.id)+'</b><code>'+esc(snippet(c.tree[E.FS],E.FS))+'</code><p class="preview-label">'+(c.tree[E.FS].includes('id="mapa"')?'Mapa presente':'Mapa ausente')+'</p></div>';}
 if(q.id==='Q2')return ref?stateMini(after):pointersMini({main:id==='c'?'C1':'D2'},{main:'D2'});
 if(q.id==='Q3'){const l=s.local;const t=id==='a'?l.index[E.FS]:l.working[E.FS];return '<div class="mini-preview">'+icon(id==='a'?'box':'folder')+' <b>'+(id==='a'?'Índice':id==='b'?'Pasta':'Arquivos')+'</b><code>'+esc(snippet(t,E.FS))+'</code>'+(id==='c'?'<p class="preview-label">README.md também incluído (previsão)</p>':'')+'</div>'}
 if(q.id==='Q4')return ref?stateMini(after):pointersMini({main:id==='a'?'C1':'C2'},{main:id==='b'?'C1':'C2'});
 if(q.id==='Q5')return ref?stateMini(after):pointersMini({main:id==='a'?'C3':'C2'},{main:'C3'},{'origin/main':id==='b'?'C2':'C3'});
 if(q.id==='Q7')return ref?stateMini(after):pointersMini({main:id==='b'?'C3':'C4','feature/mapa':id==='c'?'C3':'C4'},{main:'C3'});
 if(q.id==='Q8')return '<div class="mini-preview">'+icon('file')+' <b>index.html</b><code>'+esc('<h1>'+choice.proposal+'</h1>')+'</code><p class="preview-label">Identidade quilombola: '+(choice.proposal.includes('Quilombolas')?'sim':'não')+' · Município: '+(choice.proposal.includes('Itapecuru-Mirim')?'sim':'não')+'</p></div>';
 if(choice.op){
  const result=ref?step.events[0]:E.apply(s,choice.op);
  return stateMini(result.state)+(result.error?'<p class="preview-label">'+icon('alert')+' Operação recusada no cenário.</p>':'');
 }
 return '';
}
function feedback(step,f){
 const a=f.answer,q=step.question,choice=opt(q,a.last),right=opt(q,q.correct),ok=choice.id===right.id;
 return '<section class="feedback '+(ok?'':'wrong')+'" id="feedback" aria-labelledby="feedbackTitle"><h3 id="feedbackTitle" tabindex="-1">'+icon(ok?'check':'x')+(ok?'Sua previsão coincide com o resultado':'Vamos comparar sua previsão com o resultado')+'</h3>'+
 '<div class="response-compare"><div class="compare-box '+(ok?'':'wrong')+'"><b>'+icon(ok?'check':'alert')+' SUA PREVISÃO</b><p>'+esc(choice.label)+'</p>'+predictionPreview(step,choice,false)+'</div><div class="compare-box"><b>'+icon('eye')+' RESULTADO DE REFERÊNCIA</b><p>'+esc(right.label)+'</p>'+predictionPreview(step,right,true)+'</div></div><p><strong>Por que?</strong> '+esc(choice.feedback)+'</p><p>'+esc(q.explain)+'</p><p class="small">'+(mode==='teacher'?'Demonstração sem registro de nota.':a.first===q.correct?'Primeira resposta correta: 1 ponto formativo.':a.revisedCorrect?'Primeira resposta: 0 ponto. Você corrigiu a previsão em revisão; o resultado inicial foi mantido.':'Primeira resposta: 0 ponto. Você pode revisar a previsão sem alterar esse registro.')+'</p><div class="button-row"><button type="button" class="secondary" id="reviewPrediction" data-action="replay">'+icon('rotate')+' Revisar previsão</button><button type="button" class="primary" data-action="next">Continuar '+icon('chevron')+'</button></div></section>';
}
function prediction(step,f){
 const q=step.question,diag=step.type==='diagnostic',already=diag?!!current().diagnostic:!!current().answers[q.id];
 if(diag&&already&&!view.replay){
  const chosen=opt(q,current().diagnostic);
  return '<section class="feedback" id="feedback"><h3 id="feedbackTitle" tabindex="-1">'+icon('bulb')+' O que vamos investigar</h3><p><b>Sua ideia:</b> '+esc(chosen.label)+'</p><p>'+esc(chosen.feedback)+'</p><p>O Git permite manter um histórico registrado, comparar estados e integrar contribuições. Git não é sinônimo de salvar o arquivo ou de backup automático.</p><p class="small">Diagnóstico sem nota.</p><div class="button-row"><button type="button" class="secondary" data-action="replay">'+icon('rotate')+' Repensar</button><button type="button" class="primary" data-action="next">Ir à missão 1 '+icon('chevron')+'</button></div></section>';
 }
 if(!diag&&f.answered)return feedback(step,f);
 const choices=q.options.map((c,i)=>'<label class="radio-option"><input type="radio" name="prediction" value="'+esc(c.id)+'" '+(view.selection===c.id?'checked':'')+'><span><span class="choice-letter" aria-hidden="true">'+String.fromCharCode(65+i)+'</span>'+esc(c.label)+'</span></label>').join('');
 return '<section class="prediction" id="prediction"><p class="eyebrow">'+icon('brain')+' '+(diag?'Diagnóstico · sem nota':q.id+' · PREVER')+(already?' · repetição formativa':'')+'</p><fieldset class="choice-list"><legend id="questionPrompt" tabindex="-1">'+esc(q.prompt)+'</legend>'+choices+'</fieldset><div class="button-row"><button type="button" id="confirmPrediction" class="primary" data-action="confirm" '+(!view.selection?'disabled':'')+'>'+icon('check')+' '+(diag?'Registrar minha ideia':'Confirmar e observar')+'</button></div><p class="small muted">'+(diag?'Não vale ponto. Explique oralmente sua escolha.':already?'A revisão não altera a primeira resposta que já foi registrada.':'Primeiro registre sua previsão. A simulação mostrará o resultado em seguida.')+'</p></section>';
}
function renderNote(m){
 const n=m.note;
 const refs=n.refs.map(id=>C.refs.find(x=>x.id===id)).map(r=>'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.short)+'</a>').join('; ');
 return '<details class="ped-note" id="pedNote" '+(openNotes.has(m.id)?'open':'')+'><summary>'+icon('book')+' Nota pedagógica '+esc(n.id)+' · orientações para docentes</summary><div class="ped-content"><dl><dt>Objetivo</dt><dd>'+esc(m.goal)+'</dd><dt>Estratégia</dt><dd>'+esc(n.strategy)+'</dd><dt>Justificativa</dt><dd>'+esc(n.why)+'</dd><dt>Ação do estudante</dt><dd>'+esc(n.action)+'</dd><dt>Evidência</dt><dd>'+esc(n.evidence)+'</dd><dt>Intervenção docente</dt><dd>'+esc(n.intervention)+'</dd><dt>Acessibilidade</dt><dd>'+esc(n.access)+'</dd><dt>Referências</dt><dd>'+refs+'</dd></dl><p><a href="pedagogia.html#'+esc(n.id)+'" target="_blank" rel="noopener">Consultar a matriz de fundamentação e critérios pedagógicos</a>. As referências fundamentam o desenho; a eficácia deste laboratório ainda precisa ser avaliada em aula.</p></div></details>';
}
function bottom(step,f){
 const p=current(),done=!!p.done[step.id],unlocked=done||mode==='teacher',isLast=p.cursor===C.steps.length-1;
 return '<nav class="step-bottom" aria-label="Navegação da etapa"><div class="button-row"><button type="button" id="prevStep" class="secondary" data-action="prev" '+(p.cursor===0?'disabled':'')+'>'+icon('arrow-left')+' Etapa anterior</button><button type="button" class="quiet" id="replayStep" data-action="replay" '+(step.type==='actions'&&f.n===0||step.type!=='actions'&&!done?'disabled':'')+'>'+icon('rotate')+' '+(step.type==='actions'?'Repetir simulação':'Rever previsão')+'</button></div><p class="next-hint">'+(!done?(mode==='teacher'?'O modo professor permite avançar sem registrar.':'Conclua esta etapa para avançar.'):'Etapa registrada. Repetir não altera o resultado inicial.')+'</p>'+(!done&&step.type==='actions'&&mode==='student'?'<button type="button" class="secondary" data-action="run">Executar próxima ação</button>':'')+'<button type="button" id="nextStep" class="primary" data-action="next" '+(!unlocked?'disabled':'')+'>'+(!done&&mode==='teacher'?'Avançar sem registrar':isLast?'Ver resultado':'Próxima etapa')+' '+icon('chevron')+'</button></nav>';
}
function renderStep(step){
 const p=current(),m=C.missions[step.mission],f=activeFrame(step),steps=C.steps.filter(x=>x.mission===m.id),j=steps.indexOf(step),diag=step.type==='diagnostic';
 const top='<header class="step-heading"><div><div class="mission-context"><span class="pill green">'+icon(m.icon)+' '+(m.id===0?'Abertura':m.id===7?'Síntese':'Missão '+m.id+' · '+m.short)+'</span><span class="pill neutral">'+m.start+'–'+m.end+' min do roteiro</span></div><h1 id="stepTitle" tabindex="-1">'+esc(step.title)+'</h1></div><div class="step-tracker" aria-label="Etapa '+(j+1)+' de '+steps.length+' nesta missão">'+(steps.length>1?steps.map((x,k)=>'<span class="step-dot '+(p.done[x.id]?'done ':'')+(k===j?'current':'')+'" aria-hidden="true"></span>').join(''):'')+'<span>Etapa '+(j+1)+'/'+steps.length+'</span></div></header><p class="step-intro">'+esc(step.lead)+'</p>';
 const diagBoard='<div class="diagnostic-files"><h3>'+icon('folder')+' Pasta da equipe · exemplos fictícios</h3>'+['projeto-final.zip','projeto-final-corrigido.zip','projeto-final-agora-vai.zip','projeto-final-DEFINITIVO.zip'].map(file=>'<div class="fake-file">'+icon('archive')+'<code>'+esc(file)+'</code></div>').join('')+'</div>';
 const questionIntro=!diag&&step.type==='question'&&!f.answered?'<div class="micro-note '+(step.layout==='history'?'history-prompt':'')+'"><b>Previsão:</b> '+esc(step.question.prompt)+' <a href="#prediction">Responder após observar o diagrama</a>.</div>':'';
 const scope=!diag?'<div class="scenario-tag"><strong>'+icon('folder')+esc(f.state.project)+'</strong><span>'+esc(f.state.scope)+'</span></div>':'';
 $('stepContainer').hidden=false;$('resultContainer').hidden=true;
 $('stepContainer').innerHTML='<article class="sheet step-sheet">'+top+scope+questionIntro+(step.hint?'<p class="micro-note">'+icon('info')+' '+esc(step.hint)+'</p>':'')+
 (diag?diagBoard+prediction(step,f):step.layout==='history'?observation(step,f)+historyStudy(step,f)+'<details class="secondary-tools"><summary>'+icon('terminal')+' Consultas opcionais no terminal</summary>'+terminal(step,f)+'</details>':(step.type==='actions'?actionControl(step,f):'')+observation(step,f)+board(step,f)+(step.type==='question'?prediction(step,f):'')+terminal(step,f))+bottom(step,f)+renderNote(m)+'</article>';
 const nt=$('pedNote');if(nt)nt.addEventListener('toggle',()=>{if(nt.open)openNotes.add(m.id);else openNotes.delete(m.id)});
 const td=$('terminalDetails');if(td)td.addEventListener('toggle',()=>{view.terminalOpen=td.open});
 const ad=$('areasDetails');if(ad)ad.addEventListener('toggle',()=>{view.areasOpen=ad.open});
}
function renderResult(){
 const p=current(),st=P.stats(p),teacherMode=mode==='teacher';
 const done=st.finished;
 $('stepContainer').hidden=true;$('resultContainer').hidden=false;
 $('resultContainer').innerHTML='<section class="sheet"><p class="eyebrow">'+(teacherMode?'ENCERRAMENTO · MODO PROFESSOR':'RESULTADO FORMATIVO · AULA 11')+'</p><div class="result-banner">'+icon(teacherMode?'projector':'check')+'<div><h1 id="resultTitle" tabindex="-1">'+(teacherMode?'Síntese para a turma':done?'Percurso concluído!':'Percurso em andamento')+'</h1><p class="muted">'+(teacherMode?'Retome os conceitos e peça uma explicação em voz alta. A demonstração não representa desempenho individual.':'O resultado registra a primeira previsão, e as revisões são evidências separadas.')+'</p></div></div>'+
 (teacherMode?'':'<div class="result-kpis"><div class="result-kpi"><strong>'+st.correct+'/10</strong><span>Acertos na primeira resposta · desempenho formativo</span></div><div class="result-kpi"><strong>'+st.answered+'/10</strong><span>Questões respondidas</span></div><div class="result-kpi"><strong>'+st.revised+'</strong><span>Previsões corrigidas após feedback</span></div></div><h2>Objetivos de aprendizagem</h2><p class="small muted">As contagens indicam itens relacionados, não parcelas adicionais de nota. Uma questão pode avaliar mais de um objetivo.</p><div class="result-oa">'+st.objectives.map(o=>'<div class="oa-row"><div><b>'+esc(o.id+' · '+o.title)+'</b><small>'+esc(o.description)+'</small></div><progress aria-label="'+esc(o.id+' acertos na primeira resposta')+'" max="'+o.total+'" value="'+o.correct+'"></progress><span class="oa-score">'+o.correct+'/'+o.total+'</span></div>').join('')+'</div>')+
 '<h2>O que cada comando faz?</h2><div class="summary-grid">'+C.summaryCommands.map(([cmd,d])=>'<div class="summary-command"><code>'+esc(cmd)+'</code><p>'+esc(d)+'</p></div>').join('')+'</div><div class="micro-note"><b>Explique com suas palavras:</b> trabalhar em uma branch é a mesma coisa que copiar uma pasta? Onde está o commit depois de git commit? O que falta para o colega receber essa versão?</div>'+
 (teacherMode?'':'<h2>Revisão das previsões</h2><div class="result-questions">'+st.details.map(d=>{
   const q=d.question,first=opt(q,d.first),last=opt(q,d.last);
   return '<article class="result-question"><div class="q-head"><b>'+esc(q.id+' · '+q.prompt)+'</b><span class="pill '+(d.correct?'green':d.first?'amber':'neutral')+'">'+(d.correct?'Correta na primeira':d.revised?'Corrigida em revisão':d.first?'Revisar':'Pendente')+'</span></div><p>Primeira resposta: '+esc(first?.label||'Não respondida')+'</p>'+(d.attempts>1?'<p>Última previsão: '+esc(last?.label||'')+'</p>':'')+'<button type="button" class="quiet" data-review-q="'+q.id+'">'+icon('eye')+' Revisar desafio</button></article>'
 }).join('')+'</div>')+
 '<div class="button-row">'+(!teacherMode&&done?'<button type="button" class="primary" id="pdfButton" data-action="open-pdf">'+icon('download')+' Gerar comprovante PDF</button>':'')+'<button type="button" class="secondary" data-action="prev">'+icon('arrow-left')+' Voltar à síntese</button><button type="button" class="secondary" data-action="home">'+icon('home')+' Início</button></div><p class="small muted" style="margin-top:12px">Este laboratório é formativo. Não há envio automático, prova de autoria ou execução de Git real. Continue com prática em um repositório controlado pelo professor, sem dados reais ou segredos.</p>'+renderNote(C.missions[7])+'</section>';
 const nt=$('pedNote');if(nt)nt.addEventListener('toggle',()=>{if(nt.open)openNotes.add(7);else openNotes.delete(7)});
}
function render(){
 updateSettings();$('home').hidden=started;$('workbench').hidden=!started;
 if(!started){renderHome();return;}
 renderMeta();const step=currStep();if(step)renderStep(step);else renderResult();
}
function doNext(){
 const step=currStep();if(!step)return;
 if(mode!=='teacher'&&!current().done[step.id]){announce('Conclua a etapa antes de avançar.');return;}
 enter(current().cursor+1);
}
function panNodeIntoView(node){
 if(!node)return;
 const sc=node.closest('.graph-scroll');if(!sc||sc.scrollWidth<=sc.clientWidth)return;
 const r=node.getBoundingClientRect(),b=sc.getBoundingClientRect();
 if(r.right>b.right-5)sc.scrollLeft+=r.right-b.right+7;
 else if(r.left<b.left+5)sc.scrollLeft-=b.left-r.left+7;
}
function revealHistoryMessage(id){
 const el=$(id),nav=document.querySelector('#board .history-nav');
 if(!el||!nav)return;
 const r=el.getBoundingClientRect(),h=window.innerHeight;
 const stacked=window.innerWidth<=840&&h>=500,top=stacked?nav.offsetHeight+12:12;
 // Confirm/redo are intentional transitions; show the message below the pinned graph.
 if(r.top<top||r.top+Math.min(r.height,90)>h)window.scrollBy({top:r.top-top,behavior:'instant'});
}
function renderInPlace(){
 const y=window.scrollY,xs=Object.fromEntries([...document.querySelectorAll('#board [data-graph-scroll]')].map(el=>[el.dataset.graphScroll,el.scrollLeft]));
 const extra=document.querySelector('.secondary-tools')?.open;
 render();
 document.querySelectorAll('#board [data-graph-scroll]').forEach(el=>{el.scrollLeft=xs[el.dataset.graphScroll]||0;panNodeIntoView([...el.querySelectorAll('.new-node')].at(-1))});
 if(extra&&document.querySelector('.secondary-tools'))document.querySelector('.secondary-tools').open=true;
 window.scrollTo({top:y,behavior:'instant'});
}
function doRun(fromInput=false){
 const step=currStep();if(!step||step.type!=='actions')return;
 const old=activeFrame(step),a=step.actions[old.n];if(!a)return;
 if(!P.runNext(current(),step))return;
 view.console=null;const f=activeFrame(step),ev=f.event;
 if(ev.view?.kind==='diff'){view.inspector={kind:'diff',staged:ev.view.staged,files:ev.view.files};view.inspectOpen=true;}
 else if(ev.view?.kind==='conflict'){view.inspector={kind:'work',file:ev.view.file};view.inspectOpen=true;}
 else if(ev.view?.kind==='commit'){view.inspector={kind:'commit',source:ev.view.source,id:ev.view.id,file:E.FS,compare:f.state.commits[ev.view.id].parents[0]||''}}
 else if(a.op.type==='switch'||a.op.type==='branch'||a.op.type==='edit'||a.op.type==='add'||a.op.type==='checkpoint'){if(view.inspectOpen&&view.inspector?.kind==='diff')view.inspectOpen=false;}
 save();renderInPlace();announce(ev.notice);
 if(fromInput)focusTo('terminalTitle',false);else focusTo($('executeStep')?'executeStep':'observation',false);
}
function confirm(){
 const step=currStep();if(!step||!view.selection)return;
 const selected=view.selection;if(!P.record(current(),step,selected))return;
 view.replay=false;view.console=null;
 const f=activeFrame(step);
 if(step.type==='question'){
  const ev=f.event;
  if(ev.view?.kind==='commit'){view.inspector={kind:'commit',source:ev.view.source,id:ev.view.id,file:E.FS,compare:step.question.id==='Q1'?'C3':f.state.commits[ev.view.id].parents[0]||''};view.inspectOpen=step.question.id==='Q1'||view.inspectOpen}
  else if(ev.view?.kind==='diff'){view.inspector={kind:'diff',staged:ev.view.staged};view.inspectOpen=true;}
  else if(ev.view?.kind==='work'){view.inspector={kind:'work',file:ev.view.file};view.inspectOpen=true;}
 }
 save();if(step.layout==='history')renderInPlace();else render();
 if(step.type==='diagnostic'){announce('Diagnóstico registrado sem nota.');focusTo('feedbackTitle')}
 else{announce((selected===step.question.correct?'Previsão correta. ':'Previsão diferente do resultado. ')+f.event.notice);if(step.layout==='history'){focusTo('feedbackTitle',false);revealHistoryMessage('feedbackTitle')}else focusTo('observation')}
}
function doReplay(){
 const step=currStep();if(!step)return;
 P.replay(current(),step);
 resetView(step);if(step.type!=='actions'){view.replay=true;view.selection='';if(step.initialInspector){view.inspector={...step.initialInspector};view.inspectOpen=true;}else view.inspectOpen=false}
 view.console=null;save();if(step.layout==='history')renderInPlace();else render();announce('Simulação reiniciada para revisão. A primeira resposta registrada permanece.');focusTo(step.type==='actions'?'stepTitle':'questionPrompt',step.layout!=='history');if(step.layout==='history')revealHistoryMessage('questionPrompt');
}
function inspectCommit(source,id,trigger){
 const step=currStep(),s=activeFrame(step).state;if(!s||!known(s,source).includes(id))return;
 const commit=s.commits[id],old=view.inspector?.file;
 view.inspector={kind:'commit',source,id,file:old&&Object.hasOwn(commit.tree,old)?old:Object.keys(commit.tree)[0],compare:commit.parents[0]||''};
 const before=trigger?.getBoundingClientRect().top;view.inspectOpen=true;updateQuickSlots();if($('inspectionDialog').open){renderInspectionDialog({keepGraph:true});$('inspectDetail').scrollTop=0;}else if(trigger?.isConnected&&before!==undefined){const delta=trigger.getBoundingClientRect().top-before;if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});}announce('Inspecionando '+id+'. Não foi alterada a branch.');
}
function inspectArea(kind,file,trigger){const s=activeFrame().state;if(!s?.local||!['work','index'].includes(kind)||!E.status(s).some(x=>x.file===file))return;view.inspector={kind,file};openInspection(trigger)}
function query(cmd,input=false,trigger=null){
 const step=currStep(),f=activeFrame(step);if(!step||!f.state)return;
 const normalized=E.normalizeCommand(cmd),next=step.type==='actions'?step.actions[f.n]:null;
 if(input&&next?.command&&E.normalizeCommand(next.command)===normalized){doRun(true);return;}
 const op=E.queryOperation(normalized);
 if(op&&f.state.local){
   const res=E.apply(f.state,op);view.console={...res,command:normalized};
   if(res.view?.kind==='diff'){view.inspector={kind:'diff',staged:res.view.staged};view.inspectOpen=true}
   if(input)view.terminalOpen=true;
   refreshTerminal(step,f,normalized,input);announce(res.notice);if(res.view?.kind==='diff')openInspection(input?$('terminalInput'):document.querySelector('[data-query="'+CSS.escape(normalized)+'"]'));
 }else{
   view.console={command:normalized,output:'Comando indisponível neste passo do simulador. Nenhum estado foi alterado. '+(next?.command?'Ação guiada: '+next.command:'Use as consultas oferecidas ou responda à previsão.'),notice:'Entrada não executada.',error:true};
   view.terminalOpen=true;refreshTerminal(step,f,normalized,input);announce('Comando não executado. O ambiente é fictício e aceita apenas as ações previstas.');
 }
}
function refreshTerminal(step,f,command,input){
 const old=document.querySelector('.terminal');if(!old)return;
 const y=window.scrollY;old.outerHTML=terminal(step,f);
 const td=$('terminalDetails');if(td)td.addEventListener('toggle',()=>{view.terminalOpen=td.open});
 const el=input?$('terminalInput'):[...document.querySelectorAll('[data-query]')].find(x=>x.dataset.query===command);
 el?.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});
}
function showDialog(id){const d=$(id);if(d&&!d.open)d.showModal()}
function closeDialog(id){const d=$(id);if(d?.open)d.close()}
function memberCard(i){
 const div=document.createElement('div');div.className='member-row';div.innerHTML='<div class="member-top"><b>Integrante '+i+'</b><button type="button" class="quiet" data-remove-member>Remover</button></div><div class="member-fields"><div><label for="memberName'+i+'">Nome completo</label><input id="memberName'+i+'" class="member-name" maxlength="120" type="text" autocomplete="off" placeholder="Nome do integrante"></div><div><label for="memberMat'+i+'">Matrícula</label><input id="memberMat'+i+'" class="member-mat" maxlength="16" type="text" autocomplete="off" spellcheck="false" placeholder="00000000.ITA0000"></div></div>';
 return div;
}
let memberSerial=0;
function updateMembers(){
 const rows=[...$('memberRows').children];rows.forEach((el,i)=>{el.querySelector('.member-top b').textContent='Integrante '+(i+1);el.querySelector('[data-remove-member]').disabled=rows.length===1});
 $('addMember').disabled=rows.length>=30;
}
function addMember(){if($('memberRows').children.length>=30)return;const d=memberCard(++memberSerial);$('memberRows').append(d);updateMembers();return d;}
function clearPdfDialog(){
 $('memberRows').replaceChildren();memberSerial=0;$('pdfDialog').querySelector('input[value="anon"]').checked=true;$('membersPanel').hidden=true;$('pdfError').hidden=true;$('pdfError').textContent='';addMember();
}
function openPdf(){
 if(mode!=='student'||!P.stats(current()).finished)return;
 lastPdfTrigger=$('pdfButton');clearPdfDialog();showDialog('pdfDialog');
}
function showPdfError(msg){$('pdfError').hidden=false;$('pdfError').textContent=msg;}
async function buildPdf(){
 if(pdfBusy)return;
 try{
  const identified=$('pdfDialog').querySelector('input[name="idMode"]:checked').value==='identified';
  const members=identified?[...$('memberRows').children].map(row=>({name:row.querySelector('.member-name').value.trim().replace(/\s+/g,' '),matricula:row.querySelector('.member-mat').value.trim().toUpperCase()})):[];
  if(identified){
   const reg=/^[0-9]{8}\.ITA[0-9]{4}$/;
   const seen=new Set();
   for(let i=0;i<members.length;i++){
    const m=members[i];if(!m.name||m.name.length<3||m.name.length>120||!/[\p{L}]/u.test(m.name)||!/^[-\p{L}\p{M} .’']+$/u.test(m.name)){throw Error('Integrante '+(i+1)+': informe o nome completo.')}
    if(!reg.test(m.matricula))throw Error('Integrante '+(i+1)+': matrícula no formato 00000000.ITA0000.');
    if(seen.has(m.matricula))throw Error('Matrícula repetida na equipe: revise o integrante '+(i+1)+'.');seen.add(m.matricula);
   }
  }
  if(!window.GitLabPdf)throw Error('Gerador PDF indisponível. Recarregue a aula e tente novamente.');
  pdfBusy=true;$('buildPdf').disabled=true;$('buildPdf').textContent='Gerando…';$('pdfError').hidden=true;
  const bytes=await window.GitLabPdf.generate({version:C.VERSION,stats:P.stats(current()),members,generatedAt:new Date()},window.PDFLib);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),a=document.createElement('a');
  a.href=url;a.download='PPI-I-Aula-11-Git-comprovante.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  closeDialog('pdfDialog');announce('Comprovante PDF gerado para download.');
 }catch(e){showPdfError(e.message||'Não foi possível gerar o PDF.');}
 finally{pdfBusy=false;$('buildPdf').disabled=false;$('buildPdf').innerHTML=icon('download')+' Baixar comprovante'}
}
$('start').addEventListener('click',()=>{mode='student';started=true;if(P.stats(current()).finished)current().cursor=C.steps.length;else current().cursor=P.firstIncomplete(current());resetView();save();render();focusTo(currStep()?'stepTitle':'resultTitle')});
$('startTeacher').addEventListener('click',()=>switchMode('teacher'));
$('modeToggle').addEventListener('click',()=>switchMode(mode==='teacher'?'student':'teacher'));
$('motionToggle').addEventListener('click',()=>{reduced=!reduced;try{localStorage.setItem(P.KEY+'-motion',String(reduced))}catch(e){}updateSettings();announce(reduced?'Animações reduzidas.':'Animações permitidas conforme a configuração do sistema.')});
$('backHome').addEventListener('click',home);
$('glossaryBtn').addEventListener('click',()=>showDialog('glossaryDialog'));
$('resetBtn').addEventListener('click',()=>showDialog('resetDialog'));
$('confirmReset').addEventListener('click',()=>{closeDialog('resetDialog');savedModes[mode]=P.newProgress();openNotes.clear();resetView();save();render();focusTo('stepTitle');announce('Percurso deste modo reiniciado.')});
let clockStart=null,clockRemaining=50*60;
function renderClock(){
 const remaining=clockStart===null?clockRemaining:Math.max(0,clockRemaining-Math.floor((Date.now()-clockStart)/1000));
 if(remaining===0)clockStart=null,clockRemaining=0;
 const mm=String(Math.floor(remaining/60)).padStart(2,'0'),ss=String(remaining%60).padStart(2,'0');
 $('teacherClock').textContent=mm+':'+ss;$('timerToggle').textContent=remaining===0?'Tempo de referência concluído':clockStart!==null?'Pausar tempo':'Iniciar tempo';$('timerToggle').disabled=remaining===0;
}
$('timerToggle').addEventListener('click',()=>{if(clockStart===null){if(clockRemaining>0)clockStart=Date.now()}else{clockRemaining=Math.max(0,clockRemaining-Math.floor((Date.now()-clockStart)/1000));clockStart=null}renderClock()});
$('timerReset').addEventListener('click',()=>{clockRemaining=50*60;clockStart=null;renderClock()});
setInterval(()=>{if(clockStart!==null)renderClock()},500);renderClock();
$('jumpSelect').addEventListener('change',e=>{if(mode==='teacher')enter(Number(e.target.value))});
$('glossaryList').innerHTML=C.glossary.map(x=>'<dt>'+esc(x.term)+'</dt><dd>'+esc(x.definition)+'</dd>').join('');
$('memberRows').addEventListener('click',e=>{const b=e.target.closest('[data-remove-member]');if(b&&!b.disabled){b.closest('.member-row').remove();updateMembers();$('addMember').focus()}});
$('addMember').addEventListener('click',()=>{const d=addMember();d?.querySelector('input').focus()});
$('pdfDialog').addEventListener('change',e=>{if(e.target.name==='idMode')$('membersPanel').hidden=e.target.value!=='identified'});
$('pdfDialog').addEventListener('close',()=>{clearPdfDialog();if(lastPdfTrigger?.isConnected)lastPdfTrigger.focus()});
$('buildPdf').addEventListener('click',buildPdf);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.close){closeDialog(b.dataset.close);return}
 if(b.dataset.navMission!==undefined){const m=Number(b.dataset.navMission),idx=C.steps.findIndex(s=>s.mission===m);if(idx>=0){if(mode==='teacher')enter(idx);else{
   const first=P.firstIncomplete(current()),next=C.steps.findIndex((s,i)=>s.mission===m&&!current().done[s.id]&&i<=first);
   enter(next>=0?next:idx);
  }}return;}
 if(b.dataset.commit){inspectCommit(b.dataset.source,b.dataset.commit,b);return;}
 if(b.dataset.area){inspectArea(b.dataset.area,b.dataset.file,b);return;}
 if(b.dataset.query){query(b.dataset.query,false,b);return;}
 if(b.dataset.reviewQ){const idx=qSteps.get(b.dataset.reviewQ);if(idx!==undefined)enter(idx);return;}
 const act=b.dataset.action;
 if(!act)return;
 if(act==='next')doNext();else if(act==='prev')enter(Math.max(0,current().cursor-1));else if(act==='run')doRun();
 else if(act==='confirm')confirm();else if(act==='replay')doReplay();else if(act==='home')home();
 else if(act==='inspect-default'){const s=activeFrame().state;if(!s)return;if(!view.inspector)view.inspector=initialInspector(currStep());openInspection(b);}
 else if(act==='open-inspection'){openInspection(b)}
 else if(act==='event-detail'){const v=activeFrame().event?.view;if(!v)return;view.inspector=v.kind==='diff'?{kind:'diff',staged:v.staged}:{kind:'work',file:v.file};openInspection(b)}
 else if(act==='prdiff'){view.inspector={kind:'prdiff'};openInspection(b)}
 else if(act==='draft'){view.inspector={kind:'draft'};openInspection(b)}
 else if(act==='go-feedback')focusTo('feedbackTitle');else if(act==='open-pdf')openPdf();
});
$('stepContainer').addEventListener('change',e=>{
 const t=e.target;
 if(t.name==='prediction'){view.selection=t.value;if($('confirmPrediction'))$('confirmPrediction').disabled=false;}
});
$('inspectionDialog').addEventListener('change',e=>{
 const t=e.target;if((t.id==='inspectFile'||t.id==='inspectCompare')&&view.inspector?.kind==='commit'){
  const id=t.id;view.inspector[id==='inspectFile'?'file':'compare']=t.value;renderInspectionDialog({keepGraph:true});focusTo(id,false);
 }
});
$('inspectionDialog').addEventListener('close',()=>{
 // Keep both scroll position and focus where the learner was. A quick-slot may
 // have been rebuilt while exploring a different commit, so use its replacement.
 let b=lastInspectTrigger;
 if(b&&!b.isConnected&&b.dataset.action==='open-inspection')b=document.querySelector('#board [data-quick-source="'+lastInspectSource+'"] [data-action="open-inspection"]');
 if(b?.isConnected)b.focus({preventScroll:true});
 else (document.querySelector('#board [data-action="inspect-default"]')||document.querySelector('#board [data-commit][aria-pressed="true"]'))?.focus({preventScroll:true});
 window.scrollTo({top:inspectionPageY,behavior:'instant'});
 lastInspectTrigger=null;
});
$('stepContainer').addEventListener('submit',e=>{if(e.target.id==='terminalForm'){e.preventDefault();query($('terminalInput').value,true);}});
if(location.protocol==='file:')document.querySelectorAll('.offline-download').forEach(el=>el.hidden=true);
if(started)resetView();
render();
})();
