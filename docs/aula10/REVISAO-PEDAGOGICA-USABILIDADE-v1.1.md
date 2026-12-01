# Aula 10 — revisão pedagógica e de usabilidade 1.1

**Data:** 01/12/2026. **Referência de entrada:** Aula 10 publicada na versão 1.0. **Escopo:** somente a Aula 10 (laboratório das duas trilhas), com prioridade para celulares. A revisão 1.1 preserva a versão do contrato avaliativo PPI-A10-LAB-1.0.

## Parecer pedagógico

A sequência é coerente com a Unidade U4 do plano de ensino de PPI I: partir dos dados e requisitos, representar objetos e vínculos, atribuir responsabilidades e revisar o modelo de domínio. O percurso usa a mesma base fictícia da Aula 09, sem afirmar que todas as tabelas necessariamente viram classes. Os diagramas de classes descrevem contratos de comportamento, não implementação executável. Os exemplos de herança e de evolução são separados do modelo vigente.

| Missão | Objetivo de aprendizagem verificável | Questões por trilha |
|---|---|---|
| 1 — Classes e objetos | Distinguir classe e instância; interpretar atributo, tipo, operação, visibilidade e relação com a FK. | 1 a 4 |
| 2 — Relacionamentos | Ler multiplicidades nos dois sentidos; interpretar classe de vínculo e generalização; distinguir os símbolos de associação, agregação e composição. | 5 a 8 |
| 3 — Responsabilidades | Identificar o objeto responsável e aplicar regras de domínio aos registros e situações hipotéticas. | 9 a 12 |
| 4 — Evoluir com IA | Propor uma classe de detalhe/vínculo, preservar identidade e cardinalidades, testar a evolução e justificar a escolha. IA opcional. | 13 a 16 |

O tempo de 50 min é uma referência para condução docente, não cronômetro. A atividade é formativa: quatro missões, quatro questões por missão, 0,625 ponto e 6,25 XP por questão concluída. As pistas e tentativas adicionais não retiram pontos. A nota de 0 a 10 é do laboratório; o lançamento institucional permanece a cargo do docente.

## Achados e correções

| ID | Achado | Correção aplicada |
|---|---|---|
| P01 | Siglas, visualização de assinatura e tipos supunham conhecimento prévio. | Explicação de DER, UML e FK; decomposição das assinaturas em nome, visibilidade, parâmetros e retorno; significado dos tipos nas duas trilhas. |
| P02 | Algumas regras numéricas eram explicitadas principalmente na questão ou consulta. | Limites de nota/frequência, latitude/longitude e período histórico ensinados já no estudo; rejeição e conservação do estado explicitadas. |
| P03 | Leitura textual da relação listava números junto às classes sem verbalizar o sentido. | Descrição de ambas as direções de cada associação, com as multiplicidades da fonte. |
| P04 | A concentração no questionário podia ocultar a síntese de domínio. | Orientação final para justificar a relação e a regra preservada no dossiê; acesso ao modelo evoluído e caso de teste. Sem nova obrigação de nota. |
| U01 | O primeiro botão podia levar o aluno diretamente ao estudo sem perceber a seleção do projeto. | Seleção antes do botão iniciar/continuar; identificação exigida apenas no comprovante. |
| U02 | Em celular, nota e atalhos ficavam longe durante a leitura. | Barra compacta fixa durante a rolagem em retrato, com nota, XP, andamento, Missões, Atividade, Consulta e PDF. Em altura curta, barra estática para liberar espaço. Novo grupo permanece na identificação, com confirmação. |
| U03 | Perguntas exigiam rolagem sobre diagramas e tabelas antes das alternativas. | Enunciado e instrução sempre visíveis; material de apoio expansível no celular, aberto por padrão em telas maiores; atalhos para alternativas e retorno às pistas. |
| U04 | Consulta em coluna abaixo do estudo tornava o retorno demorado. | Acesso direto e botão Voltar à atividade sem apagar a alternativa selecionada; atalho ao exemplo guiado. |
| U05 | Tabelas largas obrigavam rolagem horizontal. | Tabela acessível preservada e leitura alternativa em cartões com rótulo e valor, quando há mais de duas colunas. |
| U06 | Recortes muito largos apareciam cortados no primeiro contato. | Visão geral ajustada à largura, visualizador com modo 100% · Ler, zoom, enquadramento, rolagem interna, teclado e leitura textual. |
| U07 | Botão Próxima podia ser interpretado como conclusão após erro. | Pular por enquanto é explícito; Próxima questão torna-se ação principal após acerto; retorno à pista em caso de erro. |
| U08 | Prompt e solução de evolução ocupavam espaço e podiam afastar o enunciado. | Seção recolhível, atalho para consultar requisito na missão 4 e para comparar a referência após concluir, com retorno à atividade. |
| U09 | Controle de seleção e botões pequenos prejudicavam toque. | Botões rápidos com altura mínima de 44 px nas telas testadas; campos com fonte de 16 px; quebra de títulos, alternativas e textos; foco visível. |

O material avaliado, o gabarito, os IDs das questões e alternativas, as 16 tabelas, os modelos, regras e SVGs, os 18 passos e o contrato PDF foram preservados. A comparação automatizada de igualdade entre as versões confirmou que apenas os textos explicativos e a interface mudaram. Não há alteração de peso, notas anteriores, armazenamento local, chaves, nem de outras aulas.

## Verificação e resultados

- **Conteúdo:** leitura integral dos 8 estudos e 32 enunciados, alternativas, explicações, pistas e guias. Gerador validou 23 diagramas, vínculos, exemplos e recortes; o contrato anterior passou na comparação de igualdade.
- **Percurso simulado em Chrome:** as 16 questões EDA foram concluídas em viewport 320 px e as 16 de Memórias Quilombolas em 390 px, com liberação por estudo, notas 10,00 e 100 XP. Todas as questões foram conferidas com material de apoio aberto (sem excesso de largura). EDA incluiu erro e duas pistas, sem penalização; conferidos histórico/feedback, seleção de trilha e restauração do progresso.
- **Reflow:** verificados 320, 390, 768 e 1348 px; 8 estudos e os quatro modos de consulta de ambas as trilhas em 320 px; cartões, sumários, painel de evolução, controles de zoom/legenda, retorno e rolagem interna. Visualizador também testado a 740 × 360 px (paisagem), enquadramento, tamanho de leitura e deslocamento por teclado. Largura do documento igual à largura útil do viewport nas verificações executadas.
- **PDF:** formato, confirmação divergente e confirmação válida; atalho Gerar PDF prepara o comprovante no viewport móvel. Download efetivo confirmado na página de nível superior (o observador de download do frame de teste não devolveu evento); conjunto automatizado gerou dez PDFs, dos quais o extrator recuperou 20 vínculos matrícula/nota sem erros. Todos os testes usaram dados de identificação sintéticos.
- **Compatibilidade:** os estados de v1.0 existentes na prévia foram carregados em v1.1 sem zerar o progresso. Teste de regressão reproduzido com `node tests/aula10-state-pdf.cjs`. Sem dependências de produção novas, integrações, serviços de IA obrigatórios ou alteração de outros materiais.

**Decisão: APROVADO para publicação.** Os controles e a estrutura são responsivos e foram verificados com Chrome em viewports simulados. O ensaio não constitui certificação WCAG 2.2 AA, não mede tempo real de aprendizagem de alunos e não substitui teste em um iPhone/Android físico ou em outros motores de navegação. Recomenda-se aplicar a atividade em turma e recolher a percepção dos estudantes no questionário.

