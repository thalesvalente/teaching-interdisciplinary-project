# PPI I — Aula 11: Git e versionamento de código

> Planning baseline v1.0 preservado. A implementação da Aula 11 v1.0.0 segue este roteiro; conferir [QA](QA.md) e [guia do laboratório](../../lessons/aula-11-git-versionamento/pedagogia.html) para o estado implementado.

**Plano pedagógico e especificação da aula interativa | v1.0 | 03/12/2026**

IFMA — Campus Itapecuru-Mirim · Curso Técnico em Informática Integrado ao Ensino Médio · Prática Profissional Integrada I · Professor Thales Valente.

**Duração:** 1 hora-aula (50 minutos). **Natureza:** planejamento, ainda não implementado nem publicado. **Modalidade:** Laboratório Vivo, com condução docente e exploração individual ou em dupla pelo navegador. **Caso:** evolução fictícia do Mapa de Memórias Quilombolas, com transferência final para o projeto de permanência/evasão (EDA).

## 1. Justificativa e alinhamento

O versionamento apoia a elaboração colaborativa e a rastreabilidade de requisitos, modelos, documentação e protótipos produzidos na PPI I. O plano de ensino do componente (rascunho SUAP de 2026.2, seções 6, 7 e U6) admite projetos, simulações, validação, revisão e repositório opcional. Esta aula é um aprofundamento transversal desses objetivos, não uma transcrição de conteúdo obrigatório do PPC nem uma alteração automática do cronograma, da carga ou da avaliação oficial. A numeração Aula 11 é a do material didático, não o encontro 11 do cronograma SUAP.

A base será um modelo mental visual antes da sintaxe: commit como registro de um estado do projeto, branch como referência móvel a um commit, Git local e remoto como repositórios distintos. O estudante aprende a raciocinar sobre estados, interpretar comandos e reconhecer consequências, sem instalar ferramentas. Wagner e Thurner (2025) oferecem recomendações específicas para priorizar o modelo conceitual do Git e reduzir o peso de opções e configuração. Sua proposta é para ensino superior e privilegia branches antes de operações de commit; nesta aula de nível técnico, introduzimos desde o início a referência main, aprofundamos a criação de branches depois de compreender o ciclo local.

## 2. Objetivos observáveis

Ao final, o estudante deverá ser capaz de:

| ID | Objetivo | Evidência prevista |
|---|---|---|
| OA11.1 | Explicar por que registrar versões e identificar mudanças entre dois commits. | Q1: localizar versão e inspecionar diff. |
| OA11.2 | Diferenciar Git, GitHub, repositório local, remoto, área de trabalho e preparação. | Q2–Q4: localizar conteúdo e reconhecer o que cada operação altera. |
| OA11.3 | Prever o efeito de status, add, commit, log e diff sobre as áreas do repositório. | Q3–Q4 e simulação de edição após add. |
| OA11.4 | Distinguir clone, push, fetch e pull; interpretar divergência entre cópias. | Q5–Q6; Q9–Q10 de transferência. |
| OA11.5 | Interpretar commits, referências de branches, integração e conflitos. | Q7–Q8, histórico divergente e resolução orientada. |
| OA11.6 | Aplicar um fluxo colaborativo básico, com comunicação, revisão e cuidado com dados. | Q9–Q10 e explicação final do estudante. |

Pré-requisitos: noção de pasta, arquivo e alteração de código; não exige conhecimento prévio de Git. Aprendizagem esperada: uso conceitualmente correto em situações guiadas, não proficiência em todos os comandos ou prova de operação em um Git real.

## 3. Estratégia pedagógica

- Aprendizagem ativa: decisões curtas, operação do simulador e reflexão (Freeman et al., 2014).
- Prever–Observar–Explicar (POE): cenário → previsão registrada → execução simulada → confronto entre previsão e estado observado → explicação (Kearney, 2004).
- Simulação com apoio gradual: primeiro exemplo orientado; depois decisões com menor suporte (Chernikova et al., 2020).
- Multimídia: ícones, rótulos e diagramas segmentados; realce apenas dos elementos efetivamente alterados (Mayer; Moreno, 2003).
- Avaliação formativa: feedback específico, orientado à tarefa e ao próximo passo, não mero certo/errado (Shute, 2008).
- Prática de recuperação: questões finais de aplicação sem gabarito visível antes da resposta (Roediger; Karpicke, 2006). Não confundir recompensa de XP com evidência de retenção.

