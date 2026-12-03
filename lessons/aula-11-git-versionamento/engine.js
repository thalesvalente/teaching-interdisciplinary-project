/* Git Lab — modelo determinístico, exclusivamente em memória; não executa Git nem shell. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.GitLabEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const VERSION='PPI-GIT-1.0';
  const copy=x=>JSON.parse(JSON.stringify(x));
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const value=(tree,k)=>own(tree,k)?tree[k]:null;
  const keys=(...trees)=>[...new Set(trees.flatMap(t=>Object.keys(t||{})))].sort();
  const eq=(a,b)=>keys(a,b).every(k=>value(a,k)===value(b,k));
  const FS='index.html', README='README.md';
  const title=(t,body='')=>['<!doctype html>','<html lang="pt-BR">','<body>','  <h1>'+t+'</h1>',...(body?['  '+body]:[]),'</body>','</html>'].join('\n')+'\n';
  const changeTitle=(text,t)=>text.replace(/<h1>[^<]*<\/h1>/,'<h1>'+t+'</h1>');
  function setFile(tree,file,content){if(content===null)delete tree[file];else tree[file]=String(content)}
  function append(set,id){if(!set.includes(id))set.push(id)}
  function demand(ok,msg){if(!ok)throw new Error(msg)}
  function getCommit(s,id){const c=s.commits[id];demand(c,'Commit indisponível neste exemplo.');return c}
  function createCommit(s,meta,parents,tree){
    demand(meta&&/^[A-Z][0-9]+$/.test(meta.id),'ID ilustrativo de commit obrigatório.');
    demand(!own(s.commits,meta.id),'Commit já existe neste cenário.');
    parents.forEach(id=>getCommit(s,id));
    const node={id:meta.id,hash:meta.hash||meta.id.toLowerCase().padEnd(7,'0'),message:meta.message,author:meta.author||'Ana (fictícia)',parents:[...parents],tree:copy(tree),lane:meta.lane||0};
    s.commits[node.id]=node;s.order.push(node.id);return node.id;
  }
  function ancestors(s,id){
    const set=new Set(),walk=x=>{if(!x||set.has(x))return;set.add(x);getCommit(s,x).parents.forEach(walk)};
    walk(id);return s.order.filter(x=>set.has(x));
  }
  function isAncestor(s,ancestor,descendant){return !!ancestor&&!!descendant&&ancestors(s,descendant).includes(ancestor)}
  function commonAncestor(s,a,b){
    const aa=new Set(ancestors(s,a)),bb=new Set(ancestors(s,b));
    const common=s.order.filter(x=>aa.has(x)&&bb.has(x));
    demand(common.length,'Históricos sem ancestral comum (fora deste laboratório).');
    return common[common.length-1];
  }
  const tip=s=>s.local?s.local.branches[s.local.head]:null;
  const headTree=s=>tip(s)?s.commits[tip(s)].tree:{};
  const workingClean=s=>s.local&&!s.local.merge&&eq(s.local.working,s.local.index)&&eq(s.local.index,headTree(s));
  function world(project,scope,initialTree,meta){
    const s={version:VERSION,project,scope,commits:{},order:[],local:null,remote:{branches:{},known:[]},peer:null,pr:null,drafts:[]};
    const c=createCommit(s,meta,[],initialTree);s.remote.branches.main=c;append(s.remote.known,c);return s;
  }
  function localFromRemote(s){
    const main=s.remote.branches.main;demand(main,'O repositório remoto não contém main.');
    s.local={actor:'Ana',head:'main',branches:{main},tracking:Object.fromEntries(Object.entries(s.remote.branches).map(([name,id])=>['origin/'+name,id])),known:[...s.remote.known],working:copy(s.commits[main].tree),index:copy(s.commits[main].tree),merge:null,upstream:{main:'origin/main'}};
  }
  function requireLocal(s){demand(s.local,'Ainda não há repositório no computador. Execute a clonagem fictícia.');return s.local}
  function snapshot(s,id){return copy(getCommit(s,id).tree)}
  function status(s){
    const l=requireLocal(s),h=headTree(s);
    return keys(h,l.index,l.working,l.merge?.conflicts).map(file=>{
      const conflict=l.merge?.conflicts?.[file];
      if(conflict&&!conflict.staged)return{file,staged:false,dirty:false,untracked:false,conflict:true,edited:conflict.edited,label:conflict.edited?'Resolução editada (falta add)':'Conflito não resolvido'};
      const staged=value(h,file)!==value(l.index,file),dirty=value(l.index,file)!==value(l.working,file);
      const untracked=value(h,file)===null&&value(l.index,file)===null&&value(l.working,file)!==null;
      let label=staged&&dirty?'Preparado + nova edição':staged?'Alteração preparada':untracked?'Não rastreado':dirty?'Modificado':conflict?.staged?'Resolução preparada':'Sem alteração';
      if(conflict?.staged)label='Resolução preparada';
      return{file,staged,dirty,untracked,conflict:false,edited:false,label};
    });
  }
  function statusText(s){
    const l=requireLocal(s),rows=status(s),out=['On branch '+l.head];
    const tr=l.upstream[l.head],rt=l.tracking[tr];
    if(rt){
      const h=tip(s),a=ancestors(s,h),b=ancestors(s,rt),ahead=a.filter(x=>!b.includes(x)).length,behind=b.filter(x=>!a.includes(x)).length;
      out.push(ahead||behind?'Em relação a '+tr+': '+ahead+' à frente, '+behind+' atrás (última informação local).':'Your branch is up to date with '+tr+'.');
    }
    if(l.merge)out.push('Merge em andamento; resolva e prepare os arquivos antes do commit.');
    const a=rows.filter(r=>r.staged),b=rows.filter(r=>r.dirty&&!r.untracked),u=rows.filter(r=>r.untracked),c=rows.filter(r=>r.conflict);
    if(a.length)out.push('','Changes to be committed:',...a.map(r=>'  '+r.file+' — '+r.label));
    if(b.length)out.push('','Changes not staged for commit:',...b.map(r=>'  modified: '+r.file));
    if(u.length)out.push('','Untracked files:',...u.map(r=>'  '+r.file));
    if(c.length)out.push('','Unmerged paths:',...c.map(r=>'  both modified: '+r.file));
    if(!a.length&&!b.length&&!u.length&&!c.length&&!l.merge)out.push('nothing to commit, working tree clean');
    return out.join('\n');
  }
  function split(t){return t===null?[]:String(t).replace(/\n$/,'').split('\n')}
  /* Comparação de linhas para os pequenos arquivos didáticos. */
  function diffLines(oldText,newText){
    const a=split(oldText),b=split(newText),dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
    for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=a[i]===b[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
    const rows=[];let i=0,j=0;
    while(i<a.length||j<b.length){
      if(i<a.length&&j<b.length&&a[i]===b[j]){rows.push({kind:'same',text:a[i++]});j++}
      else if(i<a.length&&(j===b.length||dp[i+1][j]>=dp[i][j+1]))rows.push({kind:'del',text:a[i++]});
      else rows.push({kind:'add',text:b[j++]});
    }return rows;
  }
  function diffTrees(a,b,ignore=[]){return keys(a,b).filter(f=>!ignore.includes(f)&&value(a,f)!==value(b,f)).map(file=>({file,lines:diffLines(value(a,file),value(b,file))}))}
  function repoDiff(s,staged=false){
    const l=requireLocal(s),pending=Object.entries(l.merge?.conflicts||{}).filter(([,c])=>!c.staged),ignore=pending.map(([f])=>f);
    const untracked=staged?[]:status(s).filter(r=>r.untracked).map(r=>r.file);
    const normal=staged?diffTrees(headTree(s),l.index,ignore):diffTrees(l.index,l.working,[...ignore,...untracked]);
    // Entradas não mescladas não são snapshots normais do índice.
    // Mostrar a comparação didática com a versão de Ana, sem inventar um diff normal.
    const unresolved=pending.map(([file,c])=>({file,unmerged:true,staged,lines:staged?[]:diffLines(c.ours,value(l.working,file))}));
    return [...normal,...unresolved];
  }
  function formatDiff(d){return d.length?d.map(x=>x.unmerged&&x.staged?'* Unmerged path '+x.file:(x.unmerged?'Unmerged path '+x.file+' (comparação didática com nossa versão)\n':'')+'--- '+x.file+'\n+++ '+x.file+'\n'+x.lines.map(r=>(r.kind==='add'?'+':r.kind==='del'?'-':' ')+r.text).join('\n')).join('\n\n'):'(Nenhuma diferença nesta comparação.)'}
  function logText(s){const id=tip(s);demand(id,'Não há commits locais.');return ancestors(s,id).reverse().map(x=>{const c=s.commits[x];return c.hash+(x===id?' (HEAD -> '+s.local.head+')':'')+' '+c.message+' ['+x+']'}).join('\n')}
  function fetchAll(s){
    const l=requireLocal(s),updates=[];
    for(const [b,id] of Object.entries(s.remote.branches)){
      for(const q of ancestors(s,id))append(l.known,q);
      const ref='origin/'+b,old=l.tracking[ref];
      l.tracking[ref]=id;if(old!==id)updates.push((old||'(nova)')+' -> '+id+'  '+ref);
    }
    return updates;
  }
  function checkClean(s){demand(workingClean(s),'Neste cenário guiado a área de trabalho e o índice precisam estar limpos. Preserve suas alterações antes de integrar ou trocar de branch.')}
  function checkout(s,id){const l=requireLocal(s);l.working=snapshot(s,id);l.index=snapshot(s,id)}
  function mergeFile(base,ours,theirs){
    if(ours===theirs)return{content:ours,conflict:false};
    if(ours===base)return{content:theirs,conflict:false};
    if(theirs===base)return{content:ours,conflict:false};
    const b=split(base),o=split(ours),t=split(theirs);
    /* Esta simulação abrange o caso didático de linhas correspondentes,
       não implementa o algoritmo geral do Git. */
    if(base!==null&&ours!==null&&theirs!==null&&b.length===o.length&&b.length===t.length){
      const lines=[];let conflict=false;
      for(let i=0;i<b.length;i++){
        if(o[i]===t[i])lines.push(o[i]);else if(o[i]===b[i])lines.push(t[i]);else if(t[i]===b[i])lines.push(o[i]);
        else{conflict=true;lines.push('<<<<<<< HEAD',o[i],'=======',t[i],'>>>>>>> origin/main')}
      }return{content:lines.join('\n')+'\n',conflict};
    }
    return{content:['<<<<<<< HEAD',...o,'=======',...t,'>>>>>>> origin/main'].join('\n')+'\n',conflict:true};
  }
  function mergeThree(s,ours,theirs){
    const base=commonAncestor(s,ours,theirs),b=s.commits[base].tree,o=s.commits[ours].tree,t=s.commits[theirs].tree,tree={},working={},conflicts={};
    for(const f of keys(b,o,t)){
      const x=mergeFile(value(b,f),value(o,f),value(t,f));
      setFile(working,f,x.content);
      if(x.conflict)conflicts[f]={base:value(b,f),ours:value(o,f),theirs:value(t,f),edited:false,staged:false};
      else setFile(tree,f,x.content);
    }
    return{base,index:tree,working,conflicts};
  }
  function prState(s){
    if(!s.pr)return null;
    const p=s.pr,b=s.remote.branches[p.base],h=s.remote.branches[p.head];
    if(p.merged)return{...p,baseTip:b,headTip:h,status:'merged',conflicts:[]};
    if(!b||!h)return{...p,status:'missing',conflicts:[]};
    let conflicts=[];
    if(!isAncestor(s,b,h)&&!isAncestor(s,h,b))conflicts=Object.keys(mergeThree(s,b,h).conflicts);
    return{...p,baseTip:b,headTip:h,status:conflicts.length?'conflict':p.approved&&p.reviewedHead===h?'approved':'review',conflicts};
  }
  function apply(before,op){
    const s=copy(before);let out='',error=false,notice='',transport=null,view=null;
    try{
      switch(op.type){
        case 'clone':{
          demand(!s.local,'Já existe uma cópia local neste cenário.');
          localFromRemote(s);out='Cloning into \'mapa-memorias\'...\nReceiving objects... done.\nCópia local e origin configurados (simulação).';transport='download';notice='A pasta e o histórico foram criados no computador. As duas main apontam para '+tip(s)+'.';break;
        }
        case 'edit':{
          const l=requireLocal(s);demand(!l.merge,'Resolva o conflito pelo editor guiado.');
          for(const [f,v] of Object.entries(op.files))setFile(l.working,f,v);
          out='Editor simulado: '+Object.keys(op.files).join(', ')+' salvo(s).';notice=op.notice||'Apenas os arquivos da área de trabalho mudaram; o índice e os commits permanecem iguais.';break;
        }
        case 'status':out=statusText(s);notice='Consulta: nenhum arquivo, commit ou ponteiro foi alterado.';break;
        case 'add':{
          const l=requireLocal(s),files=op.files||[];
          demand(files.length,'Selecione um arquivo para preparar.');
          for(const f of files){
            const c=l.merge?.conflicts?.[f];
            if(c){demand(c.edited,'No laboratório, edite a resolução antes de preparar o arquivo.');c.staged=true;}
            setFile(l.index,f,value(l.working,f));
          }
          out='(sem saída no terminal: preparação concluída)';notice=l.merge?'A resolução foi preparada. Ainda é preciso concluir o merge com um commit.':'O índice recebeu a versão atual de '+files.join(', ')+'. A área de trabalho continua no mesmo lugar.';break;
        }
        case 'diff':case 'diffStaged':{
          const staged=op.type==='diffStaged',d=repoDiff(s,staged);out=formatDiff(d);view={kind:'diff',staged,files:d};notice=staged?'Comparação entre o último commit (HEAD) e o índice.':'Comparação entre o índice e a área de trabalho.';break;
        }
        case 'commit':{
          const l=requireLocal(s),parent=tip(s);
          if(l.merge)demand(Object.values(l.merge.conflicts).every(c=>c.staged),'Há arquivos em conflito ainda não preparados.');
          else demand(!eq(headTree(s),l.index),'Nada preparado para commit. Use git add no arquivo desejado.');
          const parents=[parent,...(l.merge?[l.merge.target]:[])];
          const id=createCommit(s,op.meta,parents,l.index);append(l.known,id);l.branches[l.head]=id;l.merge=null;
          out='['+l.head+' '+s.commits[id].hash+'] '+s.commits[id].message+'\nNovo commit local: '+id+'.';notice='A branch local '+l.head+' avançou para '+id+'. O GitHub não foi alterado.';view={kind:'commit',source:'local',id};break;
        }
        case 'log':out=logText(s);notice='git log mostra o histórico alcançável a partir da branch atual.';break;
        case 'checkpoint':{
          const l=requireLocal(s);
          demand(!l.merge,'Conclua a resolução antes de trocar de cenário.');
          const draft={id:'rascunho-'+(s.drafts.length+1),base:tip(s),working:copy(l.working),index:copy(l.index)};
          s.drafts.push(draft);checkout(s,tip(s));
          out='Checkpoint didático selecionado (não é um comando Git).\nRascunho anterior preservado na simulação.';notice='Abrimos uma cópia limpa de '+tip(s)+' para o próximo exercício. Edições não registradas continuam no rascunho; não foram publicadas.';break;
        }
        case 'push':{
          const l=requireLocal(s),b=op.branch||l.head;demand(own(l.branches,b),'Branch local inexistente.');
          const h=l.branches[b],r=s.remote.branches[b];
          demand(!r||isAncestor(s,r,h),'! [rejected] '+b+' -> '+b+' (non-fast-forward)\nAtualize e integre as mudanças antes de tentar enviar.');
          for(const id of ancestors(s,h))append(s.remote.known,id);
          s.remote.branches[b]=h;l.tracking['origin/'+b]=h;
          if(op.upstream)l.upstream[b]='origin/'+b;
          if(s.pr&&s.pr.head===b&&!s.pr.merged&&s.pr.reviewedHead!==h)s.pr.approved=false;
          out=r===h?'Everything up-to-date':'To repositório fictício\n'+(r?r+'..'+h:'* [new branch]')+'  '+b+' -> '+b;
          transport='upload';notice='O GitHub recebeu os commits alcançáveis de '+b+'. A referência remota agora aponta para '+h+'.';break;
        }
        case 'peerCommit':{
          const b=op.branch||'main',r=s.remote.branches[b];demand(r,'Branch remota inexistente.');
          const tree=snapshot(s,r);
          for(const [f,v] of Object.entries(op.files))setFile(tree,f,v);
          const id=createCommit(s,op.meta,[r],tree);append(s.remote.known,id);s.remote.branches[b]=id;
          s.peer={name:'Pedro',branch:b,tip:id,known:ancestors(s,id)};
          if(s.pr&&!s.pr.merged){s.pr.approved=false;s.pr.reviewedHead=null}
          out='AÇÃO EXTERNA FICTÍCIA\nPedro registrou '+id+' no computador dele e publicou em '+b+' no GitHub.';transport='peer';notice='A nuvem avançou para '+id+'. O computador de Ana não buscou essas alterações ainda.';break;
        }
        case 'fetch':{
          const up=fetchAll(s);out='From repositório fictício\n'+(up.length?up.join('\n'):'Already up to date.');
          transport='download';notice='Os objetos e as referências origin/* foram atualizados no computador; a branch atual e os arquivos de trabalho não mudaram.';break;
        }
        case 'pull':{
          checkClean(s);const l=requireLocal(s),r=op.branch||l.head,up=fetchAll(s),remote=l.tracking['origin/'+r],h=tip(s);
          demand(remote,'Referência remota não encontrada.');
          transport='integrate';
          if(isAncestor(s,h,remote)){
            l.branches[l.head]=remote;checkout(s,remote);
            out='From repositório fictício\n'+up.join('\n')+(h===remote?'\nAlready up to date.':'\nUpdating '+h+'..'+remote+'\nFast-forward');
            notice=h===remote?'A branch já estava atualizada.':'Avanço direto: '+l.head+' e os arquivos foram atualizados para '+remote+'. Nenhum commit de merge foi criado.';
          }else if(isAncestor(s,remote,h)){out='Already up to date.';notice='A branch local já contém a história remota e está à frente.';}
          else{error=true;out='fatal: Not possible to fast-forward, aborting.';notice='A busca atualizou origin/'+r+', mas não integrou histórias divergentes; main e os arquivos permanecem como estavam.';}
          break;
        }
        case 'branch':{
          checkClean(s);const l=requireLocal(s);
          demand(!own(l.branches,op.name),'Já existe uma branch com esse nome.');
          l.branches[op.name]=tip(s);l.head=op.name;
          out='Switched to a new branch \''+op.name+'\'';notice='A nova branch e a anterior apontam inicialmente para o mesmo commit. HEAD passa a indicar '+op.name+'; nenhum novo commit foi criado.';break;
        }
        case 'switch':{
          checkClean(s);const l=requireLocal(s);demand(own(l.branches,op.name),'Branch não encontrada.');
          l.head=op.name;checkout(s,tip(s));out='Switched to branch \''+op.name+'\'';
          notice='HEAD aponta para '+op.name+'. A área de trabalho e o índice refletem '+tip(s)+'. As outras branches continuam no histórico.';break;
        }
        case 'merge':{
          checkClean(s);const l=requireLocal(s),h=tip(s),t=l.tracking[op.ref]||l.branches[op.ref];
          demand(t,'Busque a referência que deseja integrar.');
          if(isAncestor(s,t,h)){out='Already up to date.';notice='A branch atual já contém essa história.';}
          else if(isAncestor(s,h,t)&&!op.noFF){
            l.branches[l.head]=t;checkout(s,t);out='Updating '+h+'..'+t+'\nFast-forward';notice='Avanço direto, sem novo commit de merge.';
          }else{
            const m=mergeThree(s,h,t),conf=Object.keys(m.conflicts);l.working=m.working;l.index=m.index;
            if(conf.length){l.merge={target:t,base:m.base,conflicts:m.conflicts};out=conf.map(f=>'Auto-merging '+f+'\nCONFLICT (content): Merge conflict in '+f).join('\n')+'\nAutomatic merge failed; fix conflicts and then commit the result.';notice='As duas alterações não puderam ser combinadas automaticamente. Os ponteiros não avançaram e nenhum commit foi criado.';view={kind:'conflict',file:conf[0]};}
            else{
              demand(op.meta,'Este cenário exige metadados ilustrativos para criar um commit de merge.');
              const id=createCommit(s,op.meta,[h,t],m.index);append(l.known,id);l.branches[l.head]=id;out='Merge made by simulated strategy.';notice='A branch atual recebeu o commit '+id+' com dois pais.';
            }
          }break;
        }
        case 'resolve':{
          const l=requireLocal(s),c=l.merge?.conflicts?.[op.file];demand(c,'Não há conflito nesse arquivo.');
          demand(!/^(<<<<<<<|=======|>>>>>>>)/m.test(op.content),'Retire os marcadores de conflito.');
          setFile(l.working,op.file,op.content);c.edited=true;c.staged=false;
          out='Editor de resolução: '+op.file+' atualizado.\nAinda falta git add e git commit.';notice='A resolução está apenas na área de trabalho. O merge permanece em andamento.';view={kind:'work',file:op.file};break;
        }
        case 'openPR':{
          demand(own(s.remote.branches,op.head)&&own(s.remote.branches,op.base),'Publique a branch de origem antes de abrir a proposta.');
          s.pr={base:op.base,head:op.head,approved:false,reviewedHead:null,merged:false,mergeId:null};
          out='GitHub fictício: PR aberta de '+op.head+' para '+op.base+'.';notice='O pull request propõe revisão e integração; ainda não altera main.';break;
        }
        case 'reviewPR':{
          const p=prState(s);demand(p&&p.status==='review','A proposta precisa estar aberta e sem conflito.');
          s.pr.approved=true;s.pr.reviewedHead=p.headTip;out='GitHub fictício: revisão aprovada.';notice='A proposta foi aprovada no exemplo. A branch principal ainda não foi alterada.';break;
        }
        case 'mergePR':{
          const p=prState(s);demand(p&&p.status==='approved','A proposta deve ser revisada e não conter conflito.');
          const h=p.headTip,b=p.baseTip,m=mergeThree(s,b,h);demand(!Object.keys(m.conflicts).length,'Há conflito.');
          const id=createCommit(s,op.meta,[b,h],m.index);append(s.remote.known,id);s.remote.branches[p.base]=id;s.pr.merged=true;s.pr.mergeId=id;
          out='GitHub fictício · Create a merge commit\nPull request merged. '+p.base+' -> '+id;notice='A estratégia explícita criou '+id+' com dois pais no GitHub. A main local de Ana e a última referência origin/main não avançaram automaticamente.';transport='remote';break;
        }
        case 'inspect':{
          demand((op.source==='remote'?s.remote.known:s.local?.known||[]).includes(op.id),'O commit não está disponível neste ambiente.');
          const c=getCommit(s,op.id);out='Consulta visual (não é checkout): '+c.id+' '+c.hash+' '+c.message;notice='Apenas a versão selecionada para leitura mudou. HEAD e os arquivos continuam no commit atual.';view={kind:'commit',source:op.source,id:op.id};break;
        }
        default:throw Error('Comando fora do simulador.');
      }
      assertState(s);
      return{state:s,output:out,notice,transport,view,error};
    }catch(e){return{state:copy(before),output:String(e.message||e),notice:'A operação simulada não foi concluída.',transport:null,view:null,error:true};}
  }
  function assertState(s){
    demand(s.order.length===Object.keys(s.commits).length&&new Set(s.order).size===s.order.length,'Ordem de commits inválida.');
    for(const [i,id] of s.order.entries()){
      const c=s.commits[id];demand(c&&c.id===id&&c.parents.every(p=>s.order.indexOf(p)>=0&&s.order.indexOf(p)<i),'Grafo de pais inválido.');
      demand(c.tree&&Object.values(c.tree).every(v=>typeof v==='string'),'Snapshot inválido.');
    }
    const scopes=[{known:s.remote.known,refs:s.remote.branches}];
    if(s.local){demand(own(s.local.branches,s.local.head),'HEAD não aponta para branch local.');scopes.push({known:s.local.known,refs:{...s.local.branches,...s.local.tracking}})}
    for(const {known,refs} of scopes){
      demand(new Set(known).size===known.length&&known.every(id=>own(s.commits,id)),'Objetos locais/remotos inválidos.');
      for(const id of known)demand(s.commits[id].parents.every(p=>known.includes(p)),'Objeto pai ausente do ambiente.');
      demand(Object.values(refs).every(id=>known.includes(id)),'Referência aponta para objeto ausente.');
    }
    if(s.local?.merge)demand(s.local.known.includes(s.local.merge.target),'Merge aponta para commit desconhecido.');
    return true;
  }
  const queries={'git status':{type:'status'},'git log --oneline':{type:'log'},'git diff':{type:'diff'},'git diff --staged':{type:'diffStaged'}};
  function normalizeCommand(s){return String(s||'').trim().replace(/\s+/g,' ')}
  function queryOperation(s){const norm=normalizeCommand(s);return own(queries,norm)?copy(queries[norm]):null}
  return{VERSION,FS,README,copy,keys,eq,value,title,changeTitle,world,createCommit,localFromRemote,ancestors,isAncestor,commonAncestor,tip,headTree,workingClean,status,statusText,diffLines,diffTrees,repoDiff,formatDiff,logText,mergeFile,mergeThree,prState,apply,assertState,normalizeCommand,queryOperation};
});
