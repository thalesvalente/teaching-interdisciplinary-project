# PPI I — Aula 10 · Slides interativos v1.0

**Tema:** Do DER ao diagrama de classes. **Público:** 2º ano do Técnico em Informática integrado. **Docente:** Thales Levi Azevedo Valente. **Duração:** 50 min de referência (explicação e início das missões; continuação conforme prazo orientado).  
**Fonte:** atividade PPI-A10-LAB-1.0, revisão da interface 1.1.1. O material segue a U4 — Modelagem conceitual e de domínio — do plano de ensino. Não modifica notas, cronograma institucional ou gabarito.

[Abrir os slides](../../lessons/aula-10-diagrama-de-classes/slides.html) · [Abrir o laboratório](../../lessons/aula-10-diagrama-de-classes/laboratorio.html)

## Roteiro para o docente

| Tempo de referência | Slides | Conteúdo / prática | Questões do laboratório |
|---|---:|---|---|
| 0–3 min | 01–02 | Retomada da Aula 09; escolha da trilha e objetivos | — |
| 3–15 min | 03–09 | DER × UML; classe, objeto, atributos, operações, visibilidade, tipos; exemplo e checagem | 01–04 |
| 15–25 min | 10–16 | Leitura das multiplicidades, classe de vínculo, associação, agregação, composição e generalização; exemplo | 05–08 |
| 25–35 min | 17–21 | Responsabilidade, encapsulamento, invariantes; exemplos de validação e limites | 09–12 |
| 35–48 min | 22–26 | Requisito novo, exemplo, Mermaid, IA opcional e testes de aceitação/rejeição | 13–16 |
| 48–50 min | 27 | Síntese e orientação para comprovante | 16/16 |

Utilize as telas de **apoio** quando a turma precisar de retomar um conceito. As notas docentes ficam disponíveis pelo botão **Notas** ou tecla N. O percurso pode ser alternado entre explicação e início da missão; não é exigido que o estudante realize as duas trilhas nem que toda equipe termine as dezesseis questões no mesmo tempo de aula.

## Matriz de alinhamento pedagógico

| Missão | EDA — Evasão e Permanência Estudantil | Mapa de Memórias Quilombolas | Evidência da aprendizagem |
|---|---|---|---|
| 1 | Curso CU01/CU02, Campus C01, assinatura de operação | P01/P02 e REL01/REL02, localização e histórias; assinatura de operação | Distinguir classe/objeto/atributo/operação; interpretar referência versus associação. |
| 2 | EST001, M001 e M003; Desempenho como resultado do par | T02, REL01/T02 e REL02/T02; RelatoTema | Interpretar multiplicidades dos dois lados e diferenciar vínculo de tipo. |
| 3 | M005/TU02/AC02 e D09/AC05: exemplo de incompatibilidade | REL01, F01/F02 e MD01/MD02: condições de publicação | Identificar a responsabilidade, validar valores e regras. |
| 4 | M003/D05 consolidado e dois bimestres hipotéticos | MD01 em dois relatos hipotéticos, legendas independentes | Propor evolução, justificar relações e testar duplicidade e preservação de regras. |

As 16 tabelas, os 18 passos de exemplos guiados, as classes, os 21 recortes UML atuais/hipotéticos, as regras e os dois novos requisitos foram incorporados diretamente dos dados do laboratório. A extensão evoluída é reservada à atividade, que a disponibiliza após a conclusão da missão 4. A herança é rotulada como hipótese; os símbolos de agregação e composição não alteram o modelo original. Nos recortes simplificados da apresentação, somente nomes, associações ou membros relevantes são exibidos, com acesso ao SVG completo e indicação da quantidade exata de classes. As duas checagens interativas por trilha são formativas, sem pontuação, e não reproduzem perguntas avaliativas.

## Operação

- HTML autônomo com CSS, dados e scripts incorporados, sem CDN nem chamada a serviço externo necessária. Pode ser aberto localmente; os links para a atividade dependem de os arquivos estarem no mesmo diretório ou do portal.
- Selecione EDA ou Memórias no topo. Use Anterior/Próximo, lista de slides, setas direita/esquerda, N (notas), F (tela cheia).
- No modo de leitura móvel: conteúdo vertical, atalhos fixos quando há espaço, menu Ferramentas, rolagem localizada em tabelas/diagramas e botão Ampliar.
- A navegação, os passos formativos e o contraste são independentes do armazenamento da avaliação. Não há exportação de nota nos slides. Ao abrir a atividade, selecione a mesma trilha.
- Referências técnicas já presentes no laboratório: OMG UML 2.5.1, Mermaid Class diagrams, documentação canônica dos dois modelos.

## Verificação executada antes da publicação

- Comparação automatizada: dados incorporados são idênticos aos campos correspondentes da atividade; sem banco de perguntas, gabarito ou solução evoluída. Sintaxe JS, quantidade de slides, quatro chamadas para as missões, ponte com laboratório, 21 recortes e ausência de dependências remotas verificados.
- Chrome: 306 estados finais conferidos por navegação real, somando 27 slides × duas trilhas × cinco viewports (320×740, 390×844, 768×900, 740×360 e 1280×720), mais todos os passos guiados nas extremidades de 320 e 1280 px. Nenhum documento com excesso de largura ou conteúdo fora da área do slide; fator mínimo interno de ajuste no canvas 1280×720: 0,95. Também foram percorridos os 72 estados (todas as telas, passos e checagens) em desktop no ciclo anterior de revisão.
- Teste de ferramentas em 320 px: modal UML e zoom, leitura do diagrama, notas do professor, consulta de tabela, checagem incorreta/correta. O recorte de vínculo de Memórias contém as três classes esperadas e as multiplicidades corretas.
- Revisão visual tornou mais claros os slides de classe de vínculo e responsabilidades substituindo diagramas excessivamente densos por recortes legíveis, deixando a ampliação do original disponível.
- Nenhum erro JS observado nas verificações; inicialização com mensagem de recuperação e HTML autônomo eliminam a dependência da combinação de versões de scripts externos.
- Limites: dimensões simuladas no Chrome, não testes em aparelhos físicos nem certificação WCAG. Tempo de aprendizagem deve ser ajustado à turma.

**Decisão:** aprovado no escopo pedagógico, funcional e responsivo. A publicação acrescenta os slides ao portal sem tocar nos arquivos do laboratório ou nas demais aulas.