O ciclo de cada questão: mostrar situação e estado inicial; fazer previsão; registrar primeira resposta; executar a operação em ambiente fictício; mostrar o verdadeiro efeito; explicar conceitualmente o erro ou acerto; permitir repetir e ajustar a compreensão. As perguntas não ficam acumuladas no final. A nota pedagógica fica disponível ao professor/pedagogo sem interromper a experiência do aluno.

## 4. Cronograma operacional — 50 minutos

| Tempo relativo | Duração | Etapa | Mediação docente / ação do aluno | Evidência |
|---|---:|---|---|---|
| 00–04 | 4 min | Abertura diagnóstica | Mostrar duas cópias de um arquivo com nomes confusos; perguntar qual é a versão correta e por quê; apresentar objetivo e aviso de simulação. | 1 pergunta diagnóstica sem nota. |
| 04–10 | 6 min | Missão 1 — História das versões | Explorar C1, C2 e C3 em um exemplo isolado; clicar em commits, abrir snapshots e diff; introduzir main como referência à ponta. | Q1. |
| 10–16 | 6 min | Missão 2 — Local × remoto | Identificar computador, nuvem e pasta. Iniciar cenário principal com C1 no GitHub fictício; clonar. Mostrar working tree, staging e Git local. | Q2. |
| 16–26 | 10 min | Missão 3 — Do arquivo ao commit | Editar código e documentação; status; add seletivo; editar novamente; observar diff e diff --staged; commit e log; prever o que fica pendente. | Q3–Q4. |
| 26–34 | 8 min | Missão 4 — Sincronização | Push de C2; chegada de C3 por colega virtual; mostrar local desatualizado; fetch para origin/main; pull --ff-only em fluxo linear. | Q5–Q6. |
| 34–41 | 7 min | Missão 5 — Branches | Criar feature/mapa a partir de C3, registrar C4 na funcionalidade; alternar main/feature; publicar feature e abrir proposta fictícia de integração. | Q7. |
| 41–47 | 6 min | Missão 6 — Colaboração e conflito | Um colega registra C5 na main remota, alterando a mesma linha. Prever o efeito de integrar; examinar conflito, selecionar resolução coerente e registrar C6; simular revisão e merge no GitHub. | Q8. |
| 47–50 | 3 min | Fechamento e transferência | Resolver duas situações novas (EDA/documentação), revisar ações e gerar comprovante opcional. | Q9–Q10; síntese oral. |
| **Total** | **50 min** | | | **10 perguntas formativas + diagnóstico** |

Cronômetro indicativo, não bloqueia o aluno. Se o tempo real apertar, o professor demonstra a resolução do conflito em tela compartilhada, mantendo a pergunta de previsão e a síntese. Prática livre e explicações adicionais ficam como extensão (não contabilizadas nos 50 minutos).

## 5. Storyboard, conteúdo e mecânica por missão

### Abertura — 4 min

Quadro: pasta contendo projeto-final.zip, projeto-final-agora.zip e projeto-final-certo.zip (nomes fictícios). Problema: um colega corrige algo e outro não sabe qual versão corresponde à entrega. Pergunta diagnóstica: «Como descobrir o que mudou, quem mudou e qual versão usar?» Respostas livres ou uma escolha curta; sem nota. Apresentar o propósito do controle de versão, sem sugerir que Git é backup completo ou que cada salvamento cria commit.

**Nota pedagógica NP-00:** ativa conhecimento prévio por meio de um problema próximo da turma; observar se o aluno confunde cópia, salvamento e versão registrada. Usar a resposta para ajustar a explicação. Base: Freeman et al. (2014); Shute (2008).

### Missão 1 — 6 min — Histórico e diff

