/* Diagramas autorais da avaliação: modelos candidatos, sem feedback antes da confirmação. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.PPIModelDiagram=factory;})(typeof globalThis!=='undefined'?globalThis:this,function(q,choice){
'use strict';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const category=q.mission===2?'Entidade':q.mission===3?'Tabela':'Classe';
const i=q.options.findIndex(o=>o.id===choice),chosen=i>=0,n=Number(q.id.match(/(\d+)$/)?.[1]),eda=q.id.startsWith('EDA-');
if(n<9||n>20)return '';
const node=(title,fields=[],opt={})=>'<div class="md-node '+(opt.selected?'selected-model ':'')+(opt.object?'md-object ':'')+(opt.unknown?'md-unknown':'')+'"><span class="md-type">'+e(opt.type||category)+'</span><strong class="md-name">'+e(title)+'</strong>'+(fields.length?'<div class="md-fields">'+fields.map(f=>'<div class="'+(typeof f==='object'&&f.mark?'md-mark':'')+'">'+e(typeof f==='object'?f.text:f)+'</div>').join('')+'</div>':'')+(opt.op!==undefined?'<div class="md-ops">'+e(opt.op||'—')+'</div>':'')+'</div>';
const mark=text=>({text,mark:true});
const edge=(opts={})=>{
 const kind=opts.kind||'line',path=kind==='unknown'?'<path d="M0 18H90" stroke-dasharray="6 5"/>':kind==='filled'||kind==='empty'?'<path d="M21 18H90"/><polygon points="0,18 10.5,11 21,18 10.5,25" fill="'+(kind==='filled'?'currentColor':'white')+'"/>':kind==='triangle'?'<path d="M19 18H90"/><polygon points="0,18 19,9 19,27" fill="white"/>':kind==='arrow'?'<path d="M0 18H90 M11 11L0 18L11 25"/>':'<path d="M0 18H90"/>';
 return '<div class="md-edge '+(kind==='unknown'?'md-edge-unknown':'')+'">'+(opts.a||opts.b?'<div class="md-mults"><span>'+e(opts.a||'')+'</span><span>'+e(opts.b||'')+'</span></div>':'')+'<svg aria-hidden="true" viewBox="0 0 90 36" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'+path+'</svg>'+(opts.label?'<span class="md-linklabel">'+e(opts.label)+'</span>':'')+'</div>';
};
const row=(...xs)=>'<div class="md-row" style="--model-cols:'+xs.length+'">'+xs.join('')+'</div>';
const list=(...xs)=>'<div class="md-grid">'+xs.join('')+'</div>';
const note=x=>'<p class="md-note">'+e(x)+'</p>';
const type=eda?'EDA':'Memórias',linkFields=title=>['id'];
function model(){
 if(n===9||n===10){
  const d=q.diagram;return row(node(d.left,linkFields(d.left)),edge({a:'1',b:chosen?d.mult[i]:'?',kind:chosen?'line':'unknown'}),node(d.right,linkFields(d.right)))+note('Leia a quantidade de '+d.right+' que pode existir para cada '+d.left+'.');
 }
 if(n===11&&eda){
  const m=node('Matrícula',['id']),d=node('Disciplina',['id',...(i===1?[mark('nota')]:[])]);
  if(i===1)return row(m,edge({a:'0..*',b:'0..*'}),d)+note('A nota proposta fica na disciplina, não no vínculo.');
  if(i===2)return list(m,d,node('Campus',['id',mark('nota')],{selected:true}))+note('A nota proposta fica no Campus.');
  return row(m,edge({a:'1',b:chosen?'0..*':'?'}),node(chosen?'Desempenho':'Entidade ?',chosen?['matricula_id','disciplina_id',mark('nota')]:['Onde fica a nota?'],{selected:chosen,unknown:!chosen}),edge({a:chosen?'0..*':'?',b:'1'}),d);
 }
 if(n===11&&!eda){
  if(i===1)return row(node('Relato A',['REL01']),edge(),node('Tema',['T02 · cópia A']))+row(node('Relato B',['REL02']),edge(),node('Tema',['T02 · cópia B']))+note('Proposta com duplicação do cadastro.');
  if(i===2)return row(node('Relato',['id']),edge({a:'0..*',b:'1'}),node('Tema',['id']))+note('A proposta limita cada relato a um tema.');
  return row(node('Relato',['id']),edge({a:'1',b:chosen?'1..*':'?'}),node(chosen?'RelatoTema':'Entidade ?',chosen?[mark('relato_id'),mark('tema_id')]:['Vínculo a definir'],{selected:chosen,unknown:!chosen}),edge({a:chosen?'0..*':'?',b:'1'}),node('Tema',['id']));
 }
 if(n===12&&eda){
  const name=chosen?['Turma','Estudante','Disciplina'][i]:'Entidade ?';return row(node('AnoCurricular',['numero']),edge({a:'1',b:'0..*',kind:chosen?'line':'unknown'}),node(name,[mark('codigo'),mark('anoLetivo')],{selected:chosen,unknown:!chosen}))+note('A entidade proposta representa uma oferta num ano letivo.');
 }
 if(n===12&&!eda){
  const loc=['PontoMemoria','Relato','Fonte'];
  return list(...loc.map((x,j)=>node(x,['id',...(i===j?[mark('latitude'),mark('longitude')]:[])],{selected:i===j})))+note(chosen?'Os atributos foram colocados na entidade selecionada.':'Em qual entidade devem ficar as coordenadas?');
 }
 if(n===13){
  const a=eda?'ESTUDANTE':'PONTO_MEMORIA',b=eda?'MATRICULA':'RELATO',fk=eda?'estudante_id':'ponto_memoria_id';
  const candidate=i===0?fk:i===1?'id':i===2?(eda?'nome':'titulo'):'?';
  return row(node(a,['PK  id']),edge({kind:chosen?'arrow':'unknown',label:chosen?candidate+' → '+(i===2?'nome/título':'id'):'FK a definir'}),node(b,[i===1?mark('PK  id'):'PK  id',i===0?mark('FK  '+fk):fk,...(i===2?[mark(eda?'nome':'titulo')]:[])],{selected:chosen}))+note('A seta representa a referência da tabela dependente à chave de destino.');
 }
 if(n===14){
  const a=eda?'ESTUDANTE':'PONTO_MEMORIA',b=eda?'MATRICULA':'RELATO',missing=eda?'EST999':'P99',existing=eda?'EST001':'P01',bad=eda?'M008':'REL08',good=eda?'M009':'REL09';
  return row(node(a,['PK  '+existing,'Não cadastrado: '+missing]),edge({kind:'arrow',label:'FK → PK'}),node(b,[i===0?mark(bad+' → '+missing):bad+' → '+missing,i===1?mark(good+' → '+existing):good+' → '+existing,...(i===2?[mark('Todas as novas linhas')]:[])],{selected:chosen}))+note(chosen?'Registro indicado na proposta: '+(i===0?bad:i===1?good:'todos')+'.':'Compare as referências dos registros propostos.');
 }
 if(n===15){
  const table=eda?'DESEMPENHO':'RELATO_FONTE',left=eda?'matricula_id':'relato_id',right=eda?'disciplina_id':'fonte_id';
  const key=chosen?[left+' + '+right,right,'Sem unicidade'][i]:'?';
  return row(node(table,[left,right,...(eda?['nota']:[]),mark('UNIQUE: '+key)],{selected:chosen}),edge({kind:chosen?'line':'unknown',label:'protege'}),node('Registros',q.evidence.map(x=>x[1]),{type:'Dados do caso'}))+note('A restrição deve distinguir o par, sem bloquear referências reutilizadas.');
 }
 if(n===16){
  const field=eda?'nota':'latitude',table=eda?'DESEMPENHO':'PONTO_MEMORIA',range=eda?'0 a 10':'-90 a 90';
  return row(node(table,[mark(field+': '+(chosen?['Real/Decimal','Integer','String'][i]:'?')),mark('CHECK: '+(chosen?(i===0?range:'nenhum'):'?'))],{selected:chosen}),edge({kind:chosen?'line':'unknown',label:'teste de domínio'}),node('Valores de teste',eda?['7,5','-1','11']:['-3,15','91'],{type:'Dados'}));
 }
 if(n===17){
  const names=eda?['Curso','cu01: Curso','cu02: Curso']:['p01: PontoMemoria','PontoMemoria','Relato'];
  const objects=eda?[false,true,true]:[true,false,false];
  return list(...names.map((x,j)=>node(x,objects[j]?['id = '+(eda?(j===1?'CU01':'CU02'):'P01')]:['-id: String',x==='Relato'?'-titulo: String':'-nome: String'],{type:'UML',object:objects[j],selected:i===j})))+note(chosen?'Proposta: '+names[i]+'. Compare a notação UML.':'Compare o nome, os compartimentos e o sublinhado da notação UML.');
 }
 if(n===18||n===20){
  const d=q.diagram,kind=chosen?d.symbols[i]:'unknown';
  const fields=x=>x==='Campus'?['-id: String','-nome: String']:x==='Curso'?['-id: String','-nome: String']:x==='Relato'?['-id: String','-titulo: String']:x==='PontoMemoria'?['-id: String']:x==='Desempenho'?['-nota: Real']:x==='ResultadoEtapa'?['-bimestre: Integer','-nota: Real']:['-texto: String'];
  return row(node(d.left,fields(d.left),{op:'—'}),edge({kind,label:chosen?({line:'Associação',filled:'Composição',empty:'Agregação',triangle:'Generalização'}[kind]):'Relação ?'}),node(d.right,fields(d.right),{op:'—'}));
 }
 if(n===19){
  const classes=eda?['Matricula','Estudante','Campus']:['Relato','PontoMemoria','Comunidade'],op=eda?'+aceita(d: Disciplina): Boolean':'+podeExibir(m: Midia): Boolean';
  const criterion=eda?['','-id: String','-nome: String']:['','-latitude: Real','-nome: String'];
  return list(...classes.map((x,j)=>node(x,[j===1&&i===1&&eda?mark('-id: String'):'-id: String',...(j>0&&!(eda&&j===1)?[i===j?mark(criterion[j]):criterion[j]]:[])],{selected:i===j,op:i===0&&j===0?op:'—'})))+note(chosen?(i===0?'A operação foi posicionada na classe selecionada.':'Proposta: verificar usando somente '+criterion[i].split(':')[0].slice(1)+'. Nenhuma operação específica foi definida.'):'Em qual classe deve ficar a operação '+op+'?');
 }
 return '';
}
return '<div class="model-diagram" role="group" aria-label="'+e((chosen?'Modelo da alternativa selecionada':'Modelo inicial a completar')+' · '+type)+'">'+model()+'</div>';
});
