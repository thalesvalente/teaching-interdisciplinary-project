/** PPI Final v1.1 — Google Apps Script, individual ou grupo. No secrets or personal data in source. */
const FINAL_HEADERS = Object.freeze({
  PPI_FINAL_ACESSOS:['MATRICULA','CODIGO_INDIVIDUAL'],
  PPI_FINAL_TENTATIVAS:['MATRICULA','TENTATIVA_ID','TRILHA','VERSAO','ACERTOS','NOTA','M1','M2','M3','M4','M5','RESPOSTAS_JSON','RECEBIDO_EM','RECIBO'],
  PPI_FINAL_MELHORES:['MATRICULA','MELHOR_EDA','MELHOR_MEMORIAS','NOTA_FINAL','TRILHA_MELHOR','TENTATIVA_MELHOR','TENTATIVAS','ATUALIZADO_EM']
});
const FINAL_ID_RE=/^[0-9]{8}\.ITA[0-9]{4}$/;
const FINAL_UUID_RE=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('PPI I — Avaliação Integradora').addMetaTag('viewport','width=device-width,initial-scale=1');}
function spreadsheet_(){
  const id=PropertiesService.getScriptProperties().getProperty('PPI_FINAL_SHEET_ID');
  if(!id)throw Error('Recebimento não configurado pelo professor.');
  return SpreadsheetApp.openById(id);
}
function sheet_(ss,name,create){
  let sh=ss.getSheetByName(name);
  if(!sh&&create){sh=ss.insertSheet(name);sh.getRange(1,1,1,FINAL_HEADERS[name].length).setValues([FINAL_HEADERS[name]]).setFontWeight('bold').setBackground('#075c39').setFontColor('#ffffff');sh.setFrozenRows(1);}
  if(!sh)throw Error('Recebimento ainda não preparado.');
  const row=sh.getRange(1,1,1,FINAL_HEADERS[name].length).getValues()[0];
  if(row.some((x,i)=>x!==FINAL_HEADERS[name][i]))throw Error('Estrutura incompatível; informe o professor.');
  return sh;
}
function prepararFinal_(){
  const ss=spreadsheet_();
  Object.keys(FINAL_HEADERS).forEach(n=>sheet_(ss,n,true));
  ss.getSheetByName('PPI_FINAL_ACESSOS').getRange('A:B').setNumberFormat('@');
  ss.getSheetByName('PPI_FINAL_TENTATIVAS').getRange('A:D').setNumberFormat('@');
  ss.getSheetByName('PPI_FINAL_TENTATIVAS').getRange('F:K').setNumberFormat('0.0');
  ss.getSheetByName('PPI_FINAL_MELHORES').getRange('A:A').setNumberFormat('@');
  ss.getSheetByName('PPI_FINAL_MELHORES').getRange('B:D').setNumberFormat('0.0');
  console.log('Estrutura preparada sem modificar as demais abas.');
}
/** Professor: preencha apenas as matrículas existentes, e execute esta função no editor. */
function gerarCodigosFinal_(){
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
    const s=sheet_(spreadsheet_(),'PPI_FINAL_ACESSOS',false),n=s.getLastRow()-1;
    if(n<1)throw Error('Preencha as matrículas na coluna A.');
    const rows=s.getRange(2,1,n,2).getValues(), seen=new Set();
    const normalized=rows.map(r=>String(r[0]||'').trim().toUpperCase());
    if(normalized.some(m=>!FINAL_ID_RE.test(m)||seen.has(m)||!seen.add(m)))throw Error('Matrícula vazia, inválida ou duplicada.');
    const out=rows.map((r,i)=>[normalized[i],String(r[1]||'').trim()||Utilities.getUuid().replace(/-/g,'').slice(0,20).toUpperCase()]);
    s.getRange(2,1,n,2).setValues(out);
    console.log('Códigos individuais preparados. Distribua exclusivamente ao próprio estudante.');
  }finally{lock.releaseLock();}
}
function rows_(sh,len){const n=sh.getLastRow()-1;return n>0?sh.getRange(2,1,n,len).getValues():[];}
function auth_(ss,matricula,codigo){
  const m=String(matricula||'').trim().toUpperCase(), c=String(codigo||'').trim().toUpperCase();
  if(!FINAL_ID_RE.test(m)||!/^[A-F0-9]{20}$/.test(c))throw Error('Matrícula ou código individual inválido.');
  const sh=sheet_(ss,'PPI_FINAL_ACESSOS',false);
  const matches=rows_(sh,2).filter(r=>String(r[0]).trim().toUpperCase()===m);
  if(matches.length!==1||String(matches[0][1]).trim().toUpperCase()!==c)throw Error('Matrícula ou código individual inválido.');
  return m;
}
function score_(track,answers){
  if(!Object.prototype.hasOwnProperty.call(BANCO.tracks,track)||!Array.isArray(answers)||answers.length!==20)throw Error('Tentativa incompleta ou trilha inválida.');
  const q=BANCO.tracks[track].questions,parts=[0,0,0,0,0];
  answers.forEach((a,i)=>{
    if(typeof a!=='string'||!q[i].options.some(o=>o.id===a))throw Error('Resposta inválida.');
    if(a===q[i].correct)parts[q[i].mission]+=0.5;
  });
  const grade=parts.reduce((a,b)=>a+b,0);return {grade,correct:grade*2,parts};
}
function summarize_(all,mat){
  const rows=all.filter(r=>r[0]===mat), by={eda:null,memorias:null};let best=null;
  for(const r of rows){
    const t=r[2],g=Number(r[5]);if(!(t in by)||!Number.isFinite(g))throw Error('Dados de tentativa inconsistentes.');
    if(by[t]===null||g>by[t])by[t]=g;
    if(!best||g>Number(best[5]))best=r;
  }
  return {best:best?Number(best[5]):null,bestTrack:best?best[2]:null,bestAttempt:best?best[1]:null,eda:by.eda,memorias:by.memorias,attempts:rows.length};
}
function verifyEnabled_(){if(PropertiesService.getScriptProperties().getProperty('PPI_FINAL_ENABLED')!=='true')throw Error('Recebimento ainda não habilitado pelo professor.');}
function consultarFinal(matricula,codigo){
  verifyEnabled_();const ss=spreadsheet_(),m=auth_(ss,matricula,codigo),sh=sheet_(ss,'PPI_FINAL_TENTATIVAS',false);
  return summarize_(rows_(sh,FINAL_HEADERS.PPI_FINAL_TENTATIVAS.length),m);
}
const FINAL_MAX_MEMBERS=30;
function authTeam_(ss,members){
  if(!Array.isArray(members)||members.length<1||members.length>FINAL_MAX_MEMBERS)throw Error('Informe de 1 a 30 integrantes distintos.');
  const mats=members.map(x=>{if(!x||typeof x!=='object')throw Error('Integrante inválido.');return auth_(ss,x.matricula,x.codigo);}).sort();
  if(new Set(mats).size!==mats.length)throw Error('Matrícula duplicada na equipe.');
  return mats;
}
function consultarFinalEquipe(members){
  verifyEnabled_();
  const ss=spreadsheet_(),mats=authTeam_(ss,members),sh=sheet_(ss,'PPI_FINAL_TENTATIVAS',false);
  // Other team members need not see anyone's prior individual grades.
  return {ok:true,members:mats,summary:mats.length===1?summarize_(rows_(sh,FINAL_HEADERS.PPI_FINAL_TENTATIVAS.length),mats[0]):null};
}
function registrarFinal(data){
  verifyEnabled_();
  if(!data||typeof data!=='object'||data.version!==BANCO.version||!FINAL_UUID_RE.test(String(data.id||'')))throw Error('Versão ou tentativa inválida.');
  const result=score_(data.track,data.answers),json=JSON.stringify(data.answers);
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
    const ss=spreadsheet_(),mats=authTeam_(ss,data.members===undefined?[{matricula:data.matricula,codigo:data.codigo}]:data.members);
    const sh=sheet_(ss,'PPI_FINAL_TENTATIVAS',false),summary=sheet_(ss,'PPI_FINAL_MELHORES',false);
    const all=rows_(sh,FINAL_HEADERS.PPI_FINAL_TENTATIVAS.length);
    const old=all.filter(r=>r[1]===data.id),existing=rows_(summary,FINAL_HEADERS.PPI_FINAL_MELHORES.length);
    const destinations=mats.map(m=>{const idx=[];existing.forEach((r,i)=>{if(r[0]===m)idx.push(i+2);});if(idx.length>1)throw Error('Resumo duplicado; informe o professor.');return idx[0]||null;});
    let group;
    if(old.length){
      if(JSON.stringify(old.map(r=>r[0]).sort())!==JSON.stringify(mats)||old.some(r=>r[2]!==data.track||r[3]!==data.version||r[11]!==json||Number(r[5])!==result.grade||!r[13]||r[13]!==old[0][13]))throw Error('ID de tentativa reutilizado com dados ou integrantes diferentes.');
      group=old;
    }else{
      const receipt='PF-'+Utilities.getUuid().replace(/-/g,'').toUpperCase(),received=new Date();
      group=mats.map(m=>[m,data.id,data.track,data.version,result.correct,result.grade,...result.parts,json,received,receipt]);
      // Single write for the complete roster. A retry repairs the summary without adding duplicate attempts.
      sh.getRange(sh.getLastRow()+1,1,group.length,FINAL_HEADERS.PPI_FINAL_TENTATIVAS.length).setValues(group);
      all.push(...group);
    }
    let next=summary.getLastRow()+1;
    const bests=mats.map(m=>summarize_(all,m));
    mats.forEach((m,i)=>{
      const b=bests[i],dst=destinations[i]||next++;
      summary.getRange(dst,1,1,8).setValues([[m,b.eda===null?'':b.eda,b.memorias===null?'':b.memorias,b.best,b.bestTrack,b.bestAttempt,b.attempts,new Date()]]);
    });
    SpreadsheetApp.flush();
    return {ok:true,id:data.id,members:mats,track:data.track,grade:result.grade,parts:result.parts,correct:result.correct,receipt:group[0][13],received:new Date(group[0][12]).toISOString(),...(mats.length===1?{matricula:mats[0],...bests[0]}:{})};
  }finally{lock.releaseLock();}
}