Exemplo de leitura independente, reiniciado ao passar à missão 2. C1: título inicial; C2: acrescenta mapa; C3: modifica incorretamente o título. Cada nó clicável exibe autor fictício, mensagem, identificador abreviado ilustrativo, arquivo e snapshot; comparar C2×C3 com linhas removida (-) e adicionada (+). Explicar que a diferença é uma comparação entre snapshots, não que o commit guarde apenas a linha verde. Mostrar main apontando para o commit mais recente e HEAD apontando para a branch atual, sem estudar estado detached.

**Q1:** «Qual versão permite consultar o mapa antes da alteração incorreta do título?» C2 é referência. Selecionar C1, C2 ou C3, inspecionar resultado após confirmar. Feedback: C1 ainda não possui mapa; C3 contém erro; C2 satisfaz o requisito. Recuperar aqui significa consultar, não reescrever histórico; revert fica como extensão.

**Nota NP-01:** o histórico visual externaliza a sequência temporal e o diff permite relacionar alteração à versão; pedir que o estudante explique por que C2 satisfaz a necessidade. Base: Wagner; Thurner (2025); Mayer; Moreno (2003).

### Missão 2 — 6 min — Git e GitHub não são sinônimos

Estado do cenário principal: GitHub fictício com main=C1; computador Ana sem cópia. Ação: git clone <URL-fictícia>. Simular criação de pasta, objetos/histórico local e referência main; origin/main representa no computador a última informação obtida do remoto (não é a própria nuvem). Ícones de monitor azul e nuvem verde; commits em ambos os ambientes.

**Q2:** «Depois do clone, se o GitHub receber uma alteração, o arquivo de Ana muda sozinho?» Não. Clone cria uma cópia local e configura o acesso ao remoto; não há sincronização automática. Simular o resultado, sem modificar o cenário persistente da missão.

**Nota NP-02:** estabelecer distinção espacial explícita entre Git e hospedagem, para evitar a ideia de pasta sincronizada permanentemente. Base: Wagner; Thurner (2025), Mayer; Moreno (2003).

### Missão 3 — 10 min — Editar, preparar, registrar, inspecionar

Estado inicial: local main=C1, remoto main=C1. Arquivo index.html e README.md. Alterar os dois; git status mostra mudanças. git add index.html prepara somente a versão atual de index.html. Alterar uma segunda vez o arquivo após add para demonstrar que o índice mantém o conteúdo previamente preparado. git diff compara working tree com índice; git diff --staged compara índice com HEAD. Dar ênfase ao ciclo edit → add → commit; não sugerir que o arquivo sai da área de trabalho. git commit -m "Adiciona mapa" (C2) registra apenas o conteúdo preparado. git log --oneline mostra C2 e C1. Ainda há mudanças não preparadas: README.md e a segunda edição de index.html. Para seguir, apresentar checkpoint guiado limpo com a versão de C2 e explicar que as alterações restantes não fizeram parte dele; não simular descarte silencioso de mudanças.

**Q3:** «Após add de index.html e nova edição no mesmo arquivo, o próximo commit incluirá qual conteúdo?» A versão preparada; preparar de novo se quiser incluir a nova edição. Feedback gráfico nos compartimentos.
**Q4:** «Ao concluir git commit, em qual ambiente C2 aparece?» Git local; a nuvem permanece C1. Mostrar os históricos lado a lado e log.

**Nota NP-03:** exemplo contrastante (editar após preparar) torna visível a diferença entre conteúdo do índice e do arquivo; comandos curtos, ações guiadas, sem configuração real. Base: Wagner; Thurner (2025); Chernikova et al. (2020); Shute (2008).

### Missão 4 — 8 min — Sincronização

Preservar C2 de Ana. git push origin main publica C2 na main remota (assumir permissões, rede e ausência de divergência no exemplo). Simular ação externa explícita «Pedro publicou C3»; C3 é descendente de C2 e altera um arquivo diferente dos experimentos anteriores. GitHub main=C3; Ana main=C2; origin/main local=C2 até atualizar. git fetch origin baixa referências/objetos e atualiza origin/main=C3, enquanto main e arquivos de Ana continuam C2. git pull --ff-only origin main atualiza main e área de trabalho para C3 quando avanço direto é possível. Se houver divergência, esta variante recusa e exige integração planejada. Não demonstrar pull como simples download universal: pull busca e integra conforme opção/configuração.

