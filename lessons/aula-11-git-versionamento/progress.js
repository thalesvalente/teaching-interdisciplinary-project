/* Registro formativo local e revisões. Nenhum identificador pessoal é persistido. */
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./content.js'):root.GitLabContent);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.GitLabProgress=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(C){
'use strict';
const VERSION=C.VERSION, KEY='ppi-aula11-git-formativo-v1';
const byId=new Map(C.steps.map((s,i)=>[s.id,{s,i}]));
const questionById=new Map(C.questions.map(q=>[q.id,q]));
const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
function newProgress(){return{version:VERSION,cursor:0,done:{},runs:{},answers:{},diagnostic:null}}
function validOption(q,id){return q.options.some(o=>o.id===id)}
function firstIncomplete(p){const i=C.steps.findIndex(s=>!p.done[s.id]);return i===-1?C.steps.length:i}
function canVisit(p,i,teacher=false){return Number.isInteger(i)&&i>=0&&i<=C.steps.length&&(teacher||i<=firstIncomplete(p))}
function stats(p){
 const details=C.questions.map(q=>{
   const a=p.answers[q.id],first=a&&validOption(q,a.first)?a.first:null,last=a&&validOption(q,a.last)?a.last:null;
   return{question:q,first,last,attempts:first?a.attempts:0,correct:first===q.correct,revised:!!(first&&first!==q.correct&&a?.revisedCorrect)};
 });
 const answered=details.filter(d=>d.first!==null).length,correct=details.filter(d=>d.correct).length,revised=details.filter(d=>d.revised).length;
 return{answered,correct,revised,pending:C.questions.length-answered,completeSteps:C.steps.filter(s=>p.done[s.id]).length,totalSteps:C.steps.length,finished:firstIncomplete(p)===C.steps.length&&answered===C.questions.length,details,objectives:C.objectives.map(o=>({...o,answered:details.filter(d=>o.qs.includes(d.question.id)&&d.first).length,correct:details.filter(d=>o.qs.includes(d.question.id)&&d.correct).length,revised:details.filter(d=>o.qs.includes(d.question.id)&&d.revised).length,total:o.qs.length}))};
}
function sanitize(raw,teacher=false){
 const p=newProgress();if(!raw||raw.version!==VERSION)return p;
 if(raw.diagnostic&&validOption(C.diagnostic,raw.diagnostic))p.diagnostic=raw.diagnostic;
 if(p.diagnostic)p.done.inicio=true;
 for(const s of C.steps){
   if(s.type==='actions'){
     const v=own(raw.runs,s.id)?raw.runs[s.id]:0;
     const n=Number.isInteger(v)?Math.max(0,Math.min(v,s.actions.length)):0;
     p.runs[s.id]=n;
     if(n===s.actions.length||raw.done?.[s.id]===true)p.done[s.id]=true;
   }else if(s.type==='question'){
     const q=s.question,a=own(raw.answers,q.id)?raw.answers[q.id]:null;
     if(a&&validOption(q,a.first)&&validOption(q,a.last)&&Number.isSafeInteger(a.attempts)&&a.attempts>=1){
       p.answers[q.id]={first:a.first,last:a.last,attempts:Math.min(100000,a.attempts),revisedCorrect:a.first!==q.correct&&(a.revisedCorrect===true||a.last===q.correct&&a.attempts>1)};
       p.done[s.id]=true;
     }
   }
 }
 p.cursor=canVisit(p,raw.cursor,teacher)?raw.cursor:teacher?0:firstIncomplete(p);return p;
}
function record(p,step,choice){
 const q=step.question;
 if(!q||!validOption(q,choice))return false;
 if(step.type==='diagnostic'){p.diagnostic=choice;p.done[step.id]=true;return true}
 const a=p.answers[q.id];
 if(a){a.last=choice;a.attempts=Math.min(100000,a.attempts+1);if(a.first!==q.correct&&choice===q.correct)a.revisedCorrect=true}
 else p.answers[q.id]={first:choice,last:choice,attempts:1,revisedCorrect:false};
 p.done[step.id]=true;return true;
}
function runNext(p,step){
 if(step.type!=='actions')return false;
 const n=p.runs[step.id]||0;if(n>=step.actions.length)return false;
 p.runs[step.id]=n+1;if(n+1===step.actions.length)p.done[step.id]=true;return true;
}
function replay(p,step){
 if(step.type==='actions')p.runs[step.id]=0;
 /* Não apaga done ou primeira resposta: é uma repetição para aprender. */
}
function nextIncompleteMission(p){const i=firstIncomplete(p);return i<C.steps.length?C.steps[i].mission:7}
return{VERSION,KEY,newProgress,sanitize,firstIncomplete,canVisit,stats,record,runNext,replay,nextIncompleteMission,byId,questionById};
});
