# Verificação — avaliação integradora 1.0

- 40 questões (20 por trilha), 5 missões, um gabarito por questão, alternativas embaralhadas em cada tentativa e consequências específicas.
- Conteúdo revisado para a continuidade da Aula 08 (evidências/requisitos), Aula 09 (DER, entidades, modelo relacional) e Aula 10 (UML, operações e relações). Diferenças de exemplos são declaradas como hipóteses ou registros fictícios.
- node tests/ppi-final.cjs: PASS. Correção 0–10 por trilha, 6,0 → 8,5 → 2,0 mantém 8,5; idempotência, conflito de ID, separação de matrículas, credencial inválida e recebimento desligado. Banco nos HTMLs e backend é igual.
- Chrome: duas trilhas completas, três tentativas locais, PDFs com download efetivo, max 8,5 e três tentativas. Reteste em cinco viewports (320×740, 390×844, 768×900, 740×360, 1280×720): feedback específico, sem transbordamento de documento nos estados observados. Após melhoria do foco, percurso integral de 20 decisões em 320 px com 10 acertos e 5,0, sem erros de estado/recorte. Os testes são simulações, não certificação WCAG.
- Extrator de PDFs de teste: três tentativas com 6,0, 8,5 e 2,0; uma matrícula, 8,5, zero pendências. Não verifica autenticidade de PDFs locais.
- Google Planilhas: as três novas abas e cabeçalhos verificados em produção e QA; todas sem linhas de notas. Estrutura/metadados das abas anteriores preservados. Sem escrita de dados de estudantes.
- Apps Script real: NÃO IMPLANTADO. O acesso ao editor redirecionou para a documentação pública. Testes backend são mocks. Modo local está separado e não promete recebimento.
