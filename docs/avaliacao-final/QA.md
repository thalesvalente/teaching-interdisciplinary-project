# Verificação — avaliação integradora 1.0

- 40 questões (20 por trilha), 5 missões, um gabarito por questão, alternativas embaralhadas em cada tentativa e consequências específicas.
- Conteúdo revisado para a continuidade da Aula 08 (evidências/requisitos), Aula 09 (DER, entidades, modelo relacional) e Aula 10 (UML, operações e relações). Diferenças de exemplos são declaradas como hipóteses ou registros fictícios.
- node tests/ppi-final.cjs: PASS. Correção 0–10 por trilha, 6,0 → 8,5 → 2,0 mantém 8,5; idempotência, conflito de ID, separação de matrículas, credencial inválida e recebimento desligado. Banco nos HTMLs e backend é igual.
- Chrome: duas trilhas completas, três tentativas locais, PDFs com download efetivo, max 8,5 e três tentativas. Reteste em cinco viewports (320×740, 390×844, 768×900, 740×360, 1280×720): feedback específico, sem transbordamento de documento nos estados observados. Após melhoria do foco, percurso integral de 20 decisões em 320 px com 10 acertos e 5,0, sem erros de estado/recorte. Os testes são simulações, não certificação WCAG.
- Extrator de PDFs de teste: três tentativas com 6,0, 8,5 e 2,0; uma matrícula, 8,5, zero pendências. Não verifica autenticidade de PDFs locais.
- Google Planilhas: as três novas abas e cabeçalhos verificados em produção e QA; todas sem linhas de notas. Estrutura/metadados das abas anteriores preservados. Sem escrita de dados de estudantes.
- Apps Script real: NÃO IMPLANTADO. O acesso ao editor redirecionou para a documentação pública. Testes backend são mocks. Modo local está separado e não promete recebimento.

## Revisão v1.1 — realização coletiva

- Modal de cadastro: 1–30 matrículas distintas, confirmação, remoção/adicionais, nova formação apenas antes de começar; a composição é imutável por tentativa.
- Chrome: uma equipe fictícia de três integrantes, rejeição de matrícula duplicada, 20 respostas, resultado 7,0, download efetivo de PDF, retorno a formação individual e nota 7,0 atribuída ao integrante. Cinco viewports (320, 390, 740, 768, 1280 px) com três integrantes, sem overflow horizontal do modal ou documento.
- Testes do backend em mock: tentativa coletiva 7,0 preserva nota prévia 8,5 do primeiro integrante e eleva a nota do segundo a 7,0; reenvio idempotente, composição alterada rejeitada, credenciais/duplicatas recusadas sem gravação; nova tentativa 9,5 atualiza as duas matrículas. O resultado coletivo não expõe notas individuais anteriores.
- Extrator: três PDFs (um legado individual e dois de equipes), uma cópia duplicada, 3 matrículas e melhores notas 8,0, 7,0 e 7,0; zero pendências.
- Não alteramos as abas da planilha. A versão do banco continua PPI-FINAL-1.0. Backend integrado v1.1 ainda não implantado; a publicação HTML funciona em modo local.

## Revisão v1.2 — diagramas e comprovante

- Todos os 24 itens das missões de modelagem (12 por trilha) têm modelo inicial, três propostas gráficas e comparação com o modelo de referência após a confirmação. O banco, gabarito, estados de tentativa e regras de pontuação foram preservados.
- Teste de Chrome: cadastro sem nome recusado, três integrantes fictícios aceitos, 20 respostas EDA, comparação visual antes/depois da confirmação, nota 4,0 e download PDF efetivo. Trilhas testadas em 320 e 390 px; Memórias também em 740, 768 e 1280 px. Sem transbordamento horizontal nos estados de diagramas observados; ambas as trilhas completas com resultados corretos.
- PDF único em A4, nomes e matrículas de todos os integrantes, nota e XP, missões, respostas, rodapé paginado. PDFs sintéticos com 3 e 30 membros (3 e 5 páginas) extraídos em 2 tentativas válidas, 33 matrículas, zero pendências. Campos estruturados PDF-2 preservados; extrator continua aceitando PDF-1.
- Nomes declarados no navegador e PDF, não enviados ao Apps Script. Tentativas antigas não são descartadas e podem completar os nomes antes de emitir novo PDF. Apps Script permanece não implantado; não houve escrita de notas.
