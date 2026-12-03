/* Comprovante único A4, produzido localmente. Licenciado com a dependência pdf-lib da Aula 10. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GitLabPdf=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=595.28,H=841.89,M=40,CW=W-2*M,FORMAT='PPI-GIT-FORMATIVO-1';
function validMembers(members){
 if(!Array.isArray(members)||members.length>30)throw Error('Número de participantes inválido.');
 const seen=new Set();
 for(const m of members){if(typeof m.name!=='string'||m.name.trim().length<3||m.name.length>120||!/[\p{L}]/u.test(m.name)||!/^[-\p{L}\p{M} .’']+$/u.test(m.name)||!/^\d{8}\.ITA\d{4}$/.test(m.matricula)||seen.has(m.matricula))throw Error('Identificação inválida ou repetida. Confira os participantes.');seen.add(m.matricula)}
 return true;
}
const fmt=n=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
async function generate(data,lib){
 if(!lib?.PDFDocument)throw Error('Gerador PDF não carregado. Recarregue a página e tente novamente.');
 const {stats,members=[]}=data;validMembers(members);
 if(!stats?.finished||stats.details?.length!==10||stats.answered!==10)throw Error('Conclua as 10 questões e o percurso antes de emitir o comprovante.');
 const {PDFDocument,StandardFonts,rgb}=lib,doc=await PDFDocument.create();
 doc.setTitle('PPI I - Aula 11 - Git e versionamento de código');doc.setAuthor('IFMA - PPI I');doc.setSubject(FORMAT);
 const font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold),mono=await doc.embedFont(StandardFonts.Courier);
 const ink=rgb(.10,.19,.15),muted=rgb(.31,.40,.34),green=rgb(.03,.34,.20),pale=rgb(.91,.97,.93),border=rgb(.70,.82,.74),red=rgb(.57,.17,.16),amber=rgb(.47,.32,.07),blue=rgb(.14,.35,.61);
 function normalize(value,face=font,strict=false){
   const v=String(value??'').normalize('NFC').replace(/\r\n?/g,'\n').replace(/\t/g,' ').replace(/→/g,' -> ').replace(/←/g,' <- ').replace(/−/g,'-').replace(/×/g,' x ').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/✓/g,'OK').replace(/✕/g,'X').replace(/\u00a0/g,' ').replace(/\u202f/g,' ');
   return Array.from(v).map(ch=>{if(ch==='\n')return ch;try{face.encodeText(ch);return ch}catch(e){if(strict)throw Error('Um nome contém caracteres que não cabem na fonte atual do PDF. Use a grafia compatível ou emita sem identificação.');return '?'}}).join('');
 }
 for(const m of members)normalize(m.name,bold,true);
 let page,y;
 function text(v,x,top,size=10,face=font,color=ink){page.drawText(normalize(v,face),{x,y:top-size,size,font:face,color})}
 function wrap(v,maxWidth,size,face){
   const out=[];for(const line of normalize(v,face).split('\n')){
     let current='';
     for(let word of line.split(/\s+/).filter(Boolean)){
       if(current&&face.widthOfTextAtSize(current+' '+word,size)<=maxWidth){current+=' '+word;continue}
       if(current){out.push(current);current=''}
       while(face.widthOfTextAtSize(word,size)>maxWidth){let n=word.length-1;while(n>0&&face.widthOfTextAtSize(word.slice(0,n),size)>maxWidth)n--;if(!n)throw Error('Conteúdo não cabe no PDF.');out.push(word.slice(0,n));word=word.slice(n)}
       current=word
     }
     out.push(current);
   }return out;
 }
 function nextPage(title){
   page=doc.addPage([W,H]);page.drawRectangle({x:0,y:H-6,width:W,height:6,color:green});
   text('IFMA  |  CAMPUS ITAPECURU-MIRIM  |  PPI I',M,H-24,10,bold,green);
   text(title,M,H-46,17,bold,ink);y=H-76;
 }
 function ensure(h){if(y-h<43)nextPage('Aula 11 - Git e versionamento | Continuação')}
 function line(v,size=10,face=font,color=ink,pad=4,maxWidth=CW,indent=0){
   const lines=wrap(v,maxWidth,size,face);
   for(const l of lines){ensure(size+4);text(l,M+indent,y,size,face,color);y-=size+4}
   y-=pad;
 }
 function fixed(v,size=9){const t=normalize(v,mono);if(mono.widthOfTextAtSize(t,size)>CW)throw Error('Campo estruturado muito longo.');ensure(size+6);text(t,M,y,size,mono,muted);y-=size+5}
 function heading(v){ensure(32);y-=5;text(v,M,y,13,bold,green);y-=21}
 function smallLabel(v,x,top){text(v,x,top,9,bold,green)}
 function bar(points,total,x,top,width){
   page.drawRectangle({x,y:top-5,width,height:5,color:rgb(.85,.90,.86)});
   if(points)page.drawRectangle({x,y:top-5,width:width*Math.min(1,points/total),height:5,color:green});
 }
 nextPage('Laboratório Vivo - Git e versionamento de código');
 line('Aula 11 | Desempenho formativo em ambiente fictício',12,bold,green);
 line('Comandos simulados. Este documento não comprova autoria, execução real de Git nem lançamento no SUAP.',9,font,muted);
 const dt=data.generatedAt instanceof Date?data.generatedAt:new Date(data.generatedAt||Date.now());
 const date=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(dt);
 fixed('FORMATO: '+FORMAT);fixed('VERSAO: '+String(data.version||'1.0.0'));fixed('EMITIDO_EM: '+date);fixed('TOTAL_QUESTOES: 10');
 ensure(100);
 page.drawRectangle({x:M,y:y-88,width:CW,height:88,color:pale,borderColor:border,borderWidth:1});
 smallLabel('RESULTADO NA PRIMEIRA RESPOSTA',M+14,y-12);
 text(fmt(stats.correct)+' / 10',M+14,y-31,27,bold,green);
 text(stats.answered+'/10 questões respondidas',M+14,y-65,10,bold);
 const rv=String(stats.revised);const x=M+CW*.64;
 smallLabel('CORRIGIDAS EM REVISÃO',x,y-12);
 text(rv,x,y-31,25,bold,blue);
 text('Revisões não somam pontos.',x,y-63,9,font,muted);
 y-=99;fixed('NOTA_FORMATIVA: '+stats.correct.toFixed(1));fixed('REVISOES_CORRETAS: '+stats.revised);
 heading('Identificação dos participantes');
 fixed('TOTAL_INTEGRANTES_IDENTIFICADOS: '+members.length);
 if(!members.length)line('Sem identificação — comprovante anônimo por opção do participante.',10,font,muted);
 members.forEach((m,i)=>{
   const names=wrap((i+1)+'. '+m.name,CW-20,11,bold),h=names.length*15+26;ensure(h+4);
   page.drawRectangle({x:M,y:y-h,width:CW,height:h,color:i%2?rgb(.97,.98,.97):pale,borderColor:border,borderWidth:.5});
   let top=y-6;for(const name of names){text(name,M+9,top,11,bold);top-=15}
   text('MATRICULA: '+m.matricula,M+9,top,9,mono);y-=h+5;
 });
 heading('Objetivos de aprendizagem');
 line('Contagens de itens relacionados. Uma questão pode contribuir para mais de um objetivo; não somar estas contagens como nota.',9,font,muted);
 for(const o of stats.objectives){
   const labels=wrap(o.id+' · '+o.title,CW-105,10,bold),h=Math.max(30,labels.length*14+14);ensure(h+3);
   labels.forEach((v,i)=>text(v,M,y-i*14,10,bold));
   const label=o.correct+'/'+o.total+' | rev. '+o.revised;text(label,W-M-font.widthOfTextAtSize(label,9),y,9,font,muted);
   bar(o.correct,o.total,M,y-h+7,CW);y-=h;
 }
 line('Reveja os tópicos com erros na primeira tentativa, explique com suas palavras e pratique em um ambiente real orientado pelo docente.',9,font,muted);
 nextPage('Previsões, resultados e revisão');
 line('Uma questão vale 1,0 ponto somente pela primeira resposta confirmada. Tentativas de revisão são registradas separadamente.',9,font,muted);
 for(const d of stats.details){
   const q=d.question,first=q.options.find(x=>x.id===d.first),last=q.options.find(x=>x.id===d.last),correct=q.options.find(x=>x.id===q.correct);
   if(!first||!correct)throw Error('Resposta ausente no comprovante.');
   const rows=[
    ['Enunciado: '+q.prompt,bold],
    ['Primeira previsão: '+first.label,font],
    ...(!d.correct?[['Referência: '+correct.label,font]]:[]),
    ...(d.attempts>1?[['Última revisão: '+last.label,font]]:[])
   ];
   const status=d.correct?'Correta na primeira':d.revised?'Corrigida após feedback':'Revisar conceito';
   const h=22+rows.reduce((n,[v,f])=>n+wrap(v,CW,9,f).length*13+3,0)+17;ensure(h);
   const bg=d.correct?pale:rgb(.98,.93,.90);
   page.drawRectangle({x:M,y:y-18,width:CW,height:18,color:bg});
   text(q.id+' | '+first.id.toUpperCase()+' | '+(d.correct?'1.0':'0.0'),M+5,y-2,9,mono,ink);
   const statusX=W-M-7-bold.widthOfTextAtSize(status,9);text(status,statusX,y-2,9,bold,d.correct?green:amber);
   y-=25;
   for(const [v,face] of rows)line(v,9,face,ink,3);
   line('Tentativas: '+d.attempts+' | '+q.oa.join(', '),8,font,muted,7);
 }
 const pages=doc.getPages();
 pages.forEach((p,i)=>{
   p.drawLine({start:{x:M,y:33},end:{x:W-M,y:33},color:border,thickness:.7});
   p.drawText('IFMA | PPI I | Aula 11 | Formativo e fictício',{x:M,y:19,size:8,font,color:muted});
   const n=(i+1)+' / '+pages.length;p.drawText(n,{x:W-M-font.widthOfTextAtSize(n,8),y:19,size:8,font,color:muted});
 });
 return doc.save({useObjectStreams:false});
}
return{generate,validMembers,FORMAT};
});
