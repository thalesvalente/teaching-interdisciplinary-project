/* Testes determinísticos do laboratório e do PDF. Nenhuma conexão de rede. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const lesson=path.resolve(__dirname,'../lessons/aula-11-git-versionamento');
const E=require(path.join(lesson,'engine.js')),C=require(path.join(lesson,'content.js')),P=require(path.join(lesson,'progress.js')),PDF=require(path.join(lesson,'pdf-report.js'));
const step=id=>C.steps.find(s=>s.id===id),before=id=>step(id).frames[0],after=id=>step(id).frames.at(-1),F=E.FS,R=E.README;
let checks=0;function check(label,fn){fn();checks++;console.log('PASS',label)}
check('roteiro de 50 min, 6 missões, 10 questões, 8 notas e 7 artigos',()=>{
 assert.equal(C.missions.reduce((n,m)=>n+m.minutes,0),50);assert.equal(C.missions.filter(m=>m.id>0&&m.id<7).length,6);
 assert.deepEqual(C.questions.map(q=>q.id),Array.from({length:10},(_,i)=>'Q'+(i+1)));
 assert.equal(C.steps.length,21);assert.equal(C.objectives.length,6);assert.equal(C.refs.length,7);
 C.missions.forEach((m,i)=>{assert.equal(m.start,i?C.missions[i-1].end:0);assert.equal(m.end-m.start,m.minutes);assert.equal(m.note.id,'NP-'+String(i).padStart(2,'0'));m.note.refs.forEach(id=>assert(C.refs.some(r=>r.id===id)));});
 C.questions.forEach(q=>{assert.equal(q.options.length,3);assert(q.options.some(o=>o.id===q.correct));assert(q.options.every(o=>o.feedback&&o.label));q.oa.forEach(oa=>assert(C.objectives.some(o=>o.id===oa&&o.qs.includes(q.id))))});
});
check('todas as 36 operações previstas são reproduzíveis e não modificam a entrada',()=>{
 let count=0;for(const s of C.steps.slice(1)){s.frames.forEach(E.assertState);const ops=s.type==='question'?[s.operation]:s.actions;for(let i=0;i<ops.length;i++){
   const input=E.copy(s.frames[i]),initial=JSON.stringify(input),r=E.apply(input,ops[i].op);
   assert.equal(JSON.stringify(input),initial);assert.equal(r.error,false,s.id+' / '+ops[i].label);assert.deepEqual(r.state,s.frames[i+1]);count++;
 }}console.log('   operações:',count);
});
check('clone e publicação externa isolada',()=>{const b=before('clonar'),a=after('clonar');assert.equal(b.local,null);assert.equal(E.tip(a),'C1');assert.equal(a.local.tracking['origin/main'],'C1');assert.deepEqual(a.local.working,b.commits.C1.tree);const q=after('clone-predicao');assert.equal(q.remote.branches.main,'D2');assert.equal(E.tip(q),'C1');assert(!q.local.known.includes('D2'));assert.deepEqual(before('editar-status'),a)});
check('add seletivo, nova edição, diffs e commit apenas do índice',()=>{
 const stages=step('preparar-editar-diff').frames;assert.equal(stages[1].local.index[F],C.examples.mapFile);assert.equal(stages[2].local.working[F],C.examples.editedAgain);
 assert.equal(stages[2].local.index[F],C.examples.mapFile);assert.equal(stages[2].local.index[R],C.examples.baseFiles[R]);assert.equal(E.status(stages[2]).find(x=>x.file===F).staged,true);assert.equal(E.status(stages[2]).find(x=>x.file===F).dirty,true);
 assert(E.formatDiff(E.repoDiff(stages[2])).includes('rascunho'));assert(!E.formatDiff(E.repoDiff(stages[2],true)).includes('rascunho'));assert(E.formatDiff(E.repoDiff(stages[2],true)).includes('+  <section'));
 const s=after('prever-commit');assert.equal(E.tip(s),'C2');assert.equal(s.remote.branches.main,'C1');assert.equal(s.commits.C2.tree[F],C.examples.mapFile);assert.equal(s.commits.C2.tree[R],C.examples.baseFiles[R]);assert.equal(s.local.working[F],C.examples.editedAgain);assert.equal(s.local.working[R],C.examples.readmeDraft);assert(s.local.known.includes('C2'));assert(!s.remote.known.includes('C2'));
});
check('checkpoint explícito conserva rascunho',()=>{const s=after('log-checkpoint');assert(E.workingClean(s));assert.equal(s.drafts.length,1);assert.equal(s.drafts[0].working[F],C.examples.editedAgain);assert.equal(s.drafts[0].working[R],C.examples.readmeDraft);assert.equal(E.tip(s),'C2')});
check('push, fetch e pull fast-forward distintos',()=>{
 const published=step('publicar-pedro').frames[1],peer=after('publicar-pedro'),f=after('prever-fetch'),p=after('prever-pull');
 assert.equal(published.remote.branches.main,'C2');assert.equal(published.local.tracking['origin/main'],'C2');assert.equal(peer.remote.branches.main,'C3');assert.equal(E.tip(peer),'C2');assert.equal(peer.local.tracking['origin/main'],'C2');assert(!peer.local.known.includes('C3'));
 assert.equal(f.local.tracking['origin/main'],'C3');assert.equal(E.tip(f),'C2');assert.deepEqual(f.local.working,peer.local.working);assert(f.local.known.includes('C3'));
 assert.equal(E.tip(p),'C3');assert.equal(p.local.working[R],C.examples.readmePeer);assert.equal(p.order.length,3);
 const rejection=E.apply(peer,{type:'push',branch:'main'});assert(rejection.error);assert.deepEqual(rejection.state,peer);
});
check('branch é referência, switch limpa e publicação de feature',()=>{const a=after('criar-branch'),b=after('prever-branch'),st=step('trocar-publicar-pr');
 assert.deepEqual(a.local.branches,{main:'C3','feature/mapa':'C3'});assert.equal(a.local.head,'feature/mapa');assert.equal(a.order.length,3);
 assert.deepEqual(b.local.branches,{main:'C3','feature/mapa':'C4'});assert.equal(b.commits.C4.parents[0],'C3');assert.equal(st.frames[1].local.working[F],C.examples.mapFile);assert(st.frames[2].local.working[F].includes(C.examples.anaTitle));assert.equal(st.frames[3].remote.branches.main,'C3');assert.equal(st.frames[3].remote.branches['feature/mapa'],'C4');assert.equal(E.prState(st.frames[4]).status,'review');
});
check('pull --ff-only recusa divergência sem mudar a branch atual',()=>{const s=step('conflito').frames[2],r=E.apply(s,{type:'pull',branch:'main'});assert(r.error);assert(r.output.includes('fast-forward'));assert.equal(E.tip(r.state),'C4');assert.equal(r.state.local.tracking['origin/main'],'C5');assert.deepEqual(r.state.local.working,s.local.working)});
check('conflito sem commit, entradas especiais no índice e PR bloqueada',()=>{const s=after('conflito');assert(s.local.merge);assert.equal(s.local.merge.base,'C3');assert.equal(s.local.merge.target,'C5');assert.equal(E.tip(s),'C4');assert.equal(s.order.length,5);assert(s.local.working[F].includes('<<<<<<< HEAD'));assert(s.local.working[F].includes('>>>>>>> origin/main'));assert(!Object.hasOwn(s.local.index,F));assert.equal(E.prState(s).status,'conflict');assert.equal(E.status(s).find(x=>x.file===F).conflict,true);assert(E.formatDiff(E.repoDiff(s,true)).includes('Unmerged path'));assert(E.formatDiff(E.repoDiff(s)).includes('comparação didática'));
 assert(E.apply(s,{type:'commit',meta:{id:'X1',message:'Inválido'}}).error);assert(E.apply(s,{type:'add',files:[F]}).error);assert(E.apply(s,{type:'reviewPR'}).error)});
check('resolução editada, depois preparada, C6 com dois pais, C7 só remoto',()=>{
 const r=after('resolver-conflito'),st=step('integrar-pr');assert(r.local.merge.conflicts[F].edited);assert(!r.local.merge.conflicts[F].staged);assert(!r.local.working[F].includes('<<<<<<<'));assert(r.local.working[F].includes(C.examples.resolvedTitle));assert.equal(E.tip(r),'C4');
 assert(st.frames[1].local.merge.conflicts[F].staged);assert.equal(st.frames[1].local.index[F],r.local.working[F]);const c6=st.frames[2];assert.equal(c6.local.merge,null);assert.equal(E.tip(c6),'C6');assert.deepEqual(c6.commits.C6.parents,['C4','C5']);assert.equal(E.prState(c6).status,'conflict');
 assert.equal(E.prState(st.frames[3]).status,'review');assert.equal(E.prState(st.frames[4]).status,'approved');const c7=after('integrar-pr');assert.deepEqual(c7.commits.C7.parents,['C5','C6']);assert.equal(c7.remote.branches.main,'C7');assert.equal(c7.local.branches.main,'C3');assert.equal(c7.local.tracking['origin/main'],'C5');assert(!c7.local.known.includes('C7'));assert.equal(E.prState(c7).status,'merged');assert(E.eq(c7.commits.C7.tree,c7.commits.C6.tree));assert.equal(c7.peer.tip,'C5');
});
check('inspeção e consultas não modificam repositório; só comandos previstos',()=>{const s=after('integrar-pr');for(const cmd of ['git status','git log --oneline','git diff','git diff --staged']){const r=E.apply(s,E.queryOperation(cmd));assert(!r.error);assert.deepEqual(r.state,s)}assert.deepEqual(E.apply(s,{type:'inspect',source:'remote',id:'C7'}).state,s);assert(E.apply(s,{type:'inspect',source:'local',id:'C7'}).error);assert.equal(E.queryOperation('git help'),null);assert.equal(E.queryOperation('git status; test'),null);assert.equal(E.queryOperation('git push origin main'),null);assert(E.apply(s,{type:'not-a-command'}).error)});
check('transferência e distractores realmente simulados',()=>{const a=after('transferir-push');assert.equal(a.remote.branches.main,'E2');const b=after('transferir-fetch');assert.equal(b.local.tracking['origin/main'],'R2');assert.equal(E.tip(b),'R1');for(const st of C.steps.filter(s=>s.type==='question'))for(const choice of st.question.options.filter(o=>o.op))E.assertState(E.apply(st.frames[0],choice.op).state)});
check('revisões não elevam a nota inicial; navegação, retomada, isolamento',()=>{
 const p=P.newProgress();assert(!P.canVisit(p,1));assert(P.canVisit(p,20,true));const t=P.newProgress();
 for(const s of C.steps){if(s.type==='actions'){while(P.runNext(p,s)){}assert(p.done[s.id]);}else if(s.type==='diagnostic')P.record(p,s,'a');else{const q=s.question,w=q.options.find(x=>x.id!==q.correct);P.record(p,s,w.id);P.record(p,s,q.correct);}}
 const st=P.stats(p);assert(st.finished);assert.equal(st.correct,0);assert.equal(st.revised,10);assert.equal(st.answered,10);assert.equal(P.stats(t).answered,0);
 const stage=step('clonar');P.replay(p,stage);assert.equal(p.runs.clonar,0);assert(p.done.clonar);assert(P.stats(p).finished);
 const raw=JSON.parse(JSON.stringify(p));raw.cursor=21;const safe=P.sanitize(raw);assert(P.stats(safe).finished);assert.equal(safe.cursor,21);
 assert.equal(P.sanitize({version:'invalid'}).cursor,0);assert.equal(P.record(p,step('historico'),'does-not-exist'),false);
});
check('estados básicos de merge e diff',()=>{assert.equal(E.mergeFile('a\nb\n','x\nb\n','a\ny\n').content,'x\ny\n');assert(!E.mergeFile('a\nb\n','x\nb\n','a\ny\n').conflict);assert(E.mergeFile('a\n','x\n','y\n').conflict);const b=after('clonar'),untracked=E.apply(b,{type:'edit',files:{'novo.txt':'x\n'}}).state;assert(E.status(untracked).find(x=>x.file==='novo.txt').untracked);assert.equal(E.repoDiff(untracked).length,0)});
check('páginas e escopo: um PDF, acessibilidade e notas estáticas',()=>{const html=fs.readFileSync(path.join(lesson,'index.html'),'utf8'),app=fs.readFileSync(path.join(lesson,'app.js'),'utf8'),ped=fs.readFileSync(path.join(lesson,'pedagogia.html'),'utf8'),cards=fs.readFileSync(path.join(lesson,'cartoes.html'),'utf8');assert(html.includes('Ambiente 100% fictício'));assert(!app.includes('eval('));assert(!app.includes('fetch('));assert(!app.includes('XMLHttpRequest'));assert(!app.includes('window.print('));assert.equal((app.match(/id="pdfButton"/g)||[]).length,1);assert(ped.includes('NP-00')&&ped.includes('NP-07'));C.refs.forEach(r=>assert(ped.includes(r.url)));C.questions.forEach(q=>assert(cards.includes(q.id)));});
async function pdfTests(){
 const lib=require(path.resolve(__dirname,'../lessons/aula-10-diagrama-de-classes/pdf-lib.min.js'));
 const p=P.newProgress();for(const s of C.steps){if(s.type==='actions'){while(P.runNext(p,s)){}}else if(s.type==='diagnostic')P.record(p,s,'a');else{const q=s.question;P.record(p,s,q.id==='Q1'||q.id==='Q8'?q.options.find(x=>x.id!==q.correct).id:q.correct);if(q.id==='Q1')P.record(p,s,q.correct)}}
 const st=P.stats(p);assert.equal(st.correct,8);assert.equal(st.revised,1);
 const target=process.argv[2];if(target)fs.mkdirSync(target,{recursive:true});
 for(const size of [0,3,30]){
  const names=['Aluno Fictício Um','João José de Araújo','Ana Vitória da Conceição'],members=Array.from({length:size},(_,i)=>({name:i===29?'Ana Maria Vitória da Conceição Gonçalves de Albuquerque Oliveira e Silva':names[i%names.length],matricula:'00000000.ITA'+String(9001+i)}));
  const bytes=await PDF.generate({version:C.VERSION,stats:st,members,generatedAt:new Date('2026-12-03T12:00:00Z')},lib);assert.equal(Buffer.from(bytes.slice(0,5)).toString(),'%PDF-');const doc=await lib.PDFDocument.load(bytes);doc.getPages().forEach(p=>{assert(Math.abs(p.getWidth()-595.28)<.1);assert(Math.abs(p.getHeight()-841.89)<.1)});if(target)fs.writeFileSync(path.join(target,'aula11-'+size+'.pdf'),bytes);console.log('PASS PDF',size,'identificados',doc.getPageCount(),'páginas');checks++;
 }assert.throws(()=>PDF.validMembers([{name:'Aluno Fictício',matricula:'inválida'}]));assert.throws(()=>PDF.validMembers([{name:'Ana Silva',matricula:'00000000.ITA9001'},{name:'João Silva',matricula:'00000000.ITA9001'}]));
 await assert.rejects(()=>PDF.generate({stats:P.stats(P.newProgress()),members:[]},lib),/Conclua/);checks++;
 console.log('TOTAL',checks,'grupos de testes PASS');
}
pdfTests().catch(e=>{console.error(e);process.exitCode=1});
