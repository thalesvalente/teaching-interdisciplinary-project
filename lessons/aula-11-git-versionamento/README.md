# Aula 11 — Git e versionamento de código

IFMA · Campus Itapecuru-Mirim · PPI I. Laboratório Vivo v1.1.0.

- [Aula interativa](index.html): 50 min, seis missões, abertura diagnóstica, duas questões de transferência no fechamento (dez questões formativas ao todo).
- [Modo professor](index.html?modo=docente): acesso direto às etapas, cronômetro indicativo, previsão e revelação; sem registrar desempenho discente.
- [Guia docente e pedagógico](pedagogia.html): objetivos OA11.1–OA11.6, notas NP-00–NP-07, matriz de evidências, gabarito, sete artigos científicos e referências técnicas.
- [Cartões de leitura e previsão](cartoes.html): alternativa de baixo recurso, imprimível, sem JS obrigatório.
- [Pacote offline](aula11-offline.zip): descompacte todos os arquivos, abra aula-11-git/index.html. Referências externas e link do portal exigem rede apenas se abertos.

## Modelo

O simulador é uma aplicação estática HTML/CSS/JS. Não usa shell, Git real, rede para executar comandos, GitHub real, contas, dados sensíveis ou backend. `engine.js` implementa o modelo determinístico de commits e seus pais, os snapshots da pasta/índice, referências locais/remotas, clone, operações locais, sincronização linear, branches, resolução do conflito didático e fluxo de PR. Não é uma implementação geral do Git: os comandos são restritos aos cenários, as saídas são resumidas e a resolução de merge cobre o exemplo de linhas correspondentes. `content.js` define e valida 21 etapas, 36 operações e as questões; `app.js` apresenta e transforma esses estados com grafos responsivos e inspeção de commits; `progress.js` mantém primeiro resultado e revisões separados; `pdf-report.js` usa a mesma cópia licenciada do pdf-lib da Aula 10.

O cenário principal é fictício: C1–C7 no Mapa de Memórias, exemplos isolados de histórico e clonagem, e dois casos de transferência (EDA e documentação). O histórico independente da M1 é rotulado; D2 da M2 não interfere no checkpoint C1. C6 tem pais C4 e C5; C7 existe somente no remoto ao finalizar a PR. O checkpoint que limpa C2 preserva uma cópia fictícia das edições pendentes.

## Avaliação

Primeira previsão correta = 1 ponto de desempenho formativo (0–10); correções em revisão não alteram o indicador inicial. Progresso somente no navegador. O modo professor é independente. Comprovante único A4, opcionalmente identificado (1–30 integrantes), anônimo por padrão, sem armazenamento dos identificadores nem envio automático. Não é lançamento no SUAP, prova de autoria, comprovação de execução real do Git ou avaliação empírica da eficácia didática.

## Geração e testes

Na raiz do repositório:

```sh
node docs/aula11/gerar-materiais.cjs
python docs/aula11/gerar-offline.py
node tests/aula11-git.cjs
node tests/aula11-git-real.cjs
```

O último é um oráculo opcional no executor Linux, usando Git real exclusivamente em repositórios sintéticos temporários e remotos de pasta local; não se conecta ao GitHub e não faz parte do site. O teste de PDF aceita opcionalmente um diretório de saída de PDFs sintéticos. O ZIP embute a cópia licenciada da dependência PDF (a licença acompanha o pacote).

Documentos: [planejamento original](../../docs/aula11/PLANEJAMENTO-PEDAGOGICO.md), [validação](../../docs/aula11/QA.md), [padrão reutilizável de notas pedagógicas](../../docs/aula11/PADRAO-NOTAS-PEDAGOGICAS.md).
