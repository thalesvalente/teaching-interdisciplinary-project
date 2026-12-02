/* Um único comprovante A4; mesmos campos estruturados do extrator, identidade completa. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.PPIFinalPDF=factory(root.PDFLib);})(typeof globalThis!=='undefined'?globalThis:this,function(lib){
'use strict';
const WIDTH=595.28,HEIGHT=841.89,M=39,CW=WIDTH-2*M,FORMAT='PPI-FINAL-PDF-2';
const matOK=s=>/^[0-9]{8}\.ITA[0-9]{4}$/.test(s);
const nameOK=s=>typeof s==='string'&&s.trim().length>=3&&s.length<=120&&/^[\p{L}][\p{L}\p{M} .’'\-]+$/u.test(s.trim());
const fmt=n=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
async function generate(data){
 if(!lib)throw Error('Gerador PDF indisponível. Recarregue a página e tente novamente.');
 const {bank,attempt,best}=data,track=bank.tracks[attempt.track],members=attempt.members;
 if(!track||!Array.isArray(members)||members.length<1||members.length>30||members.some(m=>!matOK(m))||new Set(members).size!==members.length||members.some(m=>!nameOK(attempt.names?.[m]))||!Array.isArray(attempt.answers)||attempt.answers.length!==20)throw Error('Identifique todos os integrantes e conclua as vinte questões.');
 const answers=track.questions.map((q,i)=>{let answer=q.options.find(o=>o.id===attempt.answers[i]);if(!answer)throw Error('Resposta inválida.');return {q,answer,correct:q.options.find(o=>o.id===q.correct),points:answer.id===q.correct?0.5:0};});
 const grade=answers.reduce((n,a)=>n+a.points,0),parts=bank.missions.map((_,i)=>answers.filter(a=>a.q.mission===i).reduce((n,a)=>n+a.points,0));
 const {PDFDocument,StandardFonts,rgb}=lib,doc=await PDFDocument.create();
 doc.setTitle('PPI I - Avaliação integradora - comprovante');doc.setAuthor('IFMA - PPI I');doc.setSubject(FORMAT);
 const font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold),mono=await doc.embedFont(StandardFonts.Courier);
 const ink=rgb(.10,.19,.15),muted=rgb(.31,.38,.33),green=rgb(0,.30,.17),pale=rgb(.92,.97,.94),border=rgb(.73,.83,.78),red=rgb(.52,.17,.15);
 let page,y;
 function clean(value,face=font){const v=String(value??'').normalize('NFC').replace(/\r\n?/g,'\n').replace(/\t/g,' ').replace(/→/g,' -> ').replace(/←/g,' <- ').replace(/−/g,'-').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/✓/g,'OK').replace(/✕/g,'X').replace(/\u00a0/g,' ');return Array.from(v).map(ch=>{if(ch==='\n')return ch;try{face.encodeText(ch);return ch}catch{return '?'}}).join('');}
 function wrap(v,w,size,face){const out=[];for(const par of clean(v,face).split('\n')){let l='';for(let word of par.split(/\s+/).filter(Boolean)){if(l&&face.widthOfTextAtSize(l+' '+word,size)<=w){l+=' '+word;continue}if(l){out.push(l);l=''}while(face.widthOfTextAtSize(word,size)>w){let z=word.length-1;while(z>0&&face.widthOfTextAtSize(word.slice(0,z),size)>w)z--;if(!z)throw Error('Texto fora da área do PDF.');out.push(word.slice(0,z));word=word.slice(z)}l=word}out.push(l)}return out;}
 function text(v,x,top,size=10,face=font,color=ink){page.drawText(clean(v,face),{x,y:top-size,size,font:face,color});}
 function newPage(title){page=doc.addPage([WIDTH,HEIGHT]);page.drawRectangle({x:0,y:HEIGHT-7,width:WIDTH,height:7,color:green});text('IFMA  |  CAMPUS ITAPECURU-MIRIM  |  PPI I',M,HEIGHT-23,10,bold,green);text(title,M,HEIGHT-44,17,bold);y=HEIGHT-76;}
 function ensure(h){if(y-h<47)newPage('Comprovante de avaliação - continuação');}
 function para(v,size=10,face=font,color=ink,w=CW,indent=0){for(const l of wrap(v,w,size,face)){ensure(size+5);text(l,M+indent,y,size,face,color);y-=size+4}y-=4}
 function fixed(v,size=10,face=mono){const t=clean(v,face);if(face.widthOfTextAtSize(t,size)>CW)throw Error('Campo estruturado maior que a área do PDF.');ensure(size+5);text(t,M,y,size,face);y-=size+5}
 function heading(v){ensure(34);y-=5;text(v,M,y,12,bold,green);y-=20}
 newPage('Avaliação integradora - da evidência ao modelo');
 para(track.title,13,bold,green);
 para(attempt.receipt?'REGISTRO CONFIRMADO NA PLANILHA':'COMPROVANTE LOCAL - NÃO ENVIADO À PLANILHA',10,bold,attempt.receipt?green:muted);
 fixed('FORMATO_PDF: '+FORMAT);fixed('VERSAO: '+bank.version);fixed('TRILHA: '+attempt.track.toUpperCase());fixed('TENTATIVA: '+attempt.id,9);
 fixed('RECIBO: '+(attempt.receipt?.receipt||'SEM_REGISTRO'),9);
 ensure(100);page.drawRectangle({x:M,y:y-86,width:CW,height:86,color:pale,borderColor:border,borderWidth:1});
 text('NOTA DA TENTATIVA',M+13,y-10,10,bold,green);
 text(fmt(grade)+' / 10',M+13,y-26,26,bold,green);
 text('ACERTOS: '+grade*2+'/20',M+13,y-62,10,mono);
 const xp=String(grade*10)+' XP';text(xp,WIDTH-M-13-bold.widthOfTextAtSize(xp,14),y-26,14,bold,green);
 y-=98;fixed('NOTA_TENTATIVA: '+grade.toFixed(1));
 if(members.length===1&&best!==null&&best!==undefined)para('Melhor nota individual: '+fmt(best)+(attempt.receipt?' (no momento do registro).':' (neste navegador).'),10,bold);
 else para('A nota desta tentativa vale para todos os integrantes. A maior nota de cada matrícula é consolidada individualmente.',10,font,muted);
 heading('Identificação dos integrantes');fixed('TOTAL_INTEGRANTES: '+members.length);
 members.forEach((m,i)=>{let name=attempt.names[m].trim();let lines=wrap((i+1)+'. '+name,CW-16,11,bold),h=lines.length*15+23;ensure(h+5);page.drawRectangle({x:M,y:y-h,width:CW,height:h,color:i%2?rgb(.97,.98,.97):pale,borderColor:border,borderWidth:.55});let top=y-6;for(const l of lines){text(l,M+8,top,11,bold);top-=15}text('MATRICULA: '+m,M+8,top,9,mono);y-=h+5;});
 heading('Desempenho por missão');
 bank.missions.forEach((m,i)=>{ensure(34);const labels=wrap((i+1)+'. '+m,CW-106,10,bold);const h=Math.max(30,labels.length*14+13);ensure(h);labels.forEach((v,j)=>text(v,M,y-j*14,10,bold));const point=fmt(parts[i])+' / 2,0';text(point,WIDTH-M-font.widthOfTextAtSize(point,10),y,10,bold,green);page.drawRectangle({x:M,y:y-h+6,width:CW,height:4,color:rgb(.88,.92,.89)});if(parts[i])page.drawRectangle({x:M,y:y-h+6,width:CW*parts[i]/2,height:4,color:green});y-=h;});
 para('A primeira resposta confirmada em cada questão vale 0,5 ponto quando correta. Novas tentativas são permitidas; apenas a maior nota por matrícula prevalece.',9,font,muted);
 newPage('Respostas e conferência');
 para('Identificador, resposta selecionada e pontos permitem a conferência automática com o gabarito. Os nomes foram declarados no cadastro; não são verificados pela planilha.',9,font,muted);
 answers.forEach(a=>{
   const partsText=[['Questão: '+a.q.prompt,bold],['Resposta: '+a.answer.label,font],...(a.points===0?[['Referência: '+a.correct.label,font]]:[])];
   const h=24+partsText.reduce((n,[v,f])=>n+wrap(v,CW,9,f).length*13+4,0)+7;
   ensure(h);page.drawRectangle({x:M,y:y-18,width:CW,height:18,color:a.points?pale:rgb(.98,.94,.93)});
   fixed(a.q.id+' | '+a.answer.id+' | '+a.points.toFixed(1),9,mono);
   y-=6;partsText.forEach(([v,f])=>para(v,9,f));y-=3;
 });
 const pages=doc.getPages();pages.forEach((p,i)=>{p.drawLine({start:{x:M,y:33},end:{x:WIDTH-M,y:33},color:border,thickness:.6});p.drawText('PPI I - Avaliação integradora | '+FORMAT,{x:M,y:19,size:8,font,color:muted});const lab=(i+1)+' / '+pages.length;p.drawText(lab,{x:WIDTH-M-font.widthOfTextAtSize(lab,8),y:19,size:8,font,color:muted});});
 return doc.save({useObjectStreams:false});
}
return {generate,FORMAT,nameOK};
});