**Q5:** «Depois de fetch, qual ponteiro muda e quais arquivos não mudam?» origin/main fica C3; main e área de trabalho ficam C2.
**Q6:** «Sem divergência e com área limpa, qual ação faz a main local de Ana avançar para C3?» git pull --ff-only origin main. Feedback com seta nuvem → computador e movimento do ponteiro main.

**Nota NP-04:** contraste entre buscar e integrar; mudanças realizadas somente onde o comando atua. Solicitar previsão antes da animação. Base: Kearney (2004); Wagner; Thurner (2025).

### Missão 5 — 7 min — Branches e revisão

Ana está em main=C3, origin/main=C3. git switch -c feature/mapa cria uma referência para C3 e a seleciona. Editar uma linha de index.html (título da página) e preparar arquivo; git commit -m "Identifica o mapa do município" cria C4 com pai C3. main ainda aponta C3. Alternar branches limpas com git switch main e git switch feature/mapa, mostrando como o conteúdo da pasta muda. git push -u origin feature/mapa cria/publica a branch remota (sem mudar main remota). Mostrar PR fictícia: base main, origem feature/mapa, descrição e diff. PR é recurso do GitHub para revisão, não comando Git nem commit.

**Q7:** «Onde apontam main e feature/mapa imediatamente depois da criação? E depois de C4?» Ambas C3 no início; após commit, feature/mapa=C4 e main=C3. Visualizar os estados em dois momentos antes/depois, sem inventar uma cópia de arquivos na criação da branch.

**Nota NP-05:** branch como referência, não cópia de pasta nem novo commit automático. Descrever pai do commit e HEAD; o aluno explica por que main não mudou. Base: Wagner; Thurner (2025); Mayer; Moreno (2003).

### Missão 6 — 6 min — Conflito e integração guiada

Pedro publica C5 como filho de C3 em main remota e altera a mesma linha de index.html; C4 e C5 divergem. Ana está em feature/mapa=C4 e faz git fetch origin; origin/main=C5. git merge origin/main tenta integrar C5 à feature. Mostrar conflito com conteúdo base, alteração de Ana e alteração de Pedro (e marcadores ilustrativos). Trecho fictício:
- base C3: <h1>Mapa de Memórias</h1>
- Ana C4: <h1>Mapa de Memórias de Itapecuru-Mirim</h1>
- Pedro C5: <h1>Memórias Quilombolas</h1>
- requisito: manter a identidade quilombola e o município.

**Q8:** «Qual resolução satisfaz as duas necessidades?» <h1>Memórias Quilombolas de Itapecuru-Mirim</h1>. Alternativas: preservar somente título de Ana ou somente título de Pedro. Explicar que a resolução não é simplesmente escolher sempre ambos: deve respeitar o requisito. Destacar que edição da resolução, git add index.html e git commit concluem o merge com C6 (pais C4 e C5); antes disso nenhum commit de merge existia. Simular push da feature atualizada e revisão/aprovação fictícia da PR. Se for selecionada a estratégia explícita 'Create a merge commit', GitHub move main a C7 (pais C5 e C6; mesmo que avanço direto fosse possível). Local main continua C3 até ser atualizada. O professor pode mencionar que um merge fast-forward é possível quando não há divergência, mas não adicionar opções de rebase/squash nesta aula. Não confundir push rejeitado com conflito: a rejeição indica que é necessário atualizar/integrar; conflito pode surgir na integração.

**Nota NP-06:** conflito é situação de colaboração que demanda decisão sem apagar arbitrariamente o trabalho alheio; relacionar decisão ao requisito, não à preferência de um autor. Base: Kearney (2004); Chernikova et al. (2020); Shute (2008).

### Fechamento — 3 min

