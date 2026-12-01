/* Reproduz as verificações do conteúdo, estado, prova de nota e PDFs da Aula 10.
 * node tests/aula10-state-pdf.cjs [diretorio-de-evidencias]
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),lesson=path.join(root,'lessons/aula-10-diagrama-de-classes'),docs=path.join(root,'docs/aula10');
const out=path.resolve(process.argv[2]||path.join(root,'tmp/aula10-qa'));
fs.mkdirSync(out,{recursive:true});
require(path.join(lesson,'conteudo.js'));
const D=globalThis.PPI_A10,S=require(path.join(lesson,'estado.js'))(D),pdf=require(path.join(lesson,'pdf-report.js'))(require(path.join(lesson,'pdf-lib.min.js')));
const bank=JSON.parse(fs.readFileSync(path.join(docs,'gabarito-aula10-v10.json'),'utf8'));
const base=JSON.parse(fs.readFileSync(path.join(docs,'base-aula09.json'),'utf8'));
const clone=o=>JSON.parse(JSON.stringify(o));
let seq=0;
async function run(){
  assert.equal(D.version,bank.versao);assert.equal(D.activity,bank.atividade);assert.equal(D.missions.length,4);
  const state=S.fresh();
  let diagramCount=0;
  for(const [key,track] of Object.entries(D.tracks)){
    const t=state.tracks[key],keys=bank.chaves[key.toUpperCase()];
    assert.equal(track.study.length,4);assert.equal(track.questions.length,16);assert.equal(Object.keys(track.classes).length,8);
    assert.deepEqual(track.tables,base[key].tables);assert.equal(track.der,base[key].mermaid);
    const classOf=Object.fromEntries(Object.entries(track.classes).map(([name,c])=>[c.entity,name]));
    assert.deepEqual(Object.keys(classOf).sort(),Object.keys(base[key].tables).sort());
    assert.deepEqual(track.relations.map(r=>[r.a,r.b,r.aMult,r.bMult]),base[key].relations.map(([a,b,one,many])=>[classOf[a],classOf[b],'1',many==='0 a muitos'?'0..*':'1..*']));
    for(const [id,v] of Object.entries(track.views)){
      diagramCount++;assert.equal(v.id,id);assert(v.svg.includes('viewBox=')&&v.svg.includes('class="uml-svg"'));assert(v.mermaid.startsWith('classDiagram'));
      for(const name of v.classes)assert(v.svg.includes('data-class="'+name+'"'));
      for(const r of v.relations){
        if(r.kind==='generalization')assert(v.mermaid.includes(r.a+' <|-- '+r.b));else assert(v.mermaid.includes('"'+r.aMult+'"')&&v.mermaid.includes('"'+r.bMult+'"'));
      }
      assert(!v.svg.includes('<script')&&!v.svg.includes('foreignObject'));
    }
    assert.equal(track.views.evolution.kind,'evolved');
    for(let i=0;i<16;i++){
      const q=track.questions[i],r=t.questions[i],m=Math.floor(i/4);
      assert.equal(q.id,(key==='eda'?'EDA':'MEM')+'-Q'+String(i+1).padStart(2,'0'));
      assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.equal(q.guide.hints.length,2);
      assert.equal(keys['A10-'+q.id],S.optionId(q.correct));assert.notEqual(track.views[q.guide.view].kind,'evolved');
      for(const f of q.guide.focus){const [clazz,member]=f.split('.');assert(track.views[q.guide.view].classes.includes(clazz));if(member)assert(track.classes[clazz]?.members.some(x=>x.id===member));}
      for(const g of q.guide.tables){const entity=base[key].tables[g.entity],indexes=g.columns.map(c=>entity.columns.indexOf(c));assert(indexes.every(i=>i>=0));for(const row of g.rows)assert(entity.rows.some(x=>JSON.stringify(indexes.map(j=>x[j]))===JSON.stringify(row)));}
      assert.equal(new Set(r.order).size,4);assert.deepEqual(r.order.slice().sort(),[0,1,2,3]);
      if(i%4===0){assert.equal(S.submit(key,t,i,q.correct).accepted,false);t.studied[m]=track.study[m].steps.length;}
      const wrong=(q.correct+1)%4;assert.deepEqual(S.submit(key,t,i,wrong),{accepted:true,correct:false});assert.equal(r.hints,1);assert.equal(S.stats(key,t).done,i);
      assert.equal(S.submit(key,t,i,wrong).accepted,false);r.hints=2;
      assert.deepEqual(S.submit(key,t,i,q.correct),{accepted:true,correct:true});
      assert.equal(S.submit(key,t,i,q.correct).accepted,false);
      assert.equal(S.stats(key,t).grade,(i+1)*.625);assert.equal(S.stats(key,t).xp,(i+1)*6.25);
      if([0,2,6,12,15].includes(i)){
        const name=key+'-'+(i+1)+'-questoes.pdf',fixture=clone(t);
        const a='00000000.ITA'+String(++seq).padStart(4,'0'),b='00000000.ITA'+String(++seq).padStart(4,'0');
        fixture.enrollments=[{value:a.toLowerCase(),confirmation:a},{value:b,confirmation:b}];
        fixture.team='QA FICTÍCIA – '+key;fixture.requirement='Requisito de teste sem identificação real.';
        const payload=S.payload(key,fixture);assert.equal(payload.completed,i===15);assert.equal(payload.enrollments[0],a);
        const pdfBytes=await pdf.generate(payload);assert.equal(Buffer.from(pdfBytes).subarray(0,4).toString(),'%PDF');fs.writeFileSync(path.join(out,name),pdfBytes);
      }
    }
    assert.equal(S.stats(key,t).grade,10);assert.equal(S.stats(key,t).firstTry,0);assert.equal(S.stats(key,t).revisions,16);
    assert.equal(S.stats(key,t).hints,32);assert.deepEqual(S.stats(key,t).perMission,[4,4,4,4]);
    assert.throws(()=>S.payload(key,t),/matrículas/i);
    assert(!S.enrollmentCheck([{value:'123',confirmation:'123'}]).valid);
    assert(!S.enrollmentCheck([{value:'00000000.ITA0001',confirmation:'00000000.ITA0002'}]).valid);
    const a={value:'00000000.ita0001',confirmation:'00000000.ITA0001'};
    assert(S.enrollmentCheck([a]).valid);assert(!S.enrollmentCheck([a,a]).valid);
    assert.equal(S.stats(key,S.restore(clone(S.persisted(state))).tracks[key]).grade,10);
  }
  assert.equal(diagramCount,23);assert.equal(state.tracks.eda.questions.length,16);
  state.tracks.eda=S.freshTrack('eda');assert.equal(S.stats('eda',state.tracks.eda).grade,0);assert.equal(S.stats('memorias',state.tracks.memorias).grade,10);
  const bad=S.fresh();bad.tracks.eda.questions[0]={history:[99,1],order:[0,0,2,3],hints:99};bad.tracks.eda.enrollments=[{value:'incompleta',confirmation:'123'}];
  const restored=S.restore(bad);assert.equal(restored.tracks.eda.questions[0].history.length,0);assert.equal(restored.tracks.eda.questions[0].hints,2);
  assert.equal(S.persisted(restored).tracks.eda.enrollments[0].value,'');
  const portal=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(portal.includes('id="aula-09"')&&portal.includes('id="aula-10"'));
  const html=fs.readFileSync(path.join(lesson,'laboratorio.html'),'utf8');const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const m of html.matchAll(/(?:src|href)="\.\/([^"?]+\.(?:js|css))(?:\?[^"]*)?"/g))assert(fs.existsSync(path.join(lesson,m[1])));
  // A versão HTML 1.0 em cache não contém os seis atalhos introduzidos na revisão.
  const app=fs.readFileSync(path.join(lesson,'laboratorio.js'),'utf8');
  const immutable=html.match(/src="\.\/(laboratorio-r[0-9]+\.js)"/);
  assert(immutable,'HTML revisado requer JS com caminho versionado');
  assert.equal(fs.readFileSync(path.join(lesson,immutable[1]),'utf8'),app);
  for(const id of ['beginActivity','quickActivity','backActivity','quickMissions','quickReference','openReference']){
    assert(!app.includes("$('"+id+"').addEventListener"),'Controle opcional obrigatório em HTML legado: '+id);
    assert(app.includes("$('"+id+"')?.addEventListener"),'Atalho sem proteção de compatibilidade: '+id);
  }
  assert(ids.includes('initStatus')&&app.includes("if($('initStatus'))$('initStatus').hidden=true"));
  console.log('PASS: 32 questões, 23 diagramas, 16 pontuações por trilha, registros canônicos, validação, persistência e 10 PDFs gerados.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
