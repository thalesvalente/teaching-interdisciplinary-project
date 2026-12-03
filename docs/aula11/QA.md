# QA — Aula 11 Git e versionamento de código v1.0.0

Data: 03/12/2026. Escopo: nova aula, materiais de apoio e entrada no portal. Sem alterações nas páginas/avaliações anteriores.

## Validação automatizada e semântica

- PASS — 19 grupos de testes em `node tests/aula11-git.cjs`: roteiro com 50 min, 6 missões, 21 etapas, 10 questões, 8 notas pedagógicas e 7 artigos; 36 operações previstas reexecutadas por reducer imutável; invariantes de objetos e referências; revisão preserva primeira resposta; percurso, retomada, comandos limitados, três PDFs.
- PASS — 12 verificações de `node tests/aula11-git-real.cjs`: oráculo Git real em repositórios sintéticos temporários locais, sem GitHub ou rede. C1–C7 têm snapshots e pais correspondentes; add seguido de edição, commit local e rascunho pendente, fetch sem integração, pull fast-forward, branch, rejeição de ff-only divergente, conflito com 3 entradas do índice, C6 pais C4/C5, C7 pais C5/C6 e apenas remoto. A simulação é restrita a este caso; não se apresenta como Git geral.
- PASS — PDFs sintéticos anônimo (0), 3 e 30 integrantes, A4; 3, 3 e 5 páginas respectivamente. `pdftotext` confirmou 10 respostas, nota formativa 8,0, 1 revisão e 0/3/30 matrículas; nome longo e acentos preservados. Inspeção visual da primeira página sem recorte. Fonte PDF padrão compatível com português.
- PASS — pacote offline com 12 entradas e verificação CRC; inclui fonte estática, guia, cartões, pdf-lib já licenciado e instruções. Cópia extraída demonstrada em servidor local para verificar independência de caminhos e execução; acesso via file:// em navegador específico não foi ensaiado. O ZIP não requer rede para a simulação; política de armazenamento local depende do navegador.
- PASS — guia gerado do mesmo banco, 8 notas e 7 DOIs; cartões têm diagnóstico + 10 questões. Referências científicas verificadas no planejamento e aplicação explicitada; fontes técnicas separadas.

## QA de interface (Chrome)

- Percurso discente completo (21 etapas, 10 perguntas): inspeção e diff, previsão errada e sua correção, 6 acertos iniciais / 10 e 3 correções em revisão; recarregamento e retomada; terminal recusa comando não oferecido e aceita a clonagem fictícia digitada; acesso de inspeção não altera HEAD; C7 somente no remoto, PR integrada. Download efetivo de PDF com 3 integrantes fictícios e PDF anônimo.
- Modo docente permite ir diretamente a qualquer etapa, sem alterar progresso do estudante; iniciar/pausar/reiniciar cronômetro, toggle de movimentos e perguntas com reveal.
- Cinco viewports Chrome em iframes: 320×740, 390×844, 740×360, 768×900, 1280×720. Último ensaio após ajuste de layout: **59 estados por viewport / 295 estados**, início, cada ação, confirmação das previsões e síntese. Zero transbordamentos horizontais do documento/painéis mensurados, zero sobreposição/recorte de botões de commits. O círculo clicável mantém 46 px mesmo durante a animação (ajuste após a primeira medição). Históricos empilhados no celular, com resumo local × nuvem lado a lado, grafos verticais quando necessário e áreas de arquivos em divulgação progressiva.
- Teclado: ativação por Enter/Espaço, foco após navegação/feedback, controles nativos, seleção de commits e de previsão, modais, rolagem. Leitura por árvore de acessibilidade confirmou rótulos, relações de referência, códigos e feedback. Modal de identificação em 320 px: três linhas, ausência de nome recusada, sem overflow horizontal. Guia em 320 px e cartões em 390 px sem transbordamento; pacote extraído em 1280.
- Inspeção visual: abertura, área de trabalho × índice, comparação de previsões, histórico C1–C7 com ícones e pai(s), painel de conflito, resumos de referências em celular e resultado. Correção pedagógica adicional: conflito sem entrada normal no índice exibe comparação com versão de Ana, não mostra o arquivo inteiro como novo; diffs de conflito rotulados explicitamente. Redução de movimento respeita preferência do sistema e opção manual.

