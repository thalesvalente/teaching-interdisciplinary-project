# Aula 10 — verificação da entrega v1.0

Data: 01/12/2026. Escopo: novo laboratório UML e seu acesso pelo portal, sem alterações nos materiais das aulas anteriores. Base de continuidade: Aula 09 v1.9.

## Gates de conteúdo e comportamento

| Gate | Verificação executada | Resultado |
|---|---|---|
| Modelo de origem | Conferência das 16 tabelas (8 por trilha), 15 relações do DER, mapeamento de atributos, multiplicidades e recortes; os exemplos projetam apenas linhas da base fictícia. | PASS |
| Material didático | 8 estudos, 18 passos guiados ao todo, 32 questões (4 alternativas e 2 pistas cada), 23 SVGs gerados com Mermaid correspondente; hipótese de herança separada; solução de evolução não exposta na navegação de consulta antes da conclusão. | PASS |
| Estado e nota | Execução para as 32 questões: bloqueio antes do estudo, erro, revisão, pista, acerto, bloqueio de pontuação duplicada, cada nota de 0 a 10 e XP de 0 a 100; persistência e isolamento entre trilhas. | PASS |
| Identificação | Formato, confirmação, normalização ITA e duplicidade; duas matrículas sintéticas por comprovante de teste. | PASS |
| PDFs | Dez comprovantes reais gerados (parciais e finais para ambas as trilhas, com 1, 3, 7, 13 e 16 questões concluídas); extração docente retornou 20 vínculos, 0 erros. Arredondamento conferido pelo gabarito, 40 páginas analisadas sem caixas de texto fora da página. | PASS |
| Portal | A09 preservada; novo cartão e destaque A10, busca informa 10 aulas. | PASS |

## Teste em navegador

Prévia HTTP local, Chrome, usando somente matrículas fictícias para QA.

- EDA: estudo de todas as missões, 16 respostas, erro e duas pistas na primeira questão; resultado final 10,00/100 XP.
- Memórias Quilombolas: estudo de todas as missões, 16 respostas, pistas em múltiplas questões; resultado final 10,00/100 XP.
- Download efetivo de PDF parcial e dos dois PDFs finais; restauração após recarregar; a troca de trilha manteve as pontuações e identificações independentes.
- Consulta UML, troca de tabela, DER × UML, regras, ampliação e enquadramento, legenda, zoom, setas de navegação do visualizador; a evolução de referência apareceu após a conclusão da quarta missão.
- Visualização de desktop (Chrome, largura útil de 1348 px): cabeçalho, estudo, questões, resultado e diagrama completo. Revisão de contraste visual, disposição do modelo, fundo dos compartimentos e separação dos rótulos de associação.
- Viewports de 320, 390 e 768 px por meio de frames de teste: estudo e questões, visualizador enquadrado, zoom e rolagem interna. Depois da correção de quebra de títulos longos, a largura do documento coincide com a largura útil do viewport. Foram conferidos os dois percursos concluídos em 320 px. As tabelas e os diagramas têm rolagem local quando necessário.
- Não foram observados erros JavaScript atribuíveis à página da Aula 10 durante a execução das duas trilhas.

A verificação de acessibilidade cobre reflow, controles com rótulos, foco visível, teclado, modal de legenda e descrição textual de diagramas. Não equivale a auditoria formal da WCAG 2.2 AA, e não houve teste em hardware físico nem em todos os motores de navegador. O escore é de uma atividade formativa, cliente local, não uma prova com autenticação ou supervisão.

## Reproduzir

Da raiz do repositório:

```sh
python docs/aula10/gerar-conteudo.py
node --check lessons/aula-10-diagrama-de-classes/estado.js
node --check lessons/aula-10-diagrama-de-classes/laboratorio.js
node tests/aula10-state-pdf.cjs tmp/aula10-qa
python docs/aula10/extrair-notas-pdf.py tmp/aula10-qa --saida tmp/aula10-qa/notas.csv
```

Requer Python 3, Graphviz, Node.js e pypdf para a extração. Execute o navegador na página e percorra os casos no roteiro acima para complementar os testes automatizados. Os PDFs de QA e as matrículas sintéticas de teste não são publicados como entregas. Sem novas dependências de produção; a cópia local do pdf-lib reutiliza a mesma versão e licença da Aula 09.
