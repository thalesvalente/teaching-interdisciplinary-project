(() => {
  'use strict';
  const D=globalThis.PPI_A10, S=globalThis.PPIA10State;
  const $=id=>document.getElementById(id);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const button=(text,cls,fn,id)=>{const b=el('button',cls,text);b.type='button';if(id)b.id=id;if(fn)b.addEventListener('click',fn);return b;};
  const details=(title,children)=>{const d=el('details');d.append(el('summary','',title),...children);return d;};
  const pick=(t,key)=>D.tracks[key].views[t];
  const track=()=>D.tracks[state.track], current=()=>state.tracks[state.track];
  function restore(){
    try{return S.restore(JSON.parse(localStorage.getItem(S.KEY)||'null'));}
    catch{return S.fresh();}
  }
  let state=restore(),selected=null,pdfBusy=false,storageOK=true;
  const guideStates=new Map();
  function save(){
    try{localStorage.setItem(S.KEY,JSON.stringify(S.persisted(state)));storageOK=true;}
    catch{storageOK=false;}
    $('storageStatus').textContent=storageOK?'O andamento é salvo somente neste navegador.':'Não foi possível salvar neste navegador. Gere o PDF antes de sair.';
  }
  const scrollFocus=(node)=>{if(!node)return;node.focus({preventScroll:true});node.scrollIntoView({block:'start',behavior:'instant'});};
  function resumeActivity(){scrollFocus(current().phase==='study'?$('study'):$('question'));}
  function openReference(){scrollFocus($('reference'));}
  function openEvolution(){const panel=$('extension').querySelector('.extension-panel');if(panel){panel.open=true;scrollFocus(panel.querySelector('summary'));}}
  // A página v1.0 pode ainda estar em cache quando o GitHub Pages já serve os recursos novos.
  // Os atalhos introduzidos na v1.1 são opcionais: sua ausência não impede a inicialização.
  $('beginActivity')?.addEventListener('click',resumeActivity);
  $('quickActivity')?.addEventListener('click',resumeActivity);
  $('backActivity')?.addEventListener('click',resumeActivity);
  $('quickMissions')?.addEventListener('click',()=>scrollFocus($('missionNav')));
  $('quickReference')?.addEventListener('click',openReference);
  $('openReference')?.addEventListener('click',openReference);
  const note=(text,cls='muted')=>el('p',cls,text);
  const strong=(text)=>el('strong','',text);
  function highlight(text){
    const host=el('span');const parts=String(text??'').split(/(\b(?:classe|objeto|atributo|operação|operações|multiplicidade|multiplicidades|associação|agregação|responsabilidade|composição|generalização|encapsulamento|DER|UML|FK|PK)\b)/giu);
    for(const part of parts)host.append(/^(?:classe|objeto|atributo|operação|operações|multiplicidade|multiplicidades|associação|agregação|responsabilidade|composição|generalização|encapsulamento|DER|UML|FK|PK)$/iu.test(part)?strong(part):document.createTextNode(part));
    return host;
  }
  function teaching(tag,cls,text){const n=el(tag,cls);n.append(highlight(text));return n;}
  function copy(text,status,textarea){
    // O texto é sempre específico do modelo didático; nunca usa a identificação da equipe.
    if(navigator.clipboard?.writeText){
      navigator.clipboard.writeText(text).then(()=>status.textContent='Texto copiado.').catch(()=>manual());
    }else manual();
    function manual(){textarea.closest('details').open=true;textarea.focus();textarea.select();status.textContent='Texto selecionado. Use Ctrl+C (ou Copiar no celular).';}
  }
  function download(text,name,type='text/markdown;charset=utf-8'){
    const blob=text instanceof Blob?text:new Blob([text],{type});
    const a=el('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  function selectField(label,value,items,handler,id){
    const block=el('div','field'),lab=el('label','',label),select=el('select');select.id=id;lab.htmlFor=id;
    for(const [k,v] of items){const o=el('option','',v);o.value=k;select.append(o);}
    select.value=value;select.addEventListener('change',()=>handler(select.value));block.append(lab,select);return block;
  }
  function tableBlock(t,opts={}){
    const box=el('div','tablebox'+(opts.sim?' simulation':'')),title=el('p','table-title',t.title);
    const sc=el('div','table-scroll');sc.tabIndex=0;sc.setAttribute('role','region');sc.setAttribute('aria-label',t.title+' — tabela com rolagem');
    const table=el('table'),caption=el('caption','sr-only',t.title),thead=el('thead'),hr=el('tr'),tbody=el('tbody');
    const cs=t.columns,focus=opts.focus?t.focus||[]:[];
    for(const c of cs){const h=el('th',focus.includes(c)?'column-focus':'',c);h.scope='col';hr.append(h);}
    thead.append(hr);
    for(const r of t.rows){const row=el('tr');for(let i=0;i<cs.length;i++){const value=r[i]===null||r[i]===''?'—':String(r[i]??'—');row.append(el('td',focus.includes(cs[i])?'column-focus':'',value));}tbody.append(row);}
    table.append(caption,thead,tbody);sc.append(table);
    box.append(title);
    if(cs.length>2){
      const cards=el('div','record-cards');cards.hidden=true;
      t.rows.forEach((r,index)=>{
        const item=el('div','record-card'),dl=el('dl');
        item.append(strong('Registro '+(index+1)));
        cs.forEach((c,i)=>{dl.append(el('dt',focus.includes(c)?'column-focus':'',c),el('dd','',r[i]===null||r[i]===''?'—':String(r[i]??'—')));});
        item.append(dl);cards.append(item);
      });
      const toggle=button('Ler registros em cartões','small secondary',()=>{
        const show=cards.hidden;cards.hidden=!show;sc.hidden=show;toggle.textContent=show?'Ver tabela':'Ler registros em cartões';toggle.setAttribute('aria-pressed',String(show));
      });toggle.classList.add('record-toggle');toggle.setAttribute('aria-pressed','false');
      box.append(toggle,sc,cards);
    }else box.append(sc);
    if(opts.sim)box.append(note([t.note,'Simulação didática: não integra a base atual.'].filter(Boolean).join(' '),'table-note'));
    return box;
  }
  function renderData(container,guide,focused){
    (guide.tables||[]).forEach(t=>container.append(tableBlock(t,{focus:focused})));
    if(guide.simulation)container.append(tableBlock(guide.simulation,{sim:true}));
  }
  function svgFor(view,focus=[]){
    // Somente SVGs do gerador estático, versionados com o conteúdo da aula.
    const host=el('template');host.innerHTML=view.svg;
    const svg=host.content.firstElementChild;svg.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    svg.querySelectorAll('.node').forEach(n=>{
      const name=n.getAttribute('data-class');
      if(focus.includes(name)||focus.some(f=>f.startsWith(name+'.')))n.classList.add('class-focus');
      n.querySelectorAll('[data-member]').forEach(m=>{if(focus.includes(name+'.'+m.getAttribute('data-member')))m.classList.add('member-focus');});
    });
    svg.setAttribute('aria-label',view.title+'. Classes: '+view.classes.join(', ')+'. Consulte também a descrição textual.');
    return svg;
  }
  const SCALE=1.35; // cada ponto do SVG em px na escala de leitura de 100%.
  function natural(view){const vb=view.svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);return {w:vb[2]*SCALE,h:vb[3]*SCALE};}
  function memberText(m){
    return m.kind==='attribute'?m.visibility+m.name+': '+m.type+(m.optional?' [0..1]':''):m.visibility+m.name+'('+(m.params||[]).map(([name,type])=>name+': '+type).join(', ')+'): '+m.type;
  }
  function accessibleModel(view,trackKey){
    const source=D.tracks[trackKey],classes=view.kind==='evolved'?source.evolvedClasses:source.classes;
    const content=el('div','view-details'),l=el('div','class-list');
    // Hipóteses aparecem com seus membros derivados no próprio SVG e Mermaid.
    for(const name of view.classes){
      const c=classes[name];
      const node=el('div');if(c){node.append(note(c.responsibility||'Classe do modelo.','tiny'));
        const ul=el('ul');for(const m of c.members)ul.append(el('li','',memberText(m)));if(!c.members.length)ul.append(el('li','','Sem membros próprios neste recorte.'));node.append(ul);
      }else{node.append(note('Especialização hipotética de uma classe geral. Consulte a assinatura no código do diagrama.','tiny'));}
      l.append(details(name,[node]));
    }
    const rel=el('ul','relation-list');
    for(const r of view.relations){
      let text;
      if(r.kind==='generalization')text=r.b+' é uma especialização de '+r.a+'; o triângulo vazio aponta para '+r.a+'.';
      else {
        const quantity=m=>({'1':'exatamente uma','0..1':'zero ou uma','0..*':'zero ou muitas','1..*':'uma ou muitas','0..4':'zero a quatro'}[m]||m);
        text=r.a+' — '+(r.label||'associação')+' — '+r.b+'. Um objeto '+r.a+' liga-se a '+quantity(r.bMult)+' instâncias de '+r.b+' ('+r.bMult+'). Um objeto '+r.b+' liga-se a '+quantity(r.aMult)+' instâncias de '+r.a+' ('+r.aMult+').'+(r.kind==='composition'?' Composição: losango no todo '+r.a+'.':'');
      }
      rel.append(el('li','',text));
    }
    if(!view.relations.length)rel.append(el('li','','O recorte mostra apenas esta classe.'));
    content.append(details('Ler classes e relações em palavras',[l,el('h4','','Leia a multiplicidade nos dois sentidos'),rel]));
    const pre=el('pre');pre.tabIndex=0;pre.append(el('code','',view.mermaid));
    content.append(details('Ver código Mermaid',[pre]));return content;
  }
  function diagram(viewId,opts={}){
    const trackKey=opts.key||state.track,view=pick(viewId,trackKey),focus=opts.focus||[];
    const fig=el('figure','view-card'),top=el('div','figure-top'),tools=el('div','figure-tools');
    top.append(el('h4','',view.title));
    tools.append(button('Ampliar diagrama','secondary',()=>openViewer(view,focus)),button('Legenda','secondary',openLegend));top.append(tools);
    const viewport=el('div','diagram-viewport');viewport.tabIndex=0;viewport.setAttribute('role','region');viewport.setAttribute('aria-label',view.title+' — diagrama com rolagem');
    const svg=svgFor(view,focus);svg.style.width=Math.ceil(natural(view).w)+'px';viewport.append(svg);
    fig.append(top,viewport,el('figcaption','fig-note',view.note+' No celular, toque em Ampliar diagrama e depois em 100% · Ler para explorar em tamanho normal.'));
    fig.append(accessibleModel(view,trackKey));return fig;
  }
  let activeViewer=null,zoom=1,drag=null;
  function openViewer(view,focus){
    const d=$('diagramDialog'),vp=$('viewerViewport');
    if(d.open)d.close();
    activeViewer={view,...natural(view),svg:svgFor(view,focus)};
    $('viewerTitle').textContent=view.title;vp.replaceChildren(activeViewer.svg);zoom=1;applyZoom(1,false);d.showModal();
    fit(true);$('closeViewer').focus();
  }
  function applyZoom(value,center=true){
    if(!activeViewer)return;
    const vp=$('viewerViewport'),old=zoom;
    const x=(vp.scrollLeft+vp.clientWidth/2)/(old||1),y=(vp.scrollTop+vp.clientHeight/2)/(old||1);
    zoom=Math.max(.10,Math.min(4,value));activeViewer.svg.style.width=Math.ceil(activeViewer.w*zoom)+'px';
    $('zoomValue').textContent=Math.round(zoom*100)+'%';
    $('zoomOut').disabled=zoom<=.1001;$('zoomIn').disabled=zoom>=3.999;
    if(center){vp.scrollLeft=x*zoom-vp.clientWidth/2;vp.scrollTop=y*zoom-vp.clientHeight/2;}
    else{vp.scrollLeft=0;vp.scrollTop=0;}
  }
  function fit(widthOnly){
    if(!activeViewer)return;const vp=$('viewerViewport'),ratioW=(vp.clientWidth-20)/activeViewer.w,ratioH=(vp.clientHeight-20)/activeViewer.h;
    applyZoom(Math.min(1.15,widthOnly?ratioW:Math.min(ratioW,ratioH)),false);
  }
  function openLegend(){if(!$('legendDialog').open){
    if(Array.isArray(D.relationshipExamples)){
      for(const x of D.relationshipExamples){
        const row=$('legendDialog').querySelector('[data-relation-legend="'+x.kind+'"]');
        if(row){
          const p=row.querySelector('p');if(p)p.textContent=x.summary+' Exemplo: '+x.a+' '+x.verb+' '+x.b+'. '+x.deletion;
        }
      }
      if($('legendDecision'))$('legendDecision').textContent=D.relationshipDecision;
    }
    $('legendDialog').showModal();$('closeLegend').focus();
  }}
  function closeAtBackdrop(ev){if(ev.target!==ev.currentTarget)return;const box=ev.currentTarget.getBoundingClientRect();if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)ev.currentTarget.close();}
  $('closeLegend').addEventListener('click',()=>$('legendDialog').close());
  $('closeViewer').addEventListener('click',()=>$('diagramDialog').close());
  $('refLegend').addEventListener('click',openLegend);$('viewerLegend').addEventListener('click',openLegend);
  $('diagramDialog').addEventListener('click',closeAtBackdrop);$('legendDialog').addEventListener('click',closeAtBackdrop);
  $('diagramDialog').addEventListener('close',()=>{activeViewer=null;drag=null;$('viewerViewport').classList.remove('dragging');});
  $('zoomIn').addEventListener('click',()=>applyZoom(zoom*1.25));$('zoomOut').addEventListener('click',()=>applyZoom(zoom/1.25));
  $('fitViewer').addEventListener('click',()=>fit(false));$('fitWidth').addEventListener('click',()=>fit(true));$('resetViewer').addEventListener('click',()=>applyZoom(1,false));
  const vp=$('viewerViewport');
  vp.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:vp.scrollLeft,top:vp.scrollTop};vp.setPointerCapture(e.pointerId);vp.classList.add('dragging');}});
  vp.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){vp.scrollLeft=drag.left-(e.clientX-drag.x);vp.scrollTop=drag.top-(e.clientY-drag.y);}});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])vp.addEventListener(event,()=>{drag=null;vp.classList.remove('dragging');});
  vp.addEventListener('keydown',e=>{const moves={ArrowUp:[0,-45],ArrowDown:[0,45],ArrowLeft:[-45,0],ArrowRight:[45,0]};if(moves[e.key]){e.preventDefault();vp.scrollBy(...moves[e.key]);}else if(e.key==='+'||e.key==='='){e.preventDefault();applyZoom(zoom*1.25);}else if(e.key==='-'){e.preventDefault();applyZoom(zoom/1.25);}});
  function renderIdentity(){
    const t=current();$('track').value=state.track;$('team').value=t.team;$('requirement').value=t.requirement;
    const host=$('enrollmentRows');host.replaceChildren();
    t.enrollments.forEach((row,i)=>{
      const card=el('div','enroll-row'),head=el('div','enroll-head');head.append(strong('Integrante '+(i+1)));
      if(t.enrollments.length>1)head.append(button('Remover integrante','secondary',()=>{t.enrollments.splice(i,1);renderIdentity();save();$('addEnrollment').focus();}));
      const fields=el('div','enroll-fields');
      for(const [field,title] of [['value','Matrícula completa'],['confirmation','Confirmar matrícula']]){
        const block=el('div','field'),id='enroll-'+i+'-'+field,lab=el('label','',title+' · integrante '+(i+1)),input=el('input'),err=el('span','error-msg');
        input.type='text';input.id=id;lab.htmlFor=id;input.placeholder='00000000.ITA0000';input.maxLength=30;input.autocomplete='off';input.autocapitalize='characters';input.spellcheck=false;input.value=row[field];err.id=id+'-error';
        input.setAttribute('aria-describedby',err.id);err.hidden=true;
        input.addEventListener('input',()=>{row[field]=input.value;validateIdentity(false);save();});
        input.addEventListener('blur',()=>{row[field]=S.canonical(input.value);input.value=row[field];validateIdentity(false);save();});
        block.append(lab,input,err);fields.append(block);
      }
      card.append(head,fields);host.append(card);
    });
    $('addEnrollment').disabled=t.enrollments.length>=S.MAX_MEMBERS;validateIdentity(false);
  }
  function validateIdentity(show){
    const t=current(),result=S.enrollmentCheck(t.enrollments);
    for(let i=0;i<result.results.length;i++){
      const r=result.results[i];for(const [field,error] of [['value',r.valueError],['confirmation',r.confirmationError]]){
        const input=$('enroll-'+i+'-'+field),label=$('enroll-'+i+'-'+field+'-error');
        const visible=(show||!!input.value.trim())&&!!error;
        input.setAttribute('aria-invalid',visible?'true':'false');label.textContent=visible?error:'';label.hidden=!visible;
      }
    }
    $('identityBadge').textContent=result.valid?result.ids.length+' validada(s)':'Pendente';
    $('identityBadge').classList.toggle('ok',result.valid);
    $('enrollmentStatus').className='status'+(result.valid?' ok':show?' error':'');
    if(result.valid&&$('pdfStatus').classList.contains('error')){$('pdfStatus').textContent='';$('pdfStatus').classList.remove('error');}
    $('enrollmentStatus').textContent=result.valid?'Todas as matrículas conferidas.':show?'Confira o formato, a repetição e as confirmações antes do PDF.':'Identificação pendente · '+result.ids.length+' de '+t.enrollments.length+' conferidas.';
    return result;
  }
  $('track').addEventListener('change',()=>{state.track=$('track').value;selected=null;$('pdfStatus').textContent='';$('pdfStatus').classList.remove('error');renderIdentity();renderAll(true);save();});
  $('team').addEventListener('input',()=>{current().team=$('team').value;save();});
  $('requirement').addEventListener('input',()=>{current().requirement=$('requirement').value;save();});
  $('addEnrollment').addEventListener('click',()=>{const t=current();if(t.enrollments.length>=S.MAX_MEMBERS)return;t.enrollments.push(S.emptyEnrollment());renderIdentity();save();$('enroll-'+(t.enrollments.length-1)+'-value').focus();});
  function score(){
    const v=S.stats(state.track,current());
    $('grade').replaceChildren(document.createTextNode(S.grade(v.grade)+' '),el('small','','/ 10'));
    $('xp').replaceChildren(document.createTextNode(S.xp(v.done)+' '),el('small','','XP'));
    $('progresslabel').textContent=v.done+' de 16 concluídas';$('percent').textContent=Math.round(v.done/16*100)+'%';$('progress').value=v.done;
    $('scoreAnnouncement').textContent='Nota atual '+S.grade(v.grade)+' de 10. '+v.done+' questões concluídas.';
    return v;
  }
  function renderMissions(v){
    const host=$('missionNav'),t=current();host.replaceChildren();
    D.missions.forEach((m,i)=>{
      const b=button('','mission'+(v.perMission[i]===4?' done':''),()=>goMission(i));
      if(t.mission===i)b.setAttribute('aria-current','step');
      const top=el('div','mission-top');top.append(el('span','mission-number',String(i+1)),el('span','',v.perMission[i]===4?'CONCLUÍDA':m.time));
      const progress=el('div','mission-progress'),bar=el('i');bar.style.width=v.perMission[i]*25+'%';progress.append(bar);progress.setAttribute('aria-hidden','true');
      b.append(top,strong(m.short),el('span','',v.perMission[i]+' de 4 questões'),progress);b.setAttribute('aria-label','Missão '+(i+1)+': '+m.short+', '+v.perMission[i]+' de 4 concluídas.');
      host.append(b);
    });
  }
  function goMission(m,forceStudy=false){
    const t=current();t.mission=m;t.phase=!forceStudy&&t.studied[m]===track().study[m].steps.length?'quiz':'study';selected=null;save();renderAll();scrollFocus(t.phase==='study'?$('study'):$('question'));
  }
  function phase(p){
    const t=current();if(p==='quiz'&&t.studied[t.mission]!==track().study[t.mission].steps.length)return;
    t.phase=p;selected=null;save();renderAll();scrollFocus(p==='study'?$('study'):$('question'));
  }
  $('studyTab').addEventListener('click',()=>phase('study'));$('quizTab').addEventListener('click',()=>phase('quiz'));
  function relationshipGuide(){
    // Fallback for stale cached data: leave the original theory and symbols available.
    if(!Array.isArray(D.relationshipExamples)||!D.relationshipExamples.length)return null;
    const host=el('section','relationship-guide');
    host.setAttribute('aria-label','Comparação entre associação, agregação e composição');
    host.append(el('h3','subheading','Três relacionamentos: quando usar cada um?'),note('Exemplos didáticos, fora dos modelos EDA e Memórias. Observe os símbolos e o que acontece ao excluir um objeto.','muted'));
    for(const x of D.relationshipExamples){
      const box=el('article','relationship-card');
      box.dataset.relationship=x.kind;
      box.append(el('h4','',x.name),teaching('p','relation-summary',x.summary));
      const picture=el('div','relationship-picture '+x.kind);
      picture.setAttribute('role','img');
      picture.setAttribute('aria-label',x.name+': '+x.a+' ('+x.aMult+') '+x.verb+' '+x.b+' ('+x.bMult+'). '+(x.kind==='association'?'Traço simples.':'Losango no lado de '+x.a+'.'));
      const edge=el('div','relationship-edge'),mult=el('div','relationship-mult'),line=el('div','relationship-line');
      mult.append(el('span','',x.aMult),el('span','',x.bMult));
      if(x.kind!=='association')line.append(el('span','relationship-diamond'));
      edge.append(mult,line,el('span','relationship-verb',x.verb));
      picture.append(el('div','relationship-node',x.a),edge,el('div','relationship-node',x.b));
      const use=el('p','relation-detail');use.append(strong('Quando usar: '),document.createTextNode(x.when));
      const deletion=el('p','relation-detail');deletion.append(strong('Ao excluir: '),document.createTextNode(x.deletion));
      box.append(picture,note(x.caption,'relation-caption'),use,deletion);host.append(box);
    }
    const decision=el('p','callout relation-decision');
    decision.append(strong('Como decidir? '),document.createTextNode(D.relationshipDecision));host.append(decision);
    host.append(note('O losango sempre fica no lado do todo. A UML não impõe uma regra universal de exclusão na agregação compartilhada. Na composição, a parte pode ser desligada antes da exclusão se o modelo permitir.','muted'));
    host.append(note('Nos modelos atuais das duas trilhas, os vínculos são associações simples. Uma FK ou a multiplicidade 1 não basta para concluir que existe composição.','muted'));
    return host;
  }
  function renderStudy(){
    const t=current(),m=t.mission,s=track().study[m],host=$('studyBody');host.replaceChildren();
    const h=el('div','study-head');h.append(el('p','eyebrow','MISSÃO '+(m+1)+' · '+D.missions[m].time),el('h2','',s.title),note('Objetivo: '+D.missions[m].goal,'objective'),teaching('p','intro',s.intro));host.append(h);
    const roadmap=el('div','study-roadmap');roadmap.append(note('1. Leia os conceitos · 2. Observe o modelo · 3. Explore os passos · 4. Responda às questões','tiny'),button('Ir ao exemplo guiado ↓','small secondary',()=>scrollFocus($('guidedExample'))));host.append(roadmap);
    host.append(el('h3','subheading','O que você precisa compreender'));
    const grid=el('div','concepts');
    for(const concept of s.concepts){const c=el('article','concept');c.append(el('h4','',concept.title),teaching('p','',concept.text));grid.append(c);}host.append(grid);
    if(m===1){const examples=relationshipGuide();if(examples)host.append(examples);}
    if(m===3){const box=el('div','case');box.append(el('h3','','Novo requisito · hipótese'),teaching('p','',track().scenario),note('A proposta não deve modificar a base fictícia existente. O prompt da IA está na seção Evolução do modelo.','tiny'));host.append(box);}
    host.append(el('h3','subheading','Leia o modelo'),diagram(s.view,{focus:s.focus}),note('Foco de leitura: '+s.focusReason,'focus-note'));
    if(s.extra){const ex=el('section','hypothesis');ex.append(el('h3','',s.extra.title),teaching('p','',s.extra.text),diagram(s.extra.view));host.append(ex);}
    const guided=el('section','guided');guided.id='guidedExample';guided.tabIndex=-1;guided.append(el('h3','',s.example),note('Percorra os passos na ordem e compare com o diagrama.','muted'));
    const count=t.studied[m];
    for(let i=0;i<s.steps.length;i++){if(i>=count)break;const step=s.steps[i],card=el('div','guide-step');const hh=el('h4','',step.title);hh.tabIndex=-1;hh.id='step-title-'+i;card.append(hh,teaching('p','',step.text));renderData(card,step,true);guided.append(card);}
    if(count<s.steps.length){const actions=el('div','actions'),b=button(count===0?'Ver primeiro passo →':'Ver próximo passo →','secondary',()=>{t.studied[m]++;save();renderAll();const step=$('step-title-'+(t.studied[m]-1));if(step)scrollFocus(step);},'stepButton');actions.append(b,note(count+' de '+s.steps.length+' passos explorados','tiny'));guided.append(actions);}
    else{
      const box=el('div','discussion');box.append(el('h4','','Conversem em equipe'),teaching('p','',s.discussion),details('Conferir a explicação',[teaching('p','',s.answer)]));guided.append(note('✓ Todos os passos explorados.','status ok'),box);
    }
    host.append(guided);
    const actions=el('div','study-actions');actions.append(note(count===s.steps.length?'Você já pode responder as quatro questões. Use o material de consulta e tente novamente até entender.':'Explore todos os passos para liberar as questões da missão.','muted'));
    const start=button('Começar as quatro questões →','primary',()=>phase('quiz'),'startQuestions');start.disabled=count!==s.steps.length;actions.append(start);
    if(m===3){const link=el('a','jump',' Consultar prompt da IA ↓');link.href='#extension';link.addEventListener('click',()=>{const panel=$('extension').querySelector('details');if(panel)panel.open=true;});actions.append(document.createTextNode(' '),link);}
    host.append(actions);
  }
  function goQuestion(index){
    const t=current();t.current[t.mission]=index;selected=null;save();renderAll();scrollFocus($('question'));
  }
  function nextQuestion(){
    const t=current(),m=t.mission,q=t.current[m];
    if(q<3)goQuestion(q+1);
    else if(m<3)goMission(m+1,true);
    else{const v=S.stats(state.track,t);if(v.done===16)scrollFocus($('complete'));else{
      const missing=track().questions.findIndex((_,i)=>!S.resolved(state.track,t,i));
      t.current[Math.floor(missing/4)]=missing%4;goMission(Math.floor(missing/4));
    }}
  }
  function renderQuestion(){
    const t=current(),m=t.mission,k=t.current[m],i=m*4+k,q=track().questions[i],r=t.questions[i],done=S.resolved(state.track,t,i);
    $('questionMeta').textContent='MISSÃO '+(m+1)+' · QUESTÃO '+(k+1)+' DE 4 · '+(i+1)+'/16';
    const qnav=$('questionNav');qnav.replaceChildren();
    for(let a=0;a<4;a++){const solved=S.resolved(state.track,t,m*4+a),b=button(String(a+1)+(solved?' ✓':''),solved?'done':'',()=>goQuestion(a));b.setAttribute('aria-label','Questão '+(a+1)+(solved?', concluída':', pendente'));if(a===k)b.setAttribute('aria-current','step');qnav.append(b);}
    const host=$('questionBody'),form=el('form'),fieldset=el('fieldset'),legend=teaching('legend','question-text',q.q);legend.id='questionText';
    fieldset.append(legend);
    const guidance=el('div','question-guide');
    guidance.append(el('h3','','Investigue antes de responder'),teaching('p','',q.guide.instruction));
    const guide=el('details','question-evidence'),guideKey=state.track+'/'+i;
    guide.id='questionEvidence';guide.open=guideStates.has(guideKey)?guideStates.get(guideKey):!matchMedia('(max-width: 730px)').matches;
    const summary=el('summary','',guide.open?'Recolher modelo e dados de apoio':'Abrir modelo e dados de apoio');
    guide.append(summary,diagram(q.guide.view,{focus:r.hints||done?q.guide.focus:[]}));
    guide.addEventListener('toggle',()=>{guideStates.set(guideKey,guide.open);summary.textContent=guide.open?'Recolher modelo e dados de apoio':'Abrir modelo e dados de apoio';});
    if(r.hints)guide.append(note('Foco de leitura destacado no diagrama. Compare os membros e as relações.','focus-note'));
    renderData(guide,q.guide,!!(r.hints||done));guide.append(button('Ir às alternativas ↓','small secondary',()=>scrollFocus($('optionHeading'))));
    guidance.append(guide);if(m===3)guidance.append(button('Rever requisito do desafio ↑','small secondary',openEvolution));fieldset.append(guidance);
    const hint=el('section','hint-box');hint.setAttribute('aria-label','Pistas para esta questão');hint.append(el('h3','','Precisa de uma pista?'));
    if(r.hints){const ol=el('ol','hint-list');for(let a=0;a<r.hints;a++)ol.append(teaching('li','',q.guide.hints[a]));hint.append(ol);}
    if(!done&&r.hints<2){hint.append(button(r.hints?'Mostrar segunda pista':'Mostrar primeira pista','secondary',()=>{r.hints++;save();renderAll();const target=$('hintButton')||$('hintFocus');if(target)scrollFocus(target);},'hintButton'));}
    else{const text=note(r.hints===2?'As duas pistas foram reveladas.':'Questão concluída.','tiny');text.id='hintFocus';text.tabIndex=-1;hint.append(text);}
    const optionHeading=el('h3','subheading','Escolha uma alternativa');optionHeading.id='optionHeading';optionHeading.tabIndex=-1;fieldset.append(hint,optionHeading);
    const options=el('div','options');
    for(const [position,choice] of r.order.entries()){
      const isWrong=r.history.includes(choice)&&choice!==q.correct,isCorrect=done&&choice===q.correct;
      const label=el('label','option'+(isWrong?' selected-wrong':'')+(isCorrect?' selected-correct':''));
      const radio=el('input');radio.type='radio';radio.name='answer';radio.value=S.optionId(choice);radio.disabled=done||isWrong;radio.checked=isCorrect||(!done&&selected===choice);
      const letter=el('span','letter','ABCD'[position]+'.');letter.setAttribute('aria-hidden','true');
      const answer=teaching('span','option-label',q.options[choice]);
      if(isWrong||isCorrect)answer.append(el('span','option-status',isCorrect?'✓ Resposta correta':'Tentativa anterior · revise'));
      radio.addEventListener('change',()=>{selected=choice;$('confirmAnswer').disabled=false;});label.append(radio,letter,answer);options.append(label);
    }
    fieldset.append(options);form.append(fieldset);
    if(r.history.length){
      const feedback=el('div','feedback '+(done?'good':'retry'));feedback.id='feedback';feedback.tabIndex=-1;feedback.setAttribute('role','status');feedback.append(strong(done?'✓ Questão concluída! +0,625 ponto · +6,25 XP':'Ainda não. Você pode tentar novamente.'),teaching('p','',done?q.why:'A alternativa precisa ser revista. Consulte as pistas, compare com o diagrama e escolha outra resposta.'));if(!done)feedback.append(button('Rever pistas e alternativas ↑','small secondary',()=>scrollFocus($('hintButton')||$('hintFocus'))));form.append(feedback);
    }
    const actions=el('div','q-actions'),prev=button('← Anterior','secondary',()=>{
      if(k>0)goQuestion(k-1);else phase('study');
    },'previousQuestion'),right=el('div','right');
    actions.append(prev,right);
    if(!done){const confirm=el('button','primary','Confirmar resposta');confirm.id='confirmAnswer';confirm.type='submit';confirm.disabled=selected===null;right.append(confirm);}
    const next=button(!done?'Pular por enquanto':k<3?'Próxima questão →':m<3?'Próxima missão →':S.stats(state.track,t).done===16?'Ver resultado ↓':'Revisar pendências →',done?'primary':'secondary',nextQuestion,'nextQuestion');
    right.append(next);form.append(actions);
    form.addEventListener('submit',e=>{
      e.preventDefault();const response=S.submit(state.track,t,i,selected);
      if(!response.accepted)return;
      selected=null;save();renderAll();const f=$('feedback');if(f)scrollFocus(f);
    });
    host.replaceChildren(form);
  }
  function promptFor(t){
    return [
      'Atue como analista de domínio e instrutor de UML. Trabalhe exclusivamente com dados fictícios.',
      'PROJETO: '+t.title,
      'NOVO REQUISITO: '+t.scenario,
      'REGRAS ATUAIS (preserve as que não forem alteradas):',...t.rules.map((x,i)=>(i+1)+'. '+x),
      'MODELO ATUAL (Mermaid):','```mermaid',t.views.full.mermaid.trim(),'```',
      'TAREFAS:',
      '1. Explique quais classes, membros e associações precisam mudar, sem inventar requisitos.',
      '2. Proponha um classDiagram Mermaid completo, usando multiplicidades explícitas e justificando os tipos de relação.',
      '3. Preserve as responsabilidades atuais e a identificação dos objetos. Não duplique informação de vínculo.',
      '4. Especifique testes com exemplos fictícios: aceitação, rejeição de duplicidade e manutenção do estado anterior.',
      '5. Liste suposições, limites e perguntas para a equipe; não trate sua proposta como gabarito.',
      'Não use nomes, matrículas, dados pessoais, fontes reais ou histórias reais; não acesse serviços. Responda de forma didática.'
    ].join('\n');
  }
  function renderExtension(v){
    const host=$('extension'),t=track(),m=current().mission;
    host.hidden=m!==3;host.replaceChildren();if(m!==3)return;
    const panel=el('details','extension-panel'),summary=el('summary','','Desafio de evolução · prompt opcional'+(v.perMission[3]===4?' e modelo de referência':''));panel.append(summary);
    host.append(panel);
    const body=el('div','extension-content');panel.append(body);
    body.append(el('h2','','Proponha uma evolução com IA'),button('← Voltar à atividade','small secondary',resumeActivity));
    body.append(teaching('p','',t.scenario),note('Se a equipe tiver acesso a um assistente de IA, copie o prompt abaixo. Se não tiver, analise o requisito diretamente. O uso de IA é opcional. Revise as classes, as relações e os testes; nunca cole dados pessoais.','muted'));
    const text=promptFor(t),source=el('textarea');source.value=text;source.readOnly=true;source.rows=10;source.setAttribute('aria-label','Prompt de IA com o modelo fictício');source.style.margin='8px 0';
    const sourceDetails=details('Ver o texto do prompt',[source]);const status=el('p','status');status.setAttribute('role','status');body.append(button('Copiar prompt da IA','secondary',()=>copy(text,status,source),'copyPrompt'),status,sourceDetails);
    if(v.perMission[3]===4){
      body.append(el('h3','subheading','Modelo de referência · após a revisão das quatro questões'),teaching('p','',t.solution.description),diagram('evolution'));
      body.append(tableBlock({title:'Casos de teste da evolução',columns:['Caso','Resultado esperado'],rows:t.solution.tests},{sim:true}));
      const actions=el('div','actions');actions.append(button('Baixar modelo evoluído (.md)','primary',()=>download('# PPI I — Aula 10 · '+t.title+'\n\n'+t.scenario+'\n\n'+t.solution.description+'\n\n```mermaid\n'+t.views.evolution.mermaid+'```\n\n## Testes\n\n'+t.solution.tests.map(([c,r])=>'- '+c+': '+r).join('\n')+'\n','aula10-'+state.track+'-modelo-evoluido.md')));body.append(actions);
    }else body.append(note('O diagrama evoluído e os casos de teste aparecem após as quatro questões desta missão.','tiny'));
  }
  function renderCompletion(v){
    const host=$('complete');host.hidden=v.done!==16;host.replaceChildren();host.tabIndex=-1;
    if(v.done!==16)return;
    const card=el('div','completion-card');card.append(el('p','eyebrow','PERCURSO FINALIZADO'),el('h2','','Parabéns, equipe!'),note('As quatro missões foram concluídas. Você pode revisar o modelo sempre que precisar.',''));
    const total=el('div','completion-score');total.append(strong(S.grade(v.grade)+' / 10'),el('span','','100 XP'));card.append(total);
    const grid=el('div','summary-grid');D.missions.forEach((m,i)=>{const it=el('div','summary-item');it.append(strong(m.short),el('span','',S.grade(v.perMission[i]*S.POINTS)+' de 2,50'));grid.append(it);});
    card.append(grid,note('Acertos de primeira: '+v.firstTry+'/16 · revisões: '+v.revisions+' · pistas: '+v.hints+'.','muted'),note('Síntese para o dossiê de modelagem: expliquem qual relação foi escolhida no modelo evoluído e qual regra de negócio deve ser preservada. Comparem a proposta com a referência da missão 4.',''),button('Comparar modelo evoluído','secondary',()=>{if(current().mission!==3)goMission(3);openEvolution();}),note('Valide as matrículas e baixe o comprovante. A nota não é lançada automaticamente no SUAP.',''),button('Baixar comprovante em PDF','primary',exportPDF,'completePDF'));host.append(card);
  }
  function renderReference(){
    const host=$('referenceBody'),t=current(),d=track();host.replaceChildren();$('refTrack').textContent=d.title;
    document.querySelectorAll('[data-ref]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ref===t.ref)));
    if(t.ref==='uml'){
      host.append(note('Consulte o modelo completo ou escolha um recorte para investigar uma relação.','muted'));
      const views=Object.entries(d.views).filter(([,v])=>v.kind==='base').map(([key,v])=>[key,v.title]);
      host.append(selectField('Recorte do modelo',t.refView,views,v=>{t.refView=v;save();renderReference();$('refView').focus();},'refView'),diagram(t.refView));
    }else if(t.ref==='objects'){
      host.append(note('Os registros da Aula 09 representam valores dos objetos e seus vínculos na persistência. Todos são fictícios.','muted'));
      host.append(selectField('Tabela da base fictícia',t.refTable,Object.keys(d.tables).map(k=>[k,k]),v=>{t.refTable=v;save();renderReference();$('refTable').focus();},'refTable'),tableBlock({...d.tables[t.refTable],title:t.refTable+' · dados da Aula 09'}));
    }else if(t.ref==='compare'){
      host.append(el('h3','','Duas visões do mesmo domínio'),note('O DER conceitual representa entidades e relações; o modelo lógico correspondente explicita as chaves. O diagrama de classes UML representa objetos, vínculos e responsabilidades. Nem toda classe vira uma tabela, nem toda associação determina uma FK diretamente.','muted'));
      const comparison=Object.entries(d.classes).filter(([,c])=>c.entity).map(([name,c])=>[c.entity,name,c.responsibility]);
      host.append(tableBlock({title:'Rastreabilidade',columns:['Entidade DER','Classe UML','Responsabilidade'],rows:comparison}));
      const pre=el('pre');pre.tabIndex=0;pre.append(el('code','',d.der));host.append(details('Ver DER original em Mermaid',[pre]));
      const a=el('a','jump','Reabrir o laboratório da Aula 09 ↗');a.href='../aula-09-do-requisito-ao-modelo/laboratorio.html';a.target='_blank';a.rel='noopener';host.append(a);
    }else{
      host.append(el('h3','','Regras do modelo atual'),note('Antes de responder, verifique se a alternativa preserva todas as condições do domínio.','muted'));
      const ul=el('ul','rule-list');for(const rule of d.rules)ul.append(teaching('li','',rule));host.append(ul);
    }
  }
  document.querySelectorAll('[data-ref]').forEach(b=>b.addEventListener('click',()=>{current().ref=b.dataset.ref;save();renderReference();}));
  function renderAll(ref=false){
    const t=current(),v=score(),study=t.phase==='study';
    renderMissions(v);$('study').hidden=!study;$('question').hidden=study;
    $('studyTab').setAttribute('aria-pressed',String(study));$('quizTab').setAttribute('aria-pressed',String(!study));$('quizTab').disabled=t.studied[t.mission]!==track().study[t.mission].steps.length;
    if(study){$('questionBody').replaceChildren();renderStudy();}
    else{$('studyBody').replaceChildren();renderQuestion();}
    renderExtension(v);renderCompletion(v);if(ref)renderReference();
  }
  function fallbackReport(p){
    const host=$('report');host.replaceChildren(el('h1','','PPI I · Aula 10 — Comprovante de avaliação'),el('h2','',p.project));
    const field=(name,value)=>host.append(el('p','report-field',name+': '+value));
    field('FORMATO_PDF','PPI-A10-PDF-1');field('ATIVIDADE','PPI1-A10');field('VERSAO_ATIVIDADE',p.version);field('TRILHA',p.track.toUpperCase());
    field('STATUS',p.completed?'CONCLUIDA':'PARCIAL');field('NOTA_FINAL',S.grade(p.score.grade));field('NOTA_MAXIMA','10,00');field('QUESTOES_RESOLVIDAS',p.score.done+'/16');field('TOTAL_INTEGRANTES',p.enrollments.length);p.enrollments.forEach(id=>field('MATRICULA',id));
    host.append(note('Código da equipe: '+(p.team||'—'),''),note('Requisito recuperado: '+(p.requirement||'Não informado.'),''),el('h2','','Respostas e conferência'));
    for(const a of p.answers){const section=el('section','report-answer');section.append(el('p','report-field','QID: '+a.id+' | RESPOSTA: '+(a.selectedId||'PENDENTE')+' | PONTOS: '+S.grade(a.points,3)+' | TENTATIVAS: '+a.attempts+' | PISTAS: '+a.hints),strong(a.question),note('Resposta: '+(a.selected||'Pendente'),''),note('Gabarito: '+(a.correct||'Ainda não concluída'),''),note('Histórico: '+(a.history||'—'),''));host.append(section);}
    if(p.completed){host.append(el('h2','','Trecho de referência da evolução'),el('pre','',p.evolution));}
  }
  async function exportPDF(){
    if(pdfBusy)return;
    const status=$('pdfStatus'),enrollment=validateIdentity(true);
    if(!enrollment.valid){
      status.textContent='Valide as matrículas para gerar o PDF.';status.classList.add('error');$('identityDetails').open=true;const first=$('enrollmentRows').querySelector('[aria-invalid=true]');if(first)scrollFocus(first);return;
    }
    const p=S.payload(state.track,current());
    pdfBusy=true;$('printBtn').disabled=true;if($('completePDF'))$('completePDF').disabled=true;
    status.classList.remove('error');status.textContent='Gerando comprovante…';fallbackReport(p);
    try{
      const pdf=await globalThis.PPIReportPDF.generate(p);
      download(new Blob([pdf],{type:'application/pdf'}),'PPI1-A10-'+(p.track==='eda'?'EDA':'MEM')+'-'+p.enrollments[0]+(p.completed?'':'-parcial')+'.pdf','application/pdf');
      status.textContent=(p.completed?'Comprovante':'Comprovante parcial')+' preparado para download. Entregue conforme orientação do professor.';
    }catch(error){
      console.warn('Gerador de PDF:',error.message);status.textContent='O download direto não pôde ser preparado. Na janela de impressão, escolha Salvar como PDF.';window.print();
    }finally{pdfBusy=false;$('printBtn').disabled=false;if($('completePDF'))$('completePDF').disabled=false;}
  }
  $('printBtn').addEventListener('click',exportPDF);
  $('newTeam').addEventListener('click',()=>{
    if(!window.confirm('Iniciar um novo grupo nesta trilha? As respostas e identificações da trilha atual serão apagadas. Gere o PDF antes, se precisar. A outra trilha será preservada.'))return;
    for(const key of guideStates.keys())if(key.startsWith(state.track+'/'))guideStates.delete(key);
    state.tracks[state.track]=S.freshTrack(state.track);selected=null;$('pdfStatus').textContent='';$('pdfStatus').classList.remove('error');$('identityDetails').open=false;renderIdentity();renderAll(true);save();$('team').focus();
  });
  renderIdentity();renderAll(true);save();
  if($('initStatus'))$('initStatus').hidden=true;
})();
