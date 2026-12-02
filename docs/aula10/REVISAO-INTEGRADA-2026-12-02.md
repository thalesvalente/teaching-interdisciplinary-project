# Aula 10 — revisão pedagógica integrada de slides e estudo dirigido

**IFMA · Campus Itapecuru-Mirim · PPI I · 02/12/2026.** Slides v1.1.1; laboratório revisão didática v1.1.2; avaliação v1.0 preservada. Base de comparação: commit d6d8721ddc5f6af9f5ec35eec0e2e0f430e718eb.

## Objetivo e escopo

Conferir a coerência entre objetivos da U4 (modelagem conceitual e de domínio), apresentação, estudo dirigido, diagramas, registros fictícios, questões e feedback. A revisão é pedagógica, não altera a avaliação institucional ou o instrumento já proposto. 50 minutos são tempo de referência; iniciar a atividade durante a aula e concluir conforme orientação docente, sobretudo se a turma precisar de mais tempo na missão 2.

## Parecer por missão

| Missão | Verificação | Decisão |
|---|---|---|
| 1 — Classes e objetos (Q1–4, slides 3–9) | Classe versus instância, atributos, tipos e visibilidade, operação versus método, FK no modelo lógico e associação no UML; exemplos de Campus/Curso e PontoMemoria/Relato. | Aprovado após explicitar DER conceitual versus modelo lógico e a convenção de lista de objetos. |
| 2 — Relacionamentos (Q5–8, slides 10–20) | Leitura da multiplicidade nos dois sentidos, classe comum de vínculo, associação, agregação, composição e generalização; EST001 e T02 reutilizados; exemplos de herança hipotéticos. | Aprovado após alinhar os três exemplos à teoria do laboratório e à legenda UML. |
| 3 — Responsabilidades (Q9–12, slides 21–25) | Encapsulamento sem garantia automática da regra; compatibilidade curricular, unicidade e limites de nota/frequência; autorização do relato e de mídia, coordenadas e período histórico. | Aprovado; nenhum ajuste avaliativo necessário. |
| 4 — Evolução (Q13–16, slides 26–30) | EDA preserva consolidado e acrescenta etapas com propriedade composta e unicidade; Memórias separa objeto mídia de vínculo contextual e preserva autorizações; IA opcional, dois casos e teste de duplicidade. | Aprovado; teoria de composição distingue regra explícita de não transferência da semântica geral UML. Solução de referência não está embutida nos slides, permanece liberada no fluxo da atividade. |

## Correções

1. A explicação de relacionamentos no laboratório era demasiado compacta frente aos slides. A mesma fonte em gerar-conteudo.py agora gera os três exemplos com nomes de classes, símbolos, multiplicidades, verbos, escolha e efeito da exclusão: Professor–Disciplina, Playlist–Música e Pedido–ItemPedido. Os exemplos são formativos, não pertencem aos modelos de projeto.
2. Agregação compartilhada não tem semântica universal de ciclo de vida. O losango está no todo e explicita agrupamento; associação simples é válida quando a notação de agregação não traz clareza. Composição exige propriedade composta: a parte tem no máximo um todo composto simultâneo e é eliminada com ele quando ainda vinculada. Se permitido pelo modelo, pode ser destacada antes da exclusão. Fonte: OMG UML 2.5.1, seção 11.2.3 e definição de AggregationKind. Não deduzir composição de uma FK.
3. No DER conceitual representam-se entidades e relações; PK/FK pertencem à explicitação do modelo lógico relacional. No diagrama de classes conceitual, associações representam os vínculos. Os símbolos e os exemplos correspondem ao modelo produzido na Aula 09.
4. As classes comuns Desempenho, RelatoTema e RelatoFonte representam vínculos; não se está usando a notação especial de classe de associação UML. Generalização representa relação é-um, separada de todo–parte.
5. Consulta à versão atual por link no laboratório e no portal; arquivos JS têm caminho versionado, os recursos têm revisão de cache e os dados novos são compatíveis com o estado antigo.

## Gates de qualidade

| Gate | Resultado |
|---|---|
| Comparação integral do catálogo de questões, alternativas, respostas, feedback, pistas, regras, classes, relações, os 23 diagramas (SVG e Mermaid), tabelas, cenários, soluções, passos e gabarito anterior | PASS — igualdade estrutural / gabarito byte a byte. Alterações didáticas restritas aos conceitos e exemplos comuns. |
| Teste estático dos slides | PASS — 31 slides, fonte comum de exemplos, 21 recortes não evoluídos, 18 passos e quatro pontes; sem banco de questões ou solução evoluída. |
| Teste de estado e PDF | PASS — 32 questões, 16 pontuações por trilha, persistência, regressão de identificação, 10 PDFs fictícios gerados; nota máxima de 10/100 XP por trilha preservada. |
| Navegação dos slides em Chrome | PASS — 310 estados (31 × 2 × 5) e 30 pares de feedback formativo; nenhum estouro horizontal, recorte ou erro JS observado; fator interno mínimo de ajuste 0,9506. |
| Laboratório em Chrome | PASS — 70 estados: 40 estudos (4 × 2 × 5), 10 verificações de legenda, 10 liberações e 10 aberturas de questões na missão 2; nenhum estouro horizontal ou erro JS observado. Os desenhos da missão 2 refluem verticalmente nas telas estreitas. |

Viewports: 320×740, 390×844, 768×900, 740×360, 1280×720. Testes simulados no Chrome, não uma certificação formal WCAG nem ensaio em aparelhos físicos. O estado anterior da atividade é mantido; arquivos de QA e dados fictícios de identificação não são publicados.

## Referências

- OMG. Unified Modeling Language, versão 2.5.1. https://www.omg.org/spec/UML/2.5.1/
- Mermaid. Class diagrams. https://mermaid.js.org/syntax/classDiagram.html
- Plano de ensino PPI I, unidade U4, e snapshot canônico da Aula 09 v1.9.