**Q9 (transferência):** no projeto EDA, uma mudança já registrada no computador não aparece para colegas; local contém commit à frente do remoto, branch autorizada, sem divergência. Qual ação envia os commits? git push. Distratores git add e git commit. Mostrar fluxo.
**Q10 (transferência):** no README.md da PPI, colega publicou nova versão linear; você quer apenas inspecionar antes de alterar seus arquivos. Qual ação? git fetch origin. Distratores git pull --ff-only e git push. Explicar diferença de inspeção e integração.
Síntese em uma frase: «editar muda a pasta; add prepara; commit registra localmente; push publica; fetch busca; pull busca e integra». Perguntar se o aluno consegue explicar por que a branch principal não mudou durante o desenvolvimento da funcionalidade.

**Nota NP-07:** recuperar e transferir os conceitos em problemas diferentes antes de mostrar gabarito. Não inferir retenção de longo prazo apenas pelo desempenho imediato; propor retomada curta futura em aula ou atividade assíncrona. Base: Roediger; Karpicke (2006); Wagner; Thurner (2025).

## 6. Design do Laboratório Vivo

### 6.1 Gramática visual estável

| Elemento | Ícone e representação | Regra |
|---|---|---|
| Computador | monitor, painel azul, nome do desenvolvedor | agrupa working tree, staging e repositório local. |
| Nuvem | cloud, painel verde, GitHub fictício | histórico remoto separado; sem insinuar que um commit local foi enviado. |
| Pasta/arquivo | pasta, arquivo, rótulo de status | mostra conteúdo, não só quantidade. |
| Staging | caixa, amarelo/âmbar, rótulo 'preparado' | conteúdo preparado, distinguido da edição posterior. |
| Commit | nó circular com C1, C2... e hash ilustrativo | clicar inspeciona snapshot, autor, mensagem e pais; commits não somem ao mudar branch. |
| Branch | etiqueta com nome e seta para commit | referência móvel, sem desenhar como arquivo/pasta independente. |
| HEAD | etiqueta com indicação da branch atual | no cenário normal HEAD referencia branch, a qual aponta ao commit; não mostrar HEAD na nuvem. |
| origin/main | etiqueta 'última informação remota (local)' | separada da main real do GitHub fictício; atualizada por fetch/push quando aplicável. |
| Push/fetch/pull | seta com direção e nome do comando | animação ilustrativa; indicar envio, busca ou busca+integração; sem falsa cópia automática. |
| Conflito | triângulo de atenção, destaque de linhas e texto | sinalizar conflito sem depender de cor; mostrar consequência e como resolver. |

Painéis de computador e nuvem lado a lado em tela ampla, empilhados e com setas verticais no celular. Usar ícones+texto+cor (nunca só cor); reordenar em telas pequenas sem perder sentido das setas. Diagramas de commits mostram genealogia consistente, referências em commits reais e ramo visualmente diferenciado. O nó C4 presente nos dois ambientes deve manter a mesma identidade, ainda que a posição gráfica mude. Animações breves, controladas, com opção de reduzir movimentos. Nenhum ícone decorativo deve competir com estados relevantes.

### 6.2 Componentes e interação

- Cabeçalho PPI I, objetivo da missão e indicador de avanço; seis missões, uma etapa por vez.
- Microteoria com 1 a 3 frases e glossário em contexto; comandos apenas quando necessários.
- Pergunta de POE anterior à ação, confirmação explícita; não antecipar a resposta no diagrama.
- Quatro compartimentos: área de trabalho, staging, Git local, GitHub remoto; histórico visual clicável; editor/visualizador de arquivos com diff.
- Terminal virtual (saídas resumidas identificadas como ilustrativas); botões com comandos reais para toque e entrada textual opcional restrita aos comandos previstos. Comando inválido retorna orientação, nunca executa shell. Não usar rede, credenciais, Git real, arquivos reais ou contas do aluno.
- Ações «passo anterior/seguinte», «repetir simulação» e «ver explicação»; repetir experimento não modifica primeira resposta já registrada no relatório.
- Cenários coerentes e determinísticos. Checkpoints explícitos ao reiniciar; reiniciar laboratório pede confirmação se perder progresso. Histórico de commit clicável é inspeção, não altera HEAD nem arquivos.
- Modo professor projetável com controle de reveals; modo estudante autoexplicativo. A nota pedagógica fica em seção recolhível «Para docentes e pedagogos», com link para matriz e referências; sem ocultar conteúdos essenciais atrás dela.
- Uma barra de progresso e feedback acessível; não usar velocidade como medida de mérito.

