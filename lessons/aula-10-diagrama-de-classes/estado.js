/* Estado, pontuação e contrato de exportação do Laboratório Vivo A10. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.PPIA10State = factory(root.PPI_A10);
})(typeof globalThis === 'object' ? globalThis : this, function (data) {
  'use strict';
  const KEY = 'ppi-a10-lab-2026-v1';
  const POINTS = 10 / 16;
  const MAX_MEMBERS = 20;
  const ENROLLMENT = /^[0-9]{8}\.ITA[0-9]{4}$/;
  const ids = [0,1,2,3];
  const clampInt = (v, lo, hi) => Number.isInteger(v) ? Math.max(lo, Math.min(hi,v)) : lo;
  const text = (v, max) => typeof v === 'string' ? v.slice(0,max) : '';
  const canonical = v => typeof v === 'string' ? v.trim().toUpperCase() : '';
  const validEnrollment = v => ENROLLMENT.test(canonical(v));
  const emptyEnrollment = () => ({value:'',confirmation:''});
  const grade = (v, digits = 2) => Number(v).toLocaleString('pt-BR',{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false});
  const xp = n => Number(n*6.25).toLocaleString('pt-BR',{maximumFractionDigits:2});
  const optionId = i => 'O'+(i+1);
  function shuffle() {
    const a=ids.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function freshTrack(trackKey) {
    return {team:'',requirement:'',enrollments:[emptyEnrollment()],mission:0,phase:'study',
      studied:[0,0,0,0],current:[0,0,0,0],
      questions:data.tracks[trackKey].questions.map(()=>({order:shuffle(),history:[],hints:0})),
      ref:'uml',refView:'full',refTable:Object.keys(data.tracks[trackKey].tables)[0]};
  }
  function fresh() {
    return {version:data.version,track:'eda',tracks:{eda:freshTrack('eda'),memorias:freshTrack('memorias')}};
  }
  function restore(raw) {
    const state=fresh();
    if(!raw || raw.version!==data.version)return state;
    state.track=raw.track==='memorias'?'memorias':'eda';
    for(const [key,track] of Object.entries(data.tracks)){
      const src=raw.tracks?.[key],dst=state.tracks[key];
      if(!src || typeof src!=='object')continue;
      dst.team=text(src.team,70);dst.requirement=text(src.requirement,280);
      if(Array.isArray(src.enrollments)&&src.enrollments.length){
        dst.enrollments=src.enrollments.slice(0,MAX_MEMBERS).map(row=>({value:text(row?.value,30),confirmation:text(row?.confirmation,30)}));
      }
      dst.mission=clampInt(src.mission,0,3);
      dst.studied=track.study.map((s,i)=>clampInt(src.studied?.[i],0,s.steps.length));
      dst.current=ids.map(i=>clampInt(src.current?.[i],0,3));
      dst.phase=src.phase==='quiz'&&dst.studied[dst.mission]===track.study[dst.mission].steps.length?'quiz':'study';
      dst.questions.forEach((target,i)=>{
        const saved=src.questions?.[i],q=track.questions[i];
        if(!saved)return;
        if(Array.isArray(saved.order)&&saved.order.length===4&&new Set(saved.order).size===4&&saved.order.every(v=>ids.includes(v)))target.order=saved.order.slice();
        if(Array.isArray(saved.history)){
          for(const choice of saved.history.slice(0,4)){
            if(!ids.includes(choice)||target.history.includes(choice))break;
            target.history.push(choice);
            if(choice===q.correct)break;
          }
        }
        target.hints=clampInt(saved.hints,0,2);
      });
      dst.ref=['uml','objects','compare','rules'].includes(src.ref)?src.ref:'uml';
      if(Object.hasOwn(track.views,src.refView)&&track.views[src.refView].kind==='base')dst.refView=src.refView;
      if(Object.hasOwn(track.tables,src.refTable))dst.refTable=src.refTable;
    }
    return state;
  }
  function persisted(state) {
    // Só persista o formato de matrícula válido; entradas parciais/fora do formato são descartadas.
    return {...state,tracks:Object.fromEntries(Object.entries(state.tracks).map(([key,t])=>[key,{...t,
      enrollments:t.enrollments.map(r=>({value:validEnrollment(r.value)?canonical(r.value):'',confirmation:validEnrollment(r.confirmation)?canonical(r.confirmation):''}))}]))};
  }
  function enrollmentCheck(rows) {
    const count=new Map();
    for(const row of rows)if(validEnrollment(row.value)){const id=canonical(row.value);count.set(id,(count.get(id)||0)+1);}
    const results=rows.map(row=>{
      const id=canonical(row.value), confirmation=canonical(row.confirmation);
      const valueError=!id?'Informe a matrícula.':!validEnrollment(id)?'Use 8 algarismos, .ITA e 4 algarismos.':count.get(id)>1?'Matrícula repetida na equipe.':'';
      const confirmationError=!confirmation?'Repita a matrícula.':!validEnrollment(confirmation)?'Use o mesmo formato.':confirmation!==id?'Os valores são diferentes.':'';
      return {id,valueError,confirmationError,valid:!valueError&&!confirmationError};
    });
    return {valid:results.length>0&&results.every(r=>r.valid),ids:results.filter(r=>r.valid).map(r=>r.id),results};
  }
  function resolved(trackKey,trackState,i){return trackState.questions[i].history.includes(data.tracks[trackKey].questions[i].correct);}
  function stats(trackKey,t){
    const questions=data.tracks[trackKey].questions;
    const done=questions.reduce((sum,_,i)=>sum+(resolved(trackKey,t,i)?1:0),0);
    return {done,grade:done*POINTS,xp:done*6.25,firstTry:questions.reduce((s,q,i)=>s+(t.questions[i].history[0]===q.correct?1:0),0),
      revisions:questions.reduce((s,q,i)=>s+t.questions[i].history.filter(a=>a!==q.correct).length,0),
      hints:t.questions.reduce((s,q)=>s+q.hints,0),perMission:ids.map(m=>questions.slice(m*4,m*4+4).filter((_,i)=>resolved(trackKey,t,m*4+i)).length)};
  }
  function submit(trackKey,t,i,choice){
    const q=data.tracks[trackKey].questions[i],record=t.questions[i];
    if(!q||!ids.includes(choice)||resolved(trackKey,t,i)||record.history.includes(choice)||t.studied[Math.floor(i/4)]!==data.tracks[trackKey].study[Math.floor(i/4)].steps.length)return {accepted:false};
    record.history.push(choice);
    const correct=choice===q.correct;
    if(!correct)record.hints=Math.max(1,record.hints);
    return {accepted:true,correct};
  }
  function payload(trackKey,t){
    const enroll=enrollmentCheck(t.enrollments);
    if(!enroll.valid)throw Error('Valide todas as matrículas.');
    const track=data.tracks[trackKey],score=stats(trackKey,t),completed=score.done===16;
    return {version:data.version,track:trackKey,project:track.title,team:t.team.trim(),requirement:t.requirement.trim(),enrollments:enroll.ids,completed,score,
      answers:track.questions.map((q,i)=>{
        const r=t.questions[i],selected=r.history.length?r.history[r.history.length-1]:null,done=resolved(trackKey,t,i);
        return {id:'A10-'+q.id,selectedId:selected===null?null:optionId(selected),correctId:optionId(q.correct),points:done?POINTS:0,
          question:q.q,selected:selected===null?null:q.options[selected],correct:done?q.options[q.correct]:null,
          attempts:r.history.length,hints:r.hints,history:r.history.map(a=>optionId(a)+': '+q.options[a]).join(' | '),mission:data.missions[Math.floor(i/4)].short};
      }),evolution:completed?track.views.evolution.mermaid:''};
  }
  return {KEY,POINTS,MAX_MEMBERS,grade,xp,canonical,validEnrollment,emptyEnrollment,fresh,freshTrack,restore,persisted,enrollmentCheck,stats,resolved,submit,payload,optionId};
});
