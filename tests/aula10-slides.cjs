/* Validação estática do contrato pedagógico: node tests/aula10-slides.cjs */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'lessons/aula-10-diagrama-de-classes');
require(path.join(dir,'conteudo.js'));const C=globalThis.PPI_A10;
const html=fs.readFileSync(path.join(dir,'slides.html'),'utf8');
const d=JSON.parse(html.match(/id="dataset">([\s\S]*?)<\/script>/)[1]);
assert.equal(d.version,C.version);assert.deepEqual(d.missions,C.missions);assert.deepEqual(d.relationshipExamples,C.relationshipExamples);assert.equal(d.relationshipDecision,C.relationshipDecision);
let views=0,steps=0;
for(const [k,track] of Object.entries(C.tracks)){
 const s=d.tracks[k];for(const f of ['title','classes','tables','study','rules','scenario'])assert.deepEqual(s[f],track[f],k+' '+f);
 const expected=Object.fromEntries(Object.entries(track.views).filter(([,v])=>v.kind!=='evolved'));assert.deepEqual(s.views,expected);
 assert.equal(s.questions,undefined);assert.equal(s.solution,undefined);assert.equal(s.evolvedClasses,undefined);
 views+=Object.keys(s.views).length;steps+=s.study.reduce((n,x)=>n+x.steps.length,0);
}
assert.equal(views,21);assert.equal(steps,18);
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
assert.equal((script.match(/\{phase:'(?:Abertura|Missão [1-4]|Fechamento)'/g)||[]).length,31);
for(let i=0;i<4;i++)assert(script.includes('body:()=>bridge('+i+')'));
assert(html.includes('laboratorio.html?rev=112'));assert(!/<script\s+src=/.test(html));assert(!/<link\s+[^>]*rel=["']stylesheet/.test(html));
assert(script.includes("KEY='ppi-a10-slides-v1'"));assert(!script.includes('PPI-A10-PDF'));
for(const marker of ["relationshipDetail('association')","relationshipDetail('aggregation')","relationshipDetail('composition')","id:'rel-assoc'","id:'rel-agreg'","id:'rel-comp'","data-relcase","layoutRev:2"])assert(script.includes(marker),marker);
const portal=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(portal.includes('aula-10-diagrama-de-classes/slides.html')&&portal.includes('aula-10-diagrama-de-classes/laboratorio.html'));
console.log('PASS: 31 slides, 21 recortes canônicos, 18 passos, 4 missões; sem gabarito, solução evoluída ou dependência remota.');
