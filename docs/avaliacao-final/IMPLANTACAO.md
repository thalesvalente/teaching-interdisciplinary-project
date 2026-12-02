# PPI I — avaliação integradora · implantação

**Banco:** PPI-FINAL-1.0. **Interface e integração:** v1.2 (diagramas interativos e PDF único, individual, dupla ou grupo). O material tem 20 questões por trilha (40 no banco), cinco missões, 0,5 ponto por primeira resposta correta em uma tentativa e novas tentativas ilimitadas. A nota final de cada matrícula é a maior nota de uma tentativa completa, individual ou coletiva, independentemente da trilha. Não some as duas trilhas. É avaliação formativa com feedback imediato, não prova supervisionada: as respostas e o gabarito estão acessíveis ao cliente, portanto a solução não prova autoria nem ausência de consulta.

## Escopo da planilha

A planilha PPI I — Laboratório Vivo 2026.2 — Produção (NOVO) e a cópia QA — DADOS FICTÍCIOS já receberam três abas vazias, sem modificação nas demais abas e sem notas de teste.

- PPI_FINAL_ACESSOS: uma matrícula e um código individual do aluno (privado).
- PPI_FINAL_TENTATIVAS: uma linha por integrante da tentativa completa, com mesmo TENTATIVA_ID, respostas, nota, data e recibo compartilhados.
- PPI_FINAL_MELHORES: uma linha por matrícula; maior EDA, maior Memórias, nota final e id da tentativa vencedora.

O servidor valida todos os códigos individuais e a composição de 1 a 30 integrantes distintos, e recusa reuso de um ID com integrantes diferentes. Registra toda a equipe em uma única escrita de linhas, mantendo a maior nota separadamente por matrícula. O servidor recalcula o resultado a partir das respostas, não recebe uma nota informada pelo navegador; usa bloqueio para evitar duplicação e reenvio idempotente. A coluna Nota Final é numérica, 0 a 10. Ausência de tentativa não é zero. Empate mantém o primeiro registro de maior nota; a quantidade de tentativas permanece auditável. O PDF local não comprova recebimento central. O código individual é necessário porque uma matrícula conhecida não prova identidade.

## Instalação única (Google Apps Script)

1. Na conta proprietária, crie **um novo projeto** no Apps Script chamado PPI I — Avaliação Integradora 2026.2. Não sobrescreva o projeto antigo.
2. No editor, substitua o conteúdo padrão de Code.gs por **Implantacao-unica.gs** deste diretório. Alternativamente, use Code.gs, Banco.gs e o arquivo HTML Index da pasta lessons/avaliacao-final-ppi/appscript; não combine as duas opções.
3. Opcionalmente exiba appsscript.json e preserve o manifesto fornecido. O escopo requerido é spreadsheets, que permite acesso a todas as planilhas acessíveis à conta proprietária; o código restringe a operação à planilha configurada. Autorize apenas se concordar.
4. Em Configurações do projeto → Propriedades do script, crie PPI_FINAL_SHEET_ID com o ID da **planilha QA** (URL da planilha entre /d/ e /edit) e PPI_FINAL_ENABLED = false.
5. No editor execute prepararFinal_ para conferir a estrutura. Insira exclusivamente matrículas fictícias na aba PPI_FINAL_ACESSOS, QA. Execute gerarCodigosFinal_ para gerar códigos para as matrículas da aba (não substitui códigos existentes).
6. Habilite PPI_FINAL_ENABLED = true **apenas na QA** e implante nova versão como aplicativo da web, executar como proprietário, inicialmente "Somente eu". Abra o /exec, teste código incorreto, duas trilhas, 3 tentativas (6,0 → 8,5 → 2,0), equipe de dois ou três com diferentes melhores notas anteriores, duplicação de reenvio, matrícula duplicada e PDF. A maior nota deve permanecer 8,5.
7. Para liberar produção, configure o ID da planilha de produção **somente após QA PASS**, desabilite durante a preparação, preencha exclusivamente a lista de matrículas autorizadas e gere os códigos privados. Distribua cada código exclusivamente ao próprio estudante. Não compartilhe a planilha.
8. Após autorização expressa do titular para o aplicativo executar como proprietário e aceitar envios dos estudantes, habilite a versão de produção e configure o acesso apropriado à turma. O recebimento rejeita chamadas sem código individual válido. Se disponível, prefira acesso institucional (não acesso global); confirme que um aluno pode abrir e enviar uma tentativa real. Não habilite acesso anônimo sem autorização e homologação.
9. Na página do portal, associe o link /exec confirmado como versão conectada. O link atual abre a prévia local, que não grava na planilha.

O código não contém IDs de planilhas privadas, e não armazena as credenciais no navegador. A planilha privada é a fonte docente de verdade. O grupo abre a janela Cadastro de integrantes, informa e confirma a matrícula e o código de cada aluno, escolhe uma trilha, confirma decisões e envia a tentativa completa. A composição não muda durante uma tentativa; uma nova formação inicia nova tentativa. O comprovante único A4 lista os nomes declarados, todas as matrículas, a nota coletiva, as missões e as respostas. Os nomes são usados apenas no navegador e no PDF, não transmitidos ao servidor. Em grupo não são exibidas as notas individuais anteriores. Em nova sessão, autentique-se novamente para consultar a maior nota central. Não use computadores compartilhados sem tomar cuidado com o histórico local; prefira sessão privada.

## Contingência imediata

A página HTML estática permite realizar ambas as trilhas e gerar PDFs locais com as respostas e nota recalculável. A equipe baixa um PDF com todas as matrículas e entrega conforme orientação. O extrator suporta os comprovantes individuais anteriores (PDF-1) e os novos comprovantes (PDF-2). O docente reúne os PDFs em pasta ou ZIP e roda:

    python docs/avaliacao-final/extrair-notas.py entregas.zip --saida melhores.csv

O script recalcula a nota pelo banco, deduplica tentativas, distribui o resultado comum a todos os integrantes e mantém a maior nota por matrícula. Se o mesmo ID tiver composições diferentes, coloca-o em pendência. Resultados locais são documentais e dependem de conferência docente (PDF pode ser alterado). Recibos registrados devem ser comparados com a planilha. Não importa notas automaticamente no SUAP.

## Testes

    python docs/avaliacao-final/gerar-banco.py
    python docs/avaliacao-final/gerar-html.py
    node tests/ppi-final.cjs

A execução local verifica as duas trilhas, gabarito, pontos, maior nota intertrilha, tentativas inferiores, idempotência, isolamento entre matrículas, credenciais e trava de recebimento. A publicação online do Apps Script e o envio real dependem de acesso ao editor e autorização de escopo; não foram realizados nesta sessão. As abas foram preparadas pelos conectores sem dados de estudantes ou notas fictícias.

Referências: https://developers.google.com/apps-script/guides/web ; https://developers.google.com/apps-script/guides/html/communication ; https://developers.google.com/apps-script/reference/lock/
