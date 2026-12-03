/* Oráculo sem rede: confirma as transições didáticas com Git real somente em repositórios temporários sintéticos. */
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const E=require('../lessons/aula-11-git-versionamento/engine.js'),C=require('../lessons/aula-11-git-versionamento/content.js'),X=C.examples,F=E.FS,R=E.README;
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ppi-git-oracle-'));
const env={...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_ALLOW_PROTOCOL:'file',GIT_AUTHOR_NAME:'Docente QA fictício',GIT_AUTHOR_EMAIL:'qa@example.invalid',GIT_COMMITTER_NAME:'Docente QA fictício',GIT_COMMITTER_EMAIL:'qa@example.invalid',LC_ALL:'C'};
function git(dir,...args){return execFileSync('git',args,{cwd:dir,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()}
function write(dir,tree){for(const [f,v] of Object.entries(tree))fs.writeFileSync(path.join(dir,f),v)}
const id={},bare=path.join(temp,'remote.git'),seed=path.join(temp,'seed'),ana=path.join(temp,'ana'),pedro=path.join(temp,'pedro'),reviewer=path.join(temp,'reviewer');
const sha=(dir,ref='HEAD')=>git(dir,'rev-parse',ref);
let assertions=0;function test(label,fn){fn();assertions++;console.log('PASS',label);}
function rejected(dir,...a){let exit=false;try{git(dir,...a)}catch(e){exit=true;}assert(exit,'esperava rejeição: '+a.join(' '))}
try{
 git(temp,'init','--bare','--initial-branch=main',bare);git(temp,'init','-b','main',seed);write(seed,X.baseFiles);git(seed,'add',F,R);git(seed,'commit','-m','C1');id.C1=sha(seed);git(seed,'remote','add','origin',bare);git(seed,'push','-u','origin','main');
 git(temp,'clone',bare,ana);
 test('clonagem',()=>{assert.equal(sha(ana),id.C1);assert.equal(sha(ana,'origin/main'),id.C1);assert.equal(fs.readFileSync(path.join(ana,F),'utf8'),X.baseFiles[F])});
 write(ana,{[F]:X.mapFile,[R]:X.readmeDraft});git(ana,'add',F);write(ana,{[F]:X.editedAgain});
 test('add seletivo e edição posterior',()=>{assert.equal(git(ana,'show',':index.html'),X.mapFile.trim());assert(git(ana,'diff').includes('rascunho'));assert(!git(ana,'diff','--staged').includes('rascunho'));assert(git(ana,'status','--porcelain').includes('MM index.html'))});
 git(ana,'commit','-m','C2');id.C2=sha(ana);
 test('commit local e trabalho pendente',()=>{assert.equal(sha(bare,'main'),id.C1);assert.equal(git(ana,'show','HEAD:index.html'),X.mapFile.trim());assert.equal(git(ana,'show','HEAD:README.md'),X.baseFiles[R].trim());assert.equal(fs.readFileSync(path.join(ana,F),'utf8'),X.editedAgain)});
 // Somente no oráculo, guardamos as edições sintéticas em uma cópia e limpamos a pasta temporária.
 const draft=path.join(temp,'draft');fs.mkdirSync(draft);write(draft,{[F]:fs.readFileSync(path.join(ana,F),'utf8'),[R]:fs.readFileSync(path.join(ana,R),'utf8')});git(ana,'restore','--worktree',F,R);
 git(ana,'push','origin','main');git(temp,'clone',bare,pedro);write(pedro,{[R]:X.readmePeer});git(pedro,'add',R);git(pedro,'commit','-m','C3');id.C3=sha(pedro);git(pedro,'push','origin','main');
 test('nuvem avança sem sincronizar Ana',()=>{assert.equal(sha(bare,'main'),id.C3);assert.equal(sha(ana,'main'),id.C2);assert.equal(sha(ana,'origin/main'),id.C2)});
 git(ana,'fetch','origin');
 test('fetch não integra',()=>{assert.equal(sha(ana,'origin/main'),id.C3);assert.equal(sha(ana,'main'),id.C2);assert.equal(fs.readFileSync(path.join(ana,R),'utf8'),X.baseFiles[R])});
 git(ana,'pull','--ff-only','origin','main');test('pull sem novo commit',()=>{assert.equal(sha(ana),id.C3);assert.equal(fs.readFileSync(path.join(ana,R),'utf8'),X.readmePeer)});
 git(ana,'switch','-c','feature/mapa');test('criação de branch no mesmo commit',()=>{assert.equal(sha(ana,'main'),id.C3);assert.equal(sha(ana,'feature/mapa'),id.C3)});
 write(ana,{[F]:E.changeTitle(X.mapFile,X.anaTitle)});git(ana,'add',F);git(ana,'commit','-m','C4');id.C4=sha(ana);git(ana,'switch','main');assert.equal(fs.readFileSync(path.join(ana,F),'utf8'),X.mapFile);git(ana,'switch','feature/mapa');git(ana,'push','-u','origin','feature/mapa');
 write(pedro,{[F]:E.changeTitle(X.mapFile,X.pedroTitle)});git(pedro,'add',F);git(pedro,'commit','-m','C5');id.C5=sha(pedro);git(pedro,'push','origin','main');git(ana,'fetch','origin');
 test('divergência rejeita ff-only',()=>{rejected(ana,'pull','--ff-only','origin','main');assert.equal(sha(ana),id.C4);assert.equal(sha(ana,'origin/main'),id.C5)});
 rejected(ana,'merge','origin/main');
 test('conflito com três entradas no índice, sem commit',()=>{assert.equal(sha(ana),id.C4);assert(git(ana,'status','--porcelain').includes('UU index.html'));assert.equal(git(ana,'ls-files','-u',F).split('\n').length,3);assert(fs.readFileSync(path.join(ana,F),'utf8').includes('<<<<<<< HEAD'))});
 write(ana,{[F]:E.changeTitle(X.mapFile,X.resolvedTitle)});git(ana,'add',F);git(ana,'commit','-m','C6');id.C6=sha(ana);git(ana,'push','origin','feature/mapa');
 test('merge local C6 tem pais C4 e C5',()=>{assert.deepEqual(git(ana,'rev-list','--parents','-n','1','HEAD').split(' '),[id.C6,id.C4,id.C5])});
 git(temp,'clone',bare,reviewer);git(reviewer,'merge','--no-ff','origin/feature/mapa','-m','C7');id.C7=sha(reviewer);git(reviewer,'push','origin','main');
 test('merge explícito C7 no remoto; local não avança',()=>{assert.deepEqual(git(reviewer,'rev-list','--parents','-n','1','HEAD').split(' '),[id.C7,id.C5,id.C6]);assert.equal(sha(bare,'main'),id.C7);assert.equal(sha(ana,'main'),id.C3);assert.equal(sha(ana,'origin/main'),id.C5);assert.equal(sha(ana,'feature/mapa'),id.C6)});
 test('todos os 7 snapshots e relações de paternidade iguais ao modelo',()=>{const s=C.finalMain;for(const c of s.order){const commit=s.commits[c];for(const [f,v] of Object.entries(commit.tree))assert.equal(git(bare,'show',id[c]+':'+f),v.trim(),c+' '+f);assert.deepEqual(git(bare,'rev-list','--parents','-n','1',id[c]).split(' ').slice(1),commit.parents.map(x=>id[x]),c);}});
 console.log('TOTAL',assertions,'verificações de Git real, apenas em repositórios temporários próprios');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