### 6.3 Escopo e limites técnicos para 50 min

Obrigatório: snapshots, git status, git add, git commit, git log, git diff e git diff --staged; git clone, git push, git fetch, git pull --ff-only, git switch -c e git switch, git merge, conflito e PR. Apresentar git add/commit da resolução em passos guiados. Glossário contextual de origin e HEAD. git init, .gitignore, git revert, tags/releases, SemVer, GitHub Copilot, rebase, reset, cherry-pick, force push, autenticação e CLI real ficam como extensão/menções opcionais, fora da sequência obrigatória. Não associar versionamento de código a versionamento semântico de releases como se fossem a mesma coisa.

### 6.4 Segurança, privacidade e inclusão

Todos os dados, personagens, commits e repositórios são fictícios, aviso permanente. Não acessar o GitHub real, não executar comandos, não enviar dados nem solicitar token, senha ou conta. Exemplos de PPI não incluem dados individuais de estudantes, relatos reais de comunidade ou informação sensível. Na vida real, orientar a revisar arquivos e diff antes de versionar e não incluir segredos/dados não autorizados em repositórios, inclusive privados.

Responsividade em 320, 390, 768 e tela ampla; paisagem; alvos de toque confortáveis (meta 44px), texto ampliável, contraste adequado, foco visível, navegação por teclado, alternativa textual dos diagramas/estados e feedback por leitores de tela. Referência de implementação: WCAG 2.2 AA; teste a realizar, não declaração de conformidade. No celular, sem exigir terminal digitado; exemplos prontos para toque. Para acesso limitado à internet/equipamento, oferecer simulação estática/autônoma e versão de cartões impressos; trabalho em dupla com rodízio e previsão individual. Adaptações e apoio conforme plano de ensino e orientação institucional, sem expor diagnósticos.

## 7. Avaliação formativa e evidências

Uma pergunta inicial diagnóstica sem valor, 8 questões integradas (Q1–Q8) e 2 finais de transferência (Q9–Q10). Cada uma vale 1,0 ponto de desempenho formativo na primeira resposta confirmada; permite revisão e nova tentativa sem punição de tempo. Ao revisar, registrar «compreendido após feedback» separadamente da primeira resposta; não fingir aprendizagem a partir de clique certo depois de revelação. Exibir acertos em primeira tentativa, questões revistas e próximos tópicos a estudar, não ranking público. Nota 0–10 é indicador formativo, opcional para uso docente, não lançamento automático no SUAP. Identificação no comprovante local opcional, caso o professor queira associá-lo ao estudante/grupo. Um único botão PDF, A4, nomes/matrículas apenas quando informados, atividade/tempo indicativo, desempenho por objetivo, respostas e indicação de correção/revisão; sem coleta automática e sem informar que o PDF equivale a autenticidade ou execução real. A decisão de atribuir nota curricular depende do docente; não alterar critérios oficiais do plano.

Gabarito e indicadores:

| Questão | Evidência de aprendizagem | Resposta-chave |
|---|---|---|
| Q1 | Diferencia snapshots e interpreta a história | C2 |
| Q2 | Reconhece repositórios independentes | Clone não sincroniza automaticamente |
| Q3 | Distingue estado preparado e edição | Conteúdo do índice |
| Q4 | Localiza commit após registro | Repositório local |
| Q5 | Compreende busca sem integração | origin/main muda, main/arquivos não |
| Q6 | Atualiza ramo linear | pull --ff-only |
| Q7 | Interpreta referências | main=C3, feature=C4 após commit |
| Q8 | Resolve conflito de acordo com requisito | Título que satisfaz as necessidades |
| Q9 | Transfere envio para EDA | push |
| Q10 | Distingue inspeção de integração | fetch |

Sugestão de acompanhamento: se a maioria confundir local/remoto ou índice/working tree, interromper brevemente e repetir a simulação com outra previsão. Se a maioria já dominar, reduzir mediação e pedir justificativas. Para aprendizagem individual em dupla, cada aluno formula sua previsão antes da decisão conjunta.