## Portões

| Item | Estado |
|---|---|
| Duração, objetivos, questões e notas pedagógicas | PASS — roteiro, banco e QA estático |
| Operações e DAG coerentes | PASS — 36 operações, oráculo local real |
| Estado/feedback e comprovação formativa | PASS — interação e PDF |
| Responsividade | PASS — 295 estados medidos |
| Acessibilidade | Verificação funcional (teclado, foco, rótulos, toque, reflow, redução de movimento); não certificação WCAG integral |
| Materiais alternativos | PASS — cartões, guia, ZIP |
| Piloto real de 50 minutos com estudante iniciante | NÃO REALIZADO: cronograma tem 50 minutos, execução técnica e ensaio de percurso feitos; mensuração de tempo/aprendizagem com a turma demanda aplicação docente. |
| Dados reais, Apps Script, nota oficial | Fora de escopo; não utilizados |

A validação é técnica e pedagógica de projeto, não pesquisa empírica. Conteúdo, identidade visual e feedback seguem o planejamento aprovado. Nenhuma mudança nas permissões do portal, planilhas ou fontes de dados.

## Revisão v1.1.0 — foco visual e estabilidade de navegação (03/12/2026)

Motivação: na v1.0, o clique em um commit reconstruía a etapa e rolava até o painel de código, afastando o gráfico e a questão. A revisão mantém os objetivos, operações, perguntas, respostas, pontuação, identificação, guias e precedência do progresso.

- Q1: diagrama e questão lado a lado no desktop; em retrato, cabeçalho compacto fixado durante a leitura/resposta, com o mesmo grafo, título e presença/ausência da seção de mapa. A representação deriva do snapshot, não executa HTML. Código e comparação ficam sob demanda.
- Inspeção em todas as missões: seleção atualiza somente o resumo contextual e os estados aria-pressed; não move o foco para outra região. Diálogo de detalhes mantém o grafo clicável visível e rola apenas os detalhes. Fechar devolve o foco ao acionador e a posição da página. Arquivos, PR, consultas diff e conflitos usam a mesma inspeção; diffs guiados mantêm as próprias linhas alteradas visíveis no mapa visual.
- Gráficos longos têm rolagem horizontal interna explícita (sem rolagem horizontal da página); a criação de um commit e a abertura de sua inspeção revelam o novo nó dentro do gráfico.
- QA Chrome em 320×740, 390×844, 740×360, 768×900 e 1280×720: sequência C1/C2/C3 com diferença de 0 CSS px no scrollY e posição do grafo após clique no estado inicial; HEAD permaneceu C3. Clique direto no grafo fixo em 320×740 preservou scrollY e alternativa já marcada. As três páginas registradas e a presença/ausência do mapa foram conferidas. Feedback após erro ficou legível junto ao grafo em todos os tamanhos. Nenhum overflow horizontal da página nos estados ensaiados.
- Nas cinco resoluções, diálogo C2/C3, seleção de base C1, contenção do grafo e do painel de detalhes, rolagem interna funcional; diff --staged conferido com linha adicionada; etapa de colaboração completa, C7 exclusivamente remoto, visível no gráfico interno após criação e ao abrir inspeção (incluindo 320 e 390).
- Percurso real na interface como estudante: 21/21 etapas, 26 ações guiadas, 10/10 questões respondidas, resultado 3/10 ao escolher a primeira alternativa em todas, botão PDF disponível.
- Regressão: 19 grupos de testes de aplicação e 12 verificações com Git real temporário PASS, geração dos PDFs sintéticos 0/3/30 integrantes e pacote offline com CRC PASS. Versão do conteúdo/recursos 1.1.0; chave do progresso mantida. Não foi realizado novo piloto com alunos.
