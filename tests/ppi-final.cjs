const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../lessons/avaliacao-final-ppi'),bank=JSON.parse(fs.readFileSync(path.join(root,'banco.json')));
const code=fs.readFileSync(path.join(root,'appscript/Code.gs'),'utf8'),banco=fs.readFileSync(path.join(root,'appscript/Banco.gs'),'utf8');
let ids=0,enabled='true',locks=0;const rows={PPI_FINAL_ACESSOS:[['MATRICULA','CODIGO_INDIVIDUAL'],['00000000.ITA0001','0123456789ABCDEF0123'],['00000000.ITA0002','123456789ABCDEF01234']],PPI_FINAL_TENTATIVAS:[['MATRICULA','TENTATIVA_ID','TRILHA','VERSAO','ACERTOS','NOTA','M1','M2','M3','M4','M5','RESPOSTAS_JSON','RECEBIDO_EM','RECIBO']],PPI_FINAL_MELHORES:[['MATRICULA','MELHOR_EDA','MELHOR_MEMORIAS','NOTA_FINAL','TRILHA_MELHOR','TENTATIVA_MELHOR','TENTATIVAS','ATUALIZADO_EM']]};const sh=n=>({getLastRow:()=>rows[n].length,getRange:(r,c,rr,cc)=>({getValues:()=>rows[n].slice(r-1,r-1+rr).map(a=>a.slice(c-1,c-1+cc)),setValues:(data)=>{for(let i=0;i<data.length;i++)rows[n][r-1+i]=data[i].slice();}})});
const ctx=vm.createContext({console,PropertiesService:{getScriptProperties:()=>({getProperty:k=>k==='PPI_FINAL_ENABLED'?enabled:'test-sheet'})},SpreadsheetApp:{openById:()=>({getSheetByName:n=>rows[n]?sh(n):null}),flush:()=>{}},LockService:{getScriptLock:()=>({waitLock:()=>locks++,releaseLock:()=>locks--})},Utilities:{getUuid:()=>('00000000-0000-4000-8000-'+(++ids).toString(16).padStart(12,'0'))}});
vm.runInContext(banco+'\n'+code,ctx);
const clone=x=>JSON.parse(JSON.stringify(x));const score=(t,a)=>clone(ctx.score_(t,a));
for(const [key,t] of Object.entries(bank.tracks)){assert.equal(t.questions.length,20);let s=new Set();t.questions.forEach((q,i)=>{assert.equal(q.mission,Math.floor(i/4));assert(!s.has(q.id));s.add(q.id);assert(q.options.every(o=>o.label&&o.effect));assert(q.options.some(o=>o.id===q.correct));assert(q.why&&q.evidence.length>=2);if(q.diagram)assert((q.diagram.mult||q.diagram.symbols).length===3)});assert.equal(score(key,t.questions.map(q=>q.correct)).grade,10);assert.equal(score(key,Array(20).fill('O2')).grade,0);assert.deepEqual(score(key,Array.from({length:20},(_,i)=>i<12?'O1':'O2')).parts,[2,2,2,0,0]);assert.throws(()=>score(key,['O1']));assert.throws(()=>score(key,Array(20).fill('O9')))}
const mk=(i,track,n,mat='00000000.ITA0001',codigo='0123456789ABCDEF0123')=>({id:'00000000-0000-4000-8000-'+String(i).padStart(12,'0'),version:bank.version,track,matricula:mat,codigo,answers:Array.from({length:20},(_,j)=>j<n?'O1':'O2')});
let a=ctx.registrarFinal(mk(1,'eda',12));assert.equal(a.grade,6);assert.equal(a.best,6);assert.equal(a.attempts,1);
a=ctx.registrarFinal(mk(2,'memorias',17));assert.equal(a.best,8.5);assert.equal(a.eda,6);assert.equal(a.memorias,8.5);
a=ctx.registrarFinal(mk(3,'eda',4));assert.equal(a.grade,2);assert.equal(a.best,8.5);
const same=ctx.registrarFinal(mk(3,'eda',4));assert.equal(same.receipt,a.receipt);assert.equal(same.attempts,3);assert.equal(rows.PPI_FINAL_TENTATIVAS.length,4);assert.equal(rows.PPI_FINAL_MELHORES.length,2);
assert.throws(()=>ctx.registrarFinal(mk(3,'eda',5)),/reutilizado/);assert.throws(()=>ctx.registrarFinal(mk(4,'eda',20,'00000000.ITA0001','0'.repeat(20))),/inválido/);
const b=ctx.registrarFinal(mk(4,'memorias',0,'00000000.ITA0002','123456789ABCDEF01234'));assert.equal(b.best,0);assert.equal(b.attempts,1);assert.equal(rows.PPI_FINAL_MELHORES.length,3);
assert.equal(ctx.consultarFinal('00000000.ITA0001','0123456789ABCDEF0123').best,8.5);
// Group: each enrolled member gets only this attempt's grade; older best remains individual.
const members=[{matricula:'00000000.ITA0001',codigo:'0123456789ABCDEF0123'},{matricula:'00000000.ITA0002',codigo:'123456789ABCDEF01234'}];
const teamReq={...mk(10,'eda',14),members};
let group=ctx.registrarFinal(teamReq);assert.equal(group.grade,7);assert.deepEqual(clone(group.members),members.map(x=>x.matricula));assert.equal(group.best,undefined);
assert.equal(ctx.consultarFinal(members[0].matricula,members[0].codigo).best,8.5);
assert.equal(ctx.consultarFinal(members[1].matricula,members[1].codigo).best,7);
let n=rows.PPI_FINAL_TENTATIVAS.length;assert.equal(ctx.registrarFinal({...teamReq,members:members.slice().reverse()}).receipt,group.receipt);assert.equal(rows.PPI_FINAL_TENTATIVAS.length,n);
assert.throws(()=>ctx.registrarFinal({...teamReq,members:[members[0]]}),/integrantes diferentes/);assert.equal(rows.PPI_FINAL_TENTATIVAS.length,n);
assert.throws(()=>ctx.registrarFinal({...mk(11,'memorias',18),members:[members[0],members[0]]}),/duplicada/);assert.equal(rows.PPI_FINAL_TENTATIVAS.length,n);
assert.throws(()=>ctx.registrarFinal({...mk(12,'memorias',18),members:[members[0],{...members[1],codigo:'A'.repeat(20)}]}),/inválido/);assert.equal(rows.PPI_FINAL_TENTATIVAS.length,n);
assert.equal(ctx.consultarFinalEquipe(members).summary,null);
const group2=ctx.registrarFinal({...mk(13,'memorias',19),members});assert.equal(group2.grade,9.5);assert.equal(ctx.consultarFinal(members[0].matricula,members[0].codigo).best,9.5);assert.equal(ctx.consultarFinal(members[1].matricula,members[1].codigo).best,9.5);
enabled='false';assert.throws(()=>ctx.registrarFinal(mk(5,'eda',20)),/habilitado/);assert.throws(()=>ctx.consultarFinal('00000000.ITA0001','0123456789ABCDEF0123'),/habilitado/);assert.equal(locks,0);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');const also=JSON.parse(html.match(/id="bank">([\s\S]*?)<\/script>/)[1]);assert.deepEqual(also,bank);
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'appscript/Index.html'),'utf8').match(/id="bank">([\s\S]*?)<\/script>/)[1]),bank);
console.log('PASS: 40 questões, 5 missões/trilha, 0–10, maior nota intertrilha, repetição, idempotência, isolamento de matrículas, grupos, duplicatas, composição fixa, recusa de credencial e modo desabilitado, bancos idênticos.');
const model=require(path.join(root,'model-diagrams.js'));
let modelCount=0;
for(const t of Object.values(bank.tracks))for(let i=0;i<20;i++){
 const q=t.questions[i],neutral=model(q);
 if(i<8){assert.equal(neutral,'');continue}
 modelCount++;assert(neutral.includes('Modelo inicial a completar'));
 const states=[neutral,...q.options.map(o=>model(q,o.id))];
 assert.equal(new Set(states).size,4,q.id);
 assert(states.every(h=>h.includes('md-node')&&!h.includes('undefined')),q.id);
}
assert.equal(modelCount,24);
for(const name of ['index.html','appscript/Index.html']){
 const h=fs.readFileSync(path.join(root,name),'utf8');
 assert.equal((h.match(/id="pdf"/g)||[]).length,1);assert(!h.includes('id="print"'));assert(h.includes('id="questionModel"'));assert(h.includes('id="jumpModel"'));assert(h.includes('+modelComparison(q,choice)+'));
}
console.log('PASS: 24 diagramas candidatos, 4 estados por questão, comparação após resposta e um botão PDF em ambos os HTMLs.');