## 8. Notas pedagógicas e matriz científica para avaliação

As notas NP-00 a NP-07 constarão junto às etapas, em vez de apenas uma bibliografia no rodapé. Uma aba independente apresentará identificação, objetivos, carga, metodologia, matriz objetivo–atividade–evidência–referência, acessibilidade, limitações e checklist. O pedagogo poderá avaliar a coerência entre objetivos, ação discente e evidência; não se reivindica validação empírica desta aula antes de aplicá-la.

| Princípio | Evidência científica e alcance | Aplicação e critério observável |
|---|---|---|
| Ensino conceitual de Git | Wagner; Thurner (2025), artigo de recomendações didáticas para Sistemas de Informação | Referências a commits, história, distinção local/remoto e transferência, antes de opções avançadas. Verificar se o aluno explica o efeito sem memorizar sintaxe. |
| Aprendizagem ativa | Freeman et al. (2014), meta-análise de 225 estudos STEM de graduação | Cada missão tem ação discente e pergunta. Observar participação e justificativa, não o número de cliques. |
| POE | Kearney (2004), estudo qualitativo em duas turmas de Ciências do ensino médio | Registrar previsão antes de observar; promover diálogo em dupla e explicação após observar. Não mostrar gabarito antes. |
| Aprendizagem por simulação e suporte | Chernikova et al. (2020), meta-análise de 145 estudos em ensino superior | Exemplos guiados para iniciantes; apoio decrescente; cenário de transferência. Diferenciar prática simulada e competência real. |
| Aprendizagem multimídia e carga cognitiva | Mayer; Moreno (2003), revisão teórico-empírica | Ícones semanticamente estáveis, texto próximo da figura, segmentação e realce de mudanças; verificar legibilidade e se a figura ajuda a compreender. |
| Feedback formativo | Shute (2008), revisão de pesquisas | Consequência visual e explicação específica do erro com orientação de próxima ação; permitir revisão. |
| Recuperação da memória | Roediger; Karpicke (2006), experimentos de retenção com textos | Perguntas de recuperação e pequena transferência, sem consultar a solução antes. Não confundir desempenho imediato com retenção em longo prazo; retomar em outra ocasião. |

Os estudos foram conduzidos em contextos variados (incluindo graduação, ensino médio e textos de aprendizagem); eles fundamentam escolhas de desenho, não demonstram diretamente a eficácia deste laboratório de Git na turma. Recomenda-se avaliação posterior com devolutiva discente, observação qualitativa e uma questão de transferência/retomada, sem coleta desnecessária de dados.

### Modelo permanente de nota pedagógica (para cada próxima aula)

- NP-ID, missão/atividade, duração.
- Objetivo de aprendizagem operacional e pré-requisito.
- Estratégia pedagógica (descrição concreta; não apenas rótulo).
- Justificativa da estratégia e referência científica (autor-data, DOI/URL).
- Ação esperada do aluno e papel do docente.
- Evidência e critério de sucesso; erro conceitual alvo e intervenção.
- Acessibilidade/alternativa equivalente.
- Limites da evidência científica e da avaliação local.

Ao final de cada aula: matriz de rastreabilidade pedagógica, referências científicas distintas das técnicas, checklist de usabilidade, limites, versão e data de revisão. Produzir notas para docentes/pedagogos sem aumentar a carga obrigatória do estudante.

## 9. Critérios de aceite para implementação futura

