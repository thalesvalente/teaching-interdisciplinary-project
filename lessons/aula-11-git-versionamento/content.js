/* Roteiro de 50 minutos; todas as mudanças visuais derivam do mesmo modelo de estado. */
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.GitLabEngine);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.GitLabContent=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
'use strict';
const F=E.FS,R=E.README;
const VERSION='1.1.0',TITLE='Git e versionamento de código';
const REFS=[
 {id:'wagner',short:'Wagner e Thurner (2025)',citation:'WAGNER, G.; THURNER, L. Teaching Tip: Rethinking How We Teach Git: Pedagogical Recommendations and Practical Strategies for the Information Systems Curriculum. Journal of Information Systems Education, v. 36, n. 1, p. 1–12, 2025.',url:'https://doi.org/10.62273/BTKM5634',kind:'Recomendações didáticas específicas de Git, para ensino superior.',use:'Priorizar conceitos, referências, histórico e colaboração sobre configurações e listas de comandos. A sequência é adaptada ao ensino médio técnico.'},
 {id:'kearney',short:'Kearney (2004)',citation:'KEARNEY, M. Classroom use of multimedia-supported predict-observe-explain tasks in a social constructivist learning environment. Research in Science Education, v. 34, n. 4, p. 427–453, 2004.',url:'https://doi.org/10.1007/s11165-004-8795-y',kind:'Estudo qualitativo com duas turmas do ensino médio em Ciências.',use:'Previsão antes da observação, discussão em pares e explicação depois de experimentar; não prova efeito específico no ensino de Git.'},
 {id:'freeman',short:'Freeman et al. (2014)',citation:'FREEMAN, S. et al. Active learning increases student performance in science, engineering, and mathematics. Proceedings of the National Academy of Sciences, v. 111, n. 23, p. 8410–8415, 2014.',url:'https://doi.org/10.1073/pnas.1319030111',kind:'Meta-análise de 225 estudos de graduação em STEM.',use:'Participação ativa e questões de compreensão; não extrapolar diretamente os resultados quantitativos para esta turma.'},
 {id:'chernikova',short:'Chernikova et al. (2020)',citation:'CHERNIKOVA, O.; HEITZMANN, N.; STADLER, M.; HOLZBERGER, D.; SEIDEL, T.; FISCHER, F. Simulation-Based Learning in Higher Education: A Meta-Analysis. Review of Educational Research, v. 90, n. 4, 2020.',url:'https://doi.org/10.3102/0034654320933544',kind:'Meta-análise de 145 estudos de simulação no ensino superior.',use:'Prática com apoio, exemplos para iniciantes e reflexão; o desempenho fictício não substitui prática real.'},
 {id:'mayer',short:'Mayer e Moreno (2003)',citation:'MAYER, R. E.; MORENO, R. Nine ways to reduce cognitive load in multimedia learning. Educational Psychologist, v. 38, n. 1, p. 43–52, 2003.',url:'https://doi.org/10.1207/S15326985EP3801_6',kind:'Artigo teórico-empírico sobre aprendizagem multimídia.',use:'Segmentação, sinalização, texto junto das figuras e redução de detalhes irrelevantes.'},
 {id:'shute',short:'Shute (2008)',citation:'SHUTE, V. J. Focus on formative feedback. Review of Educational Research, v. 78, n. 1, p. 153–189, 2008.',url:'https://doi.org/10.3102/0034654307313795',kind:'Revisão de pesquisas sobre feedback formativo.',use:'Explicar consequências específicas do erro, com orientação de revisão, em vez de apenas certo/errado.'},
 {id:'roediger',short:'Roediger e Karpicke (2006)',citation:'ROEDIGER III, H. L.; KARPICKE, J. D. Test-enhanced learning: taking memory tests improves long-term retention. Psychological Science, v. 17, n. 3, p. 249–255, 2006.',url:'https://doi.org/10.1111/j.1467-9280.2006.01693.x',kind:'Experimentos de recuperação da memória de textos.',use:'Questões finais sem solução prévia e retomada posterior; desempenho imediato não demonstra retenção de longo prazo.'}
];
const TECH=[
 {title:'Pro Git — Recording Changes to the Repository',url:'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository'},
 {title:'Pro Git — Working with Remotes',url:'https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes'},
 {title:'Pro Git — Basic Branching and Merging',url:'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging'},
 {title:'Git — git pull',url:'https://git-scm.com/docs/git-pull'},
 {title:'GitHub Docs — About pull requests',url:'https://docs.github.com/en/pull-requests/get-started/about-pull-requests'},
 {title:'GitHub Docs — Merge conflicts',url:'https://docs.github.com/en/pull-requests/reference/merge-conflicts'},
 {title:'W3C — WCAG 2.2',url:'https://www.w3.org/TR/WCAG22/'}
];
const objectives=[
 {id:'OA11.1',title:'Ler versões e mudanças',description:'Explicar a finalidade do versionamento e localizar alterações entre commits.',qs:['Q1']},
 {id:'OA11.2',title:'Distinguir os ambientes',description:'Diferenciar Git, GitHub, repositórios, área de trabalho e índice.',qs:['Q2','Q3','Q4']},
 {id:'OA11.3',title:'Interpretar o ciclo local',description:'Prever o efeito de status, add, commit, log e diff.',qs:['Q3','Q4']},
 {id:'OA11.4',title:'Sincronizar conscientemente',description:'Distinguir clone, push, fetch e pull, e interpretar estados divergentes.',qs:['Q5','Q6','Q9','Q10']},
 {id:'OA11.5',title:'Ler branches e merges',description:'Interpretar referências, integração e conflitos.',qs:['Q7','Q8']},
 {id:'OA11.6',title:'Colaborar e transferir',description:'Aplicar o fluxo colaborativo básico e relacionar a resolução a um requisito.',qs:['Q8','Q9','Q10']}
];
const missions=[
 {id:0,short:'Abertura',title:'O problema das versões',icon:'folder',minutes:4,start:0,end:4,goal:'Identificar o problema que o controle de versões resolve.',note:{id:'NP-00',strategy:'Diagnóstico e ativação de conhecimento prévio.',why:'Começar por um problema familiar permite explicitar concepções iniciais antes de ensinar a ferramenta.',action:'O estudante escolhe como descobrir o que mudou, e justifica. Em dupla, cada um formula a previsão primeiro.',evidence:'Reconhece que nomes de arquivos não registram autoria e história; a resposta não vale ponto.',intervention:'Se a turma confundir salvar com versionar, retomar o exemplo dos ZIPs e perguntar o que faltou registrar.',access:'Ler a situação oralmente ou usar os cartões impressos.',refs:['freeman','shute']}},
 {id:1,short:'Histórico',title:'História das versões',icon:'history',minutes:6,start:4,end:10,goal:'Ler o histórico e comparar duas versões registradas no exemplo fictício.',note:{id:'NP-01',strategy:'Exploração de snapshots e diff com sinalização visual.',why:'A história externaliza a sequência temporal; o diff conecta a alteração identificada à versão.',action:'Selecionar commits, consultar o conteúdo e explicar por que uma versão cumpre o requisito.',evidence:'Q1: localiza C2 e compara o título com C3; não altera a branch.',intervention:'Se escolher C1 só por ser antigo, peça para verificar a presença do mapa; se escolher C3, peça para conferir o título.',access:'Nós navegáveis por teclado, descrição de pais e referências, lista textual de arquivos e linhas.',refs:['wagner','mayer']}},
 {id:2,short:'Local × nuvem',title:'Git e GitHub',icon:'cloud',minutes:6,start:10,end:16,goal:'Identificar os dois repositórios e o efeito da clonagem.',note:{id:'NP-02',strategy:'Modelo mental espacial + exemplo orientado de clone.',why:'Ícones, rótulos e históricos distintos evitam a concepção equivocada de pasta sincronizada automaticamente.',action:'Identificar onde cada commit existe e prever efeito de uma publicação feita por colega.',evidence:'Q2: explica que clone não estabelece sincronização automática.',intervention:'Destaque a seta de busca e mostre as duas main apontando para commits diferentes.',access:'Descrição textual de referências e sentido da transferência; botões equivalentes ao terminal.',refs:['wagner','mayer']}},
 {id:3,short:'Commit',title:'Do arquivo ao commit',icon:'commit',minutes:10,start:16,end:26,goal:'Distinguir área de trabalho, índice e commit local.',note:{id:'NP-03',strategy:'Exemplo contrastante de edição após preparação; POE e simulação guiada.',why:'Ao modificar o mesmo arquivo após add, o aluno vê dois conteúdos distintos, sem memorizar regras abstratas.',action:'Editar, consultar status, preparar um arquivo, comparar os diffs, prever e registrar.',evidence:'Q3–Q4: identifica versão preparada, arquivo ainda modificado e ausência de novo commit remoto.',intervention:'Mostrar de novo o conteúdo do índice versus a área de trabalho; pedir que explique o que ainda falta enviar.',access:'Botões de execução, rotulagem de estado, +/− no diff e texto alternativo; não exigir digitação.',refs:['wagner','chernikova','shute','mayer']}},
 {id:4,short:'Sincronizar',title:'Sincronização',icon:'sync',minutes:8,start:26,end:34,goal:'Separar enviar, buscar e integrar alterações.',note:{id:'NP-04',strategy:'Prever–Observar–Explicar com contraste entre push, fetch e pull.',why:'Visualizar as referências em ambientes separados ajuda a distinguir transferência de integração.',action:'Publicar C2, observar C3 do colega, prever fetch e depois avanço direto.',evidence:'Q5–Q6: distingue origin/main de main e sabe quando pull --ff-only integra.',intervention:'Repetir fetch com destaque em origin/main; pedir para comparar o conteúdo do arquivo antes e depois de integrar.',access:'Setas direcionais com texto, modo vertical no celular e animação reduzível.',refs:['kearney','wagner','shute']}},
 {id:5,short:'Branches',title:'Branches e proposta de alteração',icon:'branch',minutes:7,start:34,end:41,goal:'Interpretar branches como referências móveis a commits.',note:{id:'NP-05',strategy:'Representação dinâmica de referências e alternância de branch limpa.',why:'O aluno vê a criação de um ponteiro sem duplicação automática de pasta/histórico.',action:'Criar, editar, registrar, trocar branch, publicar e abrir proposta de revisão.',evidence:'Q7: identifica main=C3 e feature/mapa=C4 após commit e explica HEAD.',intervention:'Comparar antes e depois da criação, mostrando as duas etiquetas sobre C3. Consultar o conteúdo após trocar a branch.',access:'Histórico clicável; labels de HEAD e ponteiros, sem depender da cor da linha.',refs:['wagner','mayer']}},
 {id:6,short:'Conflitos',title:'Colaboração e resolução de conflitos',icon:'merge',minutes:6,start:41,end:47,goal:'Resolver alterações incompatíveis segundo o requisito do projeto.',note:{id:'NP-06',strategy:'Situação-problema com conflito em uma linha e resolução colaborativa.',why:'A decisão deve ser semântica, não a escolha automática da contribuição de um autor.',action:'Prever, examinar base e duas mudanças, escolher resolução, preparar, commitar, revisar e integrar a PR.',evidence:'Q8: escolhe título compatível com o requisito e distingue edição, preparação e conclusão do merge.',intervention:'Se escolher só uma versão, recuperar as duas necessidades. Se faltar tempo, demonstrar os comandos de resolução preservando a pergunta.',access:'Painéis com texto completo e marcadores de conflito; solução selecionável por toque ou teclado.',refs:['kearney','chernikova','shute']}},
 {id:7,short:'Síntese',title:'Aplicar em novas situações',icon:'check',minutes:3,start:47,end:50,goal:'Transferir o modelo aprendido para EDA e documentação.',note:{id:'NP-07',strategy:'Recuperação e transferência em novas situações, sem gabarito prévio.',why:'Resolver problemas novos ajuda a avaliar compreensão, não memorização de uma sequência.',action:'Responder Q9 e Q10 individualmente; justificar oralmente o efeito do comando.',evidence:'Q9–Q10: escolhe publicar e buscar sem integrar em cenários novos.',intervention:'Oferecer retomada posterior e prática em Git real controlado; não inferir retenção duradoura só pela pontuação imediata.',access:'Questões textuais e diagramas equivalentes; sem cronômetro obrigatório.',refs:['roediger','wagner']}}
];
const diagnostic={id:'D0',prompt:'A equipe tem várias cópias do projeto. Como descobrir qual versão contém a mudança desejada e quem a realizou?',options:[
 {id:'a',label:'Escolher o arquivo com “DEFINITIVO” no nome.',feedback:'O nome de um arquivo não documenta de forma confiável seu conteúdo, autor ou relação com versões anteriores.'},
 {id:'b',label:'Usar um histórico de versões, com alterações registradas.',feedback:'É a ideia que vamos explorar: registrar estados, consultar o que mudou e colaborar sem depender de cópias com nomes confusos.'},
 {id:'c',label:'Salvar o arquivo no computador e confiar que todos o receberam.',feedback:'Salvar localmente não registra automaticamente um commit nem envia o conteúdo aos colegas.'}
]};
const project='Mapa de Memórias Quilombolas';
const mainTitle='Mapa de Memórias';
const baseFiles={[F]:E.title(mainTitle),[R]:'# Mapa de Memórias\nProtótipo fictício da PPI I.\n'};
const mapFile=E.title(mainTitle,'<section id="mapa">Mapa de locais</section>');
const editedAgain=E.changeTitle(mapFile,'Mapa de Memórias — rascunho');
const readmeDraft='# Mapa de Memórias\nProtótipo fictício da PPI I.\nIdeia de Ana (ainda não registrada).\n';
const readmePeer='# Mapa de Memórias\nProtótipo fictício da PPI I.\nInstruções: abra index.html.\n';
const anaTitle='Mapa de Memórias de Itapecuru-Mirim',pedroTitle='Memórias Quilombolas',resolvedTitle='Memórias Quilombolas de Itapecuru-Mirim';
const meta=(id,hash,message,author='Ana (fictícia)',lane=0)=>({id,hash,message,author,lane});
const CMD=(command,op,detail)=>({kind:'command',label:command,command,op,detail});
const UI=(label,op,detail)=>({kind:'ui',label,op,detail});
const stepList=[];
function go(s,op){const r=E.apply(s,op);if(r.error)throw Error('Roteiro inconsistente: '+op.type+' | '+r.output);return r.state}
function actions(id,mission,title,lead,s,ops,options={}){
 const frames=[E.copy(s)],events=[];
 for(const a of ops){const r=E.apply(frames[frames.length-1],a.op);if(r.error)throw Error(id+' / '+a.label+': '+r.output);events.push({...r,action:a});frames.push(r.state)}
 stepList.push({id,mission,type:'actions',title,lead,actions:ops,frames,events,...options});return E.copy(frames[frames.length-1]);
}
function question(id,mission,title,lead,s,q,operation,options={}){
 const result=E.apply(s,operation.op);if(result.error)throw Error(id+': '+result.output);
 stepList.push({id,mission,type:'question',title,lead,question:q,operation,frames:[E.copy(s),result.state],events:[{...result,action:operation}],...options});
 return E.copy(result.state);
}
stepList.push({id:'inicio',mission:0,type:'diagnostic',title:'Qual é a versão certa?',lead:'Imagine que dois integrantes da PPI alteraram o mesmo protótipo e enviaram cópias para o grupo.',question:diagnostic});
/* M1: exemplo de consulta separado do cenário de trabalho que se inicia em M2. */
let h=E.world(project,'Histórico de consulta — exemplo independente',baseFiles,meta('C1','a14c2e1','Cria página inicial'));
E.localFromRemote(h);
h=go(h,{type:'edit',files:{[F]:mapFile}});h=go(h,{type:'add',files:[F]});h=go(h,{type:'commit',meta:meta('C2','be28a41','Adiciona mapa')});
h=go(h,{type:'edit',files:{[F]:E.changeTitle(mapFile,'Mapa de Memórias — título errado')}});h=go(h,{type:'add',files:[F]});h=go(h,{type:'commit',meta:meta('C3','c93f015','Altera título incorretamente','Pedro (fictício)')});
question('historico',1,'Cada commit registra uma versão','Um commit registra um estado dos arquivos e aponta para seu(s) pai(s). main é uma referência para o commit mais recente dessa branch. Clique nos círculos C1, C2 e C3 e observe a versão apresentada junto ao diagrama. A seleção é apenas para consulta.',h,{
 id:'Q1',prompt:'Qual commit contém o mapa e ainda não possui o título incorreto?',correct:'b',options:[
 {id:'a',label:'C1 — Cria página inicial.',feedback:'C1 contém a página inicial, mas ainda não contém a seção do mapa.',snapshot:'C1'},
 {id:'b',label:'C2 — Adiciona mapa.',feedback:'C2 possui a seção do mapa e mantém o título correto.',snapshot:'C2'},
 {id:'c',label:'C3 — Altera título incorretamente.',feedback:'C3 conserva o mapa, mas inclui a alteração errada no título.',snapshot:'C3'}
 ],explain:'Ver um snapshot anterior não volta a branch no tempo. Compare C2 com C3 para identificar a linha removida/adicionada, sem alterar HEAD.',oa:['OA11.1']
},UI('Consultar C2 (referência)',{type:'inspect',source:'local',id:'C2'},'Inspecionar sem trocar a branch.'),{layout:'history',initialInspector:{kind:'commit',source:'local',id:'C3',file:F,compare:'C2'},hint:'Veja o título e a seção do mapa em cada versão. Use “Código e comparação” para investigar as linhas alteradas. Este histórico é um exemplo separado da próxima missão.'});
/* M2: o cenário principal começa com C1 no remoto e sem repositório local. */
let s=E.world(project,'Cenário principal — desenvolvimento colaborativo',baseFiles,meta('C1','b274e19','Cria página inicial','Equipe PPI (fictícia)'));
s=actions('clonar',2,'Onde está o projeto?','Git registra versões no repositório local. GitHub hospeda o repositório remoto. O clone cria uma cópia dos objetos e do histórico no computador, define a branch local e configura o remoto origin (apelido usado no computador).',s,[
 CMD('git clone https://example.invalid/mapa-memorias.git',{type:'clone'},'Clonar o GitHub fictício para o computador de Ana.')
],{hint:'A URL example.invalid é propositalmente fictícia. Nenhuma conexão será feita.'});
const afterClone=E.copy(s);
question('clone-predicao',2,'Clonar é sincronizar para sempre?','Vamos experimentar uma publicação feita apenas no GitHub depois da clonagem. Observe o computador e a nuvem antes de responder.',s,{
 id:'Q2',prompt:'Se Pedro publicar uma nova versão no GitHub, o arquivo de Ana muda automaticamente?',correct:'c',options:[
 {id:'a',label:'Sim. O clone cria uma pasta que sempre se atualiza.',feedback:'O clone não monitora o servidor continuamente; a cópia local permanece onde estava.'},
 {id:'b',label:'Sim. Um commit remoto é reproduzido em todos os computadores.',feedback:'O commit publicado existe no remoto; outros repositórios precisam buscar e, quando necessário, integrar a mudança.'},
 {id:'c',label:'Não. Ana precisa sincronizar o repositório quando desejar.',feedback:'Exato. Local e remoto são ambientes distintos; nenhuma alteração local ocorre automaticamente.'}
 ],explain:'Veja D2 apenas na nuvem e C1 no computador. D2 é um teste isolado. A próxima missão retoma a cópia de C1 imediatamente após o clone.',oa:['OA11.2']
},UI('Simular publicação de Pedro',{type:'peerCommit',files:{[R]:'# Mapa de Memórias\nDemonstração isolada de sincronização.\n'},meta:meta('D2','d2080ac','Demonstra publicação','Pedro (fictício)')},'Teste isolado: a próxima missão usa o checkpoint da clonagem.'),{hint:'D2 pertence somente a esta demonstração. Não confundiremos esse commit com C2 da história principal.'});
s=afterClone;
/* M3 */
s=actions('editar-status',3,'Salvar um arquivo não cria um commit','Checkpoint principal: C1 após o clone. Ana quer acrescentar uma seção de mapa e anotar uma ideia no README.md. O editor e o terminal abaixo são apenas simulações.',s,[
 UI('Editar os dois arquivos',{type:'edit',files:{[F]:mapFile,[R]:readmeDraft}},'Salvar alterações fictícias no index.html e no README.md.'),
 CMD('git status',{type:'status'},'Consultar quais arquivos mudaram. Não registra nenhuma versão.')
],{hint:'Observe os arquivos como “modificados” na pasta. Nenhuma preparação ou registro ocorreu.'});
s=actions('preparar-editar-diff',3,'O índice é uma fotografia do conteúdo preparado','git add prepara o conteúdo atual de um arquivo para o próximo commit. Se Ana editar novamente esse arquivo, a versão preparada não se modifica sozinha. Vamos observar as duas partes.',s,[
 CMD('git add index.html',{type:'add',files:[F]},'Preparar somente a primeira edição de index.html, não o README.'),
 UI('Editar index.html novamente',{type:'edit',files:{[F]:editedAgain},notice:'O título ganhou “rascunho” apenas na área de trabalho. A versão já preparada no índice continua com o título original.'},'Mudar o título para “Mapa de Memórias — rascunho” depois do add.'),
 CMD('git diff',{type:'diff'},'Comparar a área de trabalho com o índice: mudanças ainda não preparadas.'),
 CMD('git diff --staged',{type:'diffStaged'},'Comparar o índice com o último commit: conteúdo que está preparado.')
],{hint:'O arquivo continua existindo na pasta depois de git add. Compare o conteúdo dos dois compartimentos.'});
s=question('prever-indice',3,'O que vai entrar no próximo commit?','Ana preparou index.html e depois editou o título novamente. O README também está alterado, mas não preparado. Observe os estados e os conteúdos disponíveis.',s,{
 id:'Q3',prompt:'Se Ana criar um commit agora, qual conteúdo de index.html será registrado?',correct:'a',options:[
 {id:'a',label:'A versão preparada no índice, antes da segunda edição.',feedback:'Correto. A versão do índice é a que fará parte do próximo snapshot.'},
 {id:'b',label:'A versão mais recente da área de trabalho, com “rascunho”.',feedback:'A segunda edição ainda não foi preparada; seria necessário executar add novamente.'},
 {id:'c',label:'As duas versões de index.html e também as alterações do README.',feedback:'O commit registra um único snapshot por arquivo e usa o índice; README não foi preparado.'}
 ],explain:'git diff --staged revela exatamente a alteração preparada em relação a HEAD. O diff comum mostra o conteúdo ainda pendente.',oa:['OA11.2','OA11.3']
},CMD('git diff --staged',{type:'diffStaged'},'Conferir as alterações do índice antes de registrar.'));
s=question('prever-commit',3,'Criar uma versão local','O próximo comando vai registrar o snapshot preparado. Observe se existe alguma seta de comunicação com a nuvem.',s,{
 id:'Q4',prompt:'Depois de executar git commit, onde aparecerá o novo commit C2?',correct:'b',options:[
 {id:'a',label:'No GitHub, sem passar pelo repositório local.',feedback:'Commit é uma operação local; não comunica com o GitHub.'},
 {id:'b',label:'No repositório local de Ana. O GitHub ainda aponta para C1.',feedback:'Correto. A branch main local avança; a main da nuvem permanece C1.'},
 {id:'c',label:'Nos dois repositórios ao mesmo tempo.',feedback:'Ainda falta uma operação de envio, o push, para publicar esse commit.'}
 ],explain:'O snapshot de C2 contém somente o conteúdo preparado. As outras alterações permanecem na pasta. Não é necessário internet para criar um commit local.',oa:['OA11.2','OA11.3']
},CMD('git commit -m "Adiciona mapa"',{type:'commit',meta:meta('C2','c48a7d2','Adiciona mapa')},'Registrar o snapshot do índice.'));
s=actions('log-checkpoint',3,'Ler o histórico e preservar o rascunho','C2 existe no computador. Ainda há mudanças do README e uma nova edição do título que não entraram nesse commit. Vamos consultar o histórico e usar uma cópia limpa de C2 para prosseguir.',s,[
 CMD('git log --oneline',{type:'log'},'Ler os commits alcançáveis a partir de main.'),
 UI('Guardar rascunho e abrir cópia limpa de C2',{type:'checkpoint'},'Checkpoint didático: as edições pendentes ficam preservadas como rascunho do laboratório. Não é comando Git.')
],{hint:'Em um projeto real, preserve ou registre suas mudanças antes de alterar o cenário. Esta cópia limpa é explicitamente uma simulação, não um descarte de arquivos.'});
/* M4 */
s=actions('publicar-pedro',4,'Enviar e perceber que outro colega avançou','Para compartilhar C2, Ana precisa publicar a branch. Em seguida, Pedro usa sua cópia fictícia, altera o README e envia C3. Observe quais históricos mudam em cada ação.',s,[
 CMD('git push origin main',{type:'push',branch:'main'},'Enviar C2 à main remota (permissão e histórico linear assumidos).'),
 UI('Pedro publica C3 no GitHub',{type:'peerCommit',branch:'main',files:{[R]:readmePeer},meta:meta('C3','f18d903','Documenta como abrir o protótipo','Pedro (fictício)')},'Ação externa fictícia: Pedro registra e publica a nova versão.')
],{hint:'O computador de Pedro é um segundo ambiente; o histórico de Ana não avança ao receber uma publicação na nuvem.'});
s=question('prever-fetch',4,'Buscar sem integrar','GitHub tem C3. Ana ainda está em C2. origin/main é a última informação que Ana possui sobre a branch remota, mantida dentro do repositório local.',s,{
 id:'Q5',prompt:'O que acontece no computador de Ana após git fetch origin?',correct:'c',options:[
 {id:'a',label:'main avança para C3 e os arquivos de Ana mudam.',feedback:'Fetch não integra automaticamente a nova história à branch atual.'},
 {id:'b',label:'O C3 chega à nuvem, mas não ao computador.',feedback:'C3 já está na nuvem; fetch busca os objetos para o repositório local.'},
 {id:'c',label:'C3 chega ao Git local e origin/main avança; main e os arquivos permanecem em C2.',feedback:'Exato. O novo objeto está disponível localmente, mas a branch atual não foi integrada.'}
 ],explain:'Observe a etiqueta origin/main apontar para C3, enquanto main e HEAD continuam em C2. Clique em C3 para ler o novo README sem trocar de versão.',oa:['OA11.4']
},CMD('git fetch origin',{type:'fetch'},'Buscar objetos e atualizar origin/main.'));
s=question('prever-pull',4,'Integrar o avanço linear','Ana já pode consultar C3. Seu diretório de trabalho está limpo e C3 descende de C2, sem divergência. Ela quer atualizar os arquivos e a main local.',s,{
 id:'Q6',prompt:'Qual ação faz a main local avançar para C3?',correct:'a',options:[
 {id:'a',label:'git pull --ff-only origin main',feedback:'Correto. Busca se necessário e integra por avanço direto quando possível.',command:'git pull --ff-only origin main',op:{type:'pull',branch:'main'}},
 {id:'b',label:'git fetch origin',feedback:'Fetch disponibiliza os objetos, mas não altera a main local ou os arquivos.',command:'git fetch origin',op:{type:'fetch'}},
 {id:'c',label:'git push origin main',feedback:'A main remota está à frente. O envio seria recusado porque C2 não contém C3.',command:'git push origin main',op:{type:'push',branch:'main'}}
 ],explain:'Fast-forward é o avanço de uma referência para um descendente. O pull --ff-only não cria commit de merge e recusa integração se as histórias divergirem. Outras estratégias de pull existem.',oa:['OA11.4']
},CMD('git pull --ff-only origin main',{type:'pull',branch:'main'},'Buscar e integrar por avanço direto.'));
/* M5 */
s=actions('criar-branch',5,'Criar uma linha de desenvolvimento','Uma branch não é uma cópia separada da pasta: é uma referência móvel para um commit. HEAD indica qual branch está selecionada. Vamos criar feature/mapa a partir de C3.',s,[
 CMD('git switch -c feature/mapa',{type:'branch',name:'feature/mapa'},'Criar a referência feature/mapa e selecioná-la.')
],{hint:'Depois da criação, main e feature/mapa ainda apontam para o mesmo C3; nenhum commit adicional foi criado.'});
s=actions('editar-branch',5,'Preparar uma melhoria sem mexer na main','Ana quer destacar o município no título em feature/mapa. Ela edita e prepara o arquivo nessa branch, enquanto a main local fica no estado anterior.',s,[
 UI('Editar o título no mapa',{type:'edit',files:{[F]:E.changeTitle(mapFile,anaTitle)}},'Substituir o título de index.html.'),
 CMD('git add index.html',{type:'add',files:[F]},'Preparar a alteração da funcionalidade.')
]);
s=question('prever-branch',5,'Para onde apontarão as branches?','Imediatamente após criar feature/mapa, tanto ela quanto main apontavam para C3. HEAD está em feature/mapa e o título está preparado.',s,{
 id:'Q7',prompt:'Após registrar o commit C4 na branch feature/mapa, para onde apontam as duas branches?',correct:'b',options:[
 {id:'a',label:'main → C4 e feature/mapa → C4.',feedback:'Só a branch atual avança quando o commit é criado.'},
 {id:'b',label:'main → C3 e feature/mapa → C4.',feedback:'Correto. A main permanece C3, e feature/mapa avança para o novo commit.'},
 {id:'c',label:'main → C4 e feature/mapa → C3.',feedback:'HEAD está em feature/mapa, não em main. Quem recebe C4 é a branch da funcionalidade.'}
 ],explain:'C4 tem C3 como pai. A branch não contém uma história independente copiada: ela aponta para um commit que compartilha ancestrais com a main.',oa:['OA11.5']
},CMD('git commit -m "Identifica o mapa do município"',{type:'commit',meta:meta('C4','a61bc44','Identifica o mapa do município','Ana (fictícia)',1)},'Registrar a melhoria na branch selecionada.'));
s=actions('trocar-publicar-pr',5,'Alternar branches e solicitar revisão','Trocar uma branch limpa faz os arquivos refletirem o commit selecionado. Ao publicar a feature, main remota permanece no ponto anterior. Pull request (PR) é uma proposta de revisão e integração no GitHub, não um comando Git.',s,[
 CMD('git switch main',{type:'switch',name:'main'},'Consultar o estado anterior do título em main.'),
 CMD('git switch feature/mapa',{type:'switch',name:'feature/mapa'},'Voltar ao título registrado por Ana.'),
 CMD('git push -u origin feature/mapa',{type:'push',branch:'feature/mapa',upstream:true},'Publicar a feature e configurar sua referência de acompanhamento.'),
 UI('Abrir pull request fictício',{type:'openPR',base:'main',head:'feature/mapa'},'Propor integração da feature em main; não realizar o merge ainda.')
],{hint:'Observe o título em cada troca. A proposta de revisão não altera automaticamente a main.'});
/* M6 */
s=actions('conflito',6,'Dois colegas alteram a mesma linha','Pedro vai publicar uma alteração do título diretamente na main fictícia. Depois Ana precisa buscar a nova versão e tentar integrar a main remota na feature. Antes do merge, preveja: as alterações incompatíveis na mesma linha serão combinadas automaticamente?',s,[
 UI('Pedro publica C5 com outro título',{type:'peerCommit',branch:'main',files:{[F]:E.changeTitle(mapFile,pedroTitle)},meta:meta('C5','c570d1e','Destaca identidade quilombola','Pedro (fictício)',0)},'Pedro altera a mesma linha em uma branch diferente.'),
 CMD('git fetch origin',{type:'fetch'},'Buscar C5 e atualizar a referência origin/main no computador de Ana.'),
 CMD('git merge origin/main',{type:'merge',ref:'origin/main'},'Tentar integrar C5 em feature/mapa, que já contém C4.')
],{hint:'Neste exemplo, as duas mudanças incompatíveis atingem a mesma linha do arquivo. Nem todo trabalho paralelo resulta em conflito.'});
s=question('resolver-conflito',6,'Resolver considerando o requisito','O merge está em andamento. O título do mapa deve preservar a identidade quilombola e indicar o município. Compare a base, o título de Ana e o de Pedro.',s,{
 id:'Q8',prompt:'Qual solução atende às duas necessidades do projeto?',correct:'c',options:[
 {id:'a',label:anaTitle,feedback:'Preserva o município, mas não expressa explicitamente a identidade quilombola.',proposal:anaTitle},
 {id:'b',label:pedroTitle,feedback:'Preserva a identidade quilombola, mas não indica o município.',proposal:pedroTitle},
 {id:'c',label:resolvedTitle,feedback:'Atende às duas necessidades expressas pelo requisito.',proposal:resolvedTitle}
 ],explain:'Nem sempre combinar duas versões é a resposta correta: a decisão depende do requisito. O simulador mostra a sua proposta e aplica uma resolução de referência no editor. Ainda é necessário preparar o arquivo e concluir o merge.',oa:['OA11.5','OA11.6']
},UI('Aplicar resolução de referência',{type:'resolve',file:F,content:E.changeTitle(mapFile,resolvedTitle)},'Editar a linha do título e remover marcadores, sem criar commit.'),{hint:'A solução de referência não significa que o aluno acertou automaticamente; a primeira previsão continua registrada.'});
s=actions('integrar-pr',6,'Concluir, publicar e integrar','Resolver a linha não encerra o merge. Ana vai preparar a resolução, registrar o commit C6, publicar a feature atualizada e passar pela revisão fictícia. O GitHub usará explicitamente a estratégia “Create a merge commit”.',s,[
 CMD('git add index.html',{type:'add',files:[F]},'Marcar o arquivo resolvido como preparado.'),
 CMD('git commit -m "Integra contribuições do mapa"',{type:'commit',meta:meta('C6','e62f731','Integra contribuições do mapa','Ana (fictícia)',1)},'Criar C6 com pais C4 e C5 e encerrar o merge local.'),
 CMD('git push origin feature/mapa',{type:'push',branch:'feature/mapa'},'Enviar C6 para a feature remota.'),
 UI('Aprovar revisão fictícia',{type:'reviewPR'},'Revisar a PR sem conflito, com a resolução de referência.'),
 UI('Integrar PR · criar commit de merge',{type:'mergePR',meta:meta('C7','f703ca8','Integra feature/mapa na main','GitHub fictício',0)},'Criar C7 na main remota com pais C5 e C6. Não atualizar Ana automaticamente.')
],{hint:'Ao concluir esta etapa, C7 existirá primeiro no GitHub. Ana ficará em feature/mapa=C6 e a main local continuará em C3. Para obter C7, será necessário sincronizar. O Git pode usar outras estratégias; esta PR escolhe um commit de merge.'});
const finalMain=E.copy(s);
/* Q9 e Q10 em problemas de transferência separados. */
let eda=E.world('EDA — Permanência e Evasão Estudantil','Transferência — exemplo independente EDA',{[F]:E.title('Painel EDA'),[R]:'# Painel EDA\nSomente dados fictícios.\n'},meta('E1','e100abc','Cria painel','Equipe PPI (fictícia)'));
E.localFromRemote(eda);eda=go(eda,{type:'edit',files:{[F]:E.title('Painel EDA','<section>Indicador fictício</section>')}});eda=go(eda,{type:'add',files:[F]});eda=go(eda,{type:'commit',meta:meta('E2','e200def','Acrescenta indicador fictício')});
question('transferir-push',7,'Transferência: publicar no projeto EDA','Em outro projeto da PPI, a melhoria já foi registrada no Git local. A branch main está à frente do remoto, o histórico não divergiu e a equipe tem autorização de publicação.',eda,{
 id:'Q9',prompt:'Qual comando torna os commits locais disponíveis no repositório remoto?',correct:'b',options:[
 {id:'a',label:'git add index.html',feedback:'O add prepara conteúdo no índice; não envia commits.',command:'git add index.html',op:{type:'add',files:[F]}},
 {id:'b',label:'git push origin main',feedback:'Exato. O novo commit já existe e deve ser publicado.',command:'git push origin main',op:{type:'push',branch:'main'}},
 {id:'c',label:'git commit -m "Publica painel"',feedback:'Commit registra localmente. Neste cenário nem há alterações preparadas.',command:'git commit -m "Publica painel"',op:{type:'commit',meta:meta('E3','e300abc','Publica painel')}}
 ],explain:'Observe E2 aparecer na nuvem após a operação de referência. O funcionamento é o mesmo em diferentes projetos.',oa:['OA11.4','OA11.6']
},CMD('git push origin main',{type:'push',branch:'main'},'Enviar o commit do cenário EDA.'));
let doc=E.world('Documentação da PPI','Transferência — exemplo independente README',{[F]:E.title('Projeto PPI'),[R]:'# Projeto PPI\nOrientações da equipe.\n'},meta('R1','a021be1','Registra README','Equipe PPI (fictícia)'));
E.localFromRemote(doc);doc=go(doc,{type:'peerCommit',branch:'main',files:{[R]:'# Projeto PPI\nOrientações da equipe.\nChecklist de validação atualizado por Pedro.\n'},meta:meta('R2','a022be2','Atualiza documentação','Pedro (fictício)')});
question('transferir-fetch',7,'Transferência: examinar antes de integrar','No projeto da equipe, Pedro publicou um novo README. Você quer buscar a informação e examinar o conteúdo antes de alterar sua branch e seus arquivos.',doc,{
 id:'Q10',prompt:'Qual comando é mais apropriado para apenas obter as novas informações do remoto?',correct:'a',options:[
 {id:'a',label:'git fetch origin',feedback:'Correto. Atualiza origin/main e traz os objetos, sem integrar à branch de trabalho.',command:'git fetch origin',op:{type:'fetch'}},
 {id:'b',label:'git pull --ff-only origin main',feedback:'Com histórico linear, pull também integra e muda os arquivos; não era isso que se queria.',command:'git pull --ff-only origin main',op:{type:'pull',branch:'main'}},
 {id:'c',label:'git push origin main',feedback:'Push tenta enviar commits. Aqui o objetivo é obter e examinar; a main local está atrás.',command:'git push origin main',op:{type:'push',branch:'main'}}
 ],explain:'Leia R2 no histórico local sem mudar a main. Em outro momento, você poderá integrar a atualização. Git não é sincronização automática de arquivos.',oa:['OA11.4','OA11.6']
},CMD('git fetch origin',{type:'fetch'},'Buscar sem integrar neste novo cenário.'));
const questions=stepList.filter(x=>x.type==='question').map(x=>x.question);
const glossary=[
 {term:'Git',definition:'Sistema de controle de versões distribuído. O histórico e as operações locais existem mesmo sem conexão com a nuvem.'},
 {term:'GitHub',definition:'Serviço de hospedagem e colaboração para repositórios Git. É o remoto fictício deste laboratório.'},
 {term:'Working tree · área de trabalho',definition:'Os arquivos que você vê e edita na pasta do projeto.'},
 {term:'Staging area · índice',definition:'O conteúdo preparado para o próximo commit. git add não desloca o arquivo da pasta nem grava um commit.'},
 {term:'Commit',definition:'Registro de um estado do projeto, com metadados e referência aos pais. O identificador real é um hash; C1 etc. são apelidos didáticos.'},
 {term:'Branch',definition:'Referência móvel que aponta para um commit. Novos commits avançam a branch atual.'},
 {term:'HEAD',definition:'Neste percurso, indica a branch selecionada no computador.'},
 {term:'origin/main',definition:'Referência de acompanhamento guardada localmente: última informação conhecida sobre main do remoto origin. Não é a própria nuvem.'},
 {term:'Diff',definition:'Comparação entre dois conteúdos. + indica linha adicionada; −, removida.'},
 {term:'Fast-forward',definition:'Avançar a referência para um commit descendente; não há necessidade de criar um commit de merge.'},
 {term:'Merge',definition:'Integra histórias; pode avançar uma referência, criar um commit com dois pais ou exigir resolução de conflitos.'},
 {term:'Pull request',definition:'Proposta de revisão e integração de uma branch em outra no GitHub.'}
];
const summaryCommands=[
 ['git status','Consultar estado.'],['git add arquivo','Preparar conteúdo para o próximo commit.'],['git diff','Comparar área de trabalho com índice.'],['git diff --staged','Comparar índice com HEAD.'],['git commit -m "mensagem"','Registrar snapshot local.'],['git log --oneline','Consultar histórico.'],['git clone URL','Criar uma cópia local do remoto.'],['git push origin branch','Publicar commits.'],['git fetch origin','Buscar informações e objetos sem integrar.'],['git pull --ff-only origin main','Buscar e integrar somente se avanço direto for possível (ou já atualizado).'],['git switch -c nome','Criar e selecionar branch.'],['git switch nome','Selecionar branch existente.'],['git merge referência','Integrar história na branch atual.']
];
return{VERSION,TITLE,missions,objectives,refs:REFS,technical:TECH,steps:stepList,questions,diagnostic,glossary,summaryCommands,finalMain,examples:{baseFiles,mapFile,editedAgain,readmeDraft,readmePeer,anaTitle,pedroTitle,resolvedTitle}};
});