- [ ] Cronograma totaliza 50 min; todas as 6 missões e 10 perguntas + diagnóstico existem e estão no ponto correto.
- [ ] Todas as questões cobrem objetivos; enunciado, feedback e simulação não se contradizem; previsão não revela gabarito.
- [ ] Clone cria cópia; add prepara snapshot, inclusive após nova edição; commit não altera nuvem; log/diff mostram conteúdo; push efetivo no modelo simulado.
- [ ] Fetch atualiza origin/main e não altera main/arquivos; pull --ff-only integra avanço linear e recusa divergência; referências corretas.
- [ ] Branch nasce no mesmo commit; novos commits alteram apenas a branch atual; switches refletem arquivos; conflito ocorre só na integração apropriada.
- [ ] Grafo de commits/parentes e ponteiros coerente; nenhum merge commit inventado em fast-forward; estratégia de PR explícita; C7 remota não aparece automaticamente no computador.
- [ ] Repositório remoto e computador separados por ícones/rótulos/cores; commit clicável e diff coerente; estado vazio, mudanças pendentes e conflitos explicitados.
- [ ] Aviso contínuo de simulação; terminal sem shell, rede ou dados reais; comandos desconhecidos não são executados.
- [ ] Percurso completo testado em 320/390/768/1280 px e paisagem, teclado, ampliação e redução de movimento; contraste/reflow/foco; explicação textual disponível.
- [ ] Uma geração de PDF opcional, coerente com resultados; identificação opcional; nenhum envio automático.
- [ ] Notas NP de cada missão, matriz de objetivos, avaliação e bibliografia com links verificáveis; versão demonstrável ao pedagogo.
- [ ] Ensaio de 50 min com iniciante e ajustes de vocabulário/tempo antes de publicação.

## 10. Referências pedagógicas

CHERNIKOVA, O.; HEITZMANN, N.; STADLER, M.; HOLZBERGER, D.; SEIDEL, T.; FISCHER, F. Simulation-Based Learning in Higher Education: A Meta-Analysis. *Review of Educational Research*, v. 90, n. 4, 2020. DOI: https://doi.org/10.3102/0034654320933544.

FREEMAN, S. et al. Active learning increases student performance in science, engineering, and mathematics. *Proceedings of the National Academy of Sciences*, v. 111, n. 23, p. 8410–8415, 2014. DOI: https://doi.org/10.1073/pnas.1319030111.

KEARNEY, M. Classroom use of multimedia-supported predict-observe-explain tasks in a social constructivist learning environment. *Research in Science Education*, v. 34, n. 4, p. 427–453, 2004. DOI: https://doi.org/10.1007/s11165-004-8795-y.

MAYER, R. E.; MORENO, R. Nine ways to reduce cognitive load in multimedia learning. *Educational Psychologist*, v. 38, n. 1, p. 43–52, 2003. DOI: https://doi.org/10.1207/S15326985EP3801_6.

ROEDIGER III, H. L.; KARPICKE, J. D. Test-enhanced learning: taking memory tests improves long-term retention. *Psychological Science*, v. 17, n. 3, p. 249–255, 2006. DOI: https://doi.org/10.1111/j.1467-9280.2006.01693.x.

SHUTE, V. J. Focus on formative feedback. *Review of Educational Research*, v. 78, n. 1, p. 153–189, 2008. DOI: https://doi.org/10.3102/0034654307313795.

WAGNER, G.; THURNER, L. Teaching Tip: Rethinking How We Teach Git: Pedagogical Recommendations and Practical Strategies for the Information Systems Curriculum. *Journal of Information Systems Education*, v. 36, n. 1, p. 1–12, 2025. DOI: https://doi.org/10.62273/BTKM5634.

## 11. Referências técnicas e institucionais

- CHACON, S.; STRAUB, B. *Pro Git*. 2. ed. Cap. 2.2, Recording Changes to the Repository: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository; Cap. 2.5, Working with Remotes: https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes; Cap. 3.2, Basic Branching and Merging: https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging.
- GIT. Documentação de git pull: https://git-scm.com/docs/git-pull.
- GITHUB. About pull requests: https://docs.github.com/en/pull-requests/get-started/about-pull-requests. Merge conflicts: https://docs.github.com/en/pull-requests/reference/merge-conflicts.
- W3C. Web Content Accessibility Guidelines (WCAG) 2.2: https://www.w3.org/TR/WCAG22/.
- IFMA. Plano de ensino de PPI I 2026.2 (estrutura SUAP, rascunho disponibilizado no projeto), seções 2–8 e 11. Usado para alinhamento, não para declarar aprovação formal.

Referências consultadas em 03 dez. 2026. O documento especifica o desenho; não declara execução nem homologação do laboratório.
