# PPI I — Laboratório Vivo Integrador

[Abrir a avaliação (modo local)](index.html). Realização individual, em dupla ou grupo de até 30 integrantes, com matrícula confirmada de cada participante antes da tentativa. Duas trilhas equivalentes, cinco missões, 20 questões por tentativa e 10 pontos. A primeira resposta confirmada vale 0,5 se correta; o feedback visual vem em seguida. Novas tentativas são livres. Cada integrante recebe a nota da tentativa coletiva; a maior nota concluída prevalece por matrícula entre as duas trilhas, independentemente da formação. Um PDF lista todos os integrantes. A composição fica fixa após iniciar a tentativa. O PDF local não confirma recebimento.

O Apps Script está implementado em appscript/ (versão conectada ainda não implantada). A planilha particular do professor possui abas PPI_FINAL_ACESSOS, PPI_FINAL_TENTATIVAS e PPI_FINAL_MELHORES. [Instruções, segurança e contingência](../../docs/avaliacao-final/IMPLANTACAO.md).

O conteúdo deriva de docs/avaliacao-final/gerar-banco.py, banco.json e gerar-html.py. O gabarito no cliente é necessário ao feedback imediato; não é uma prova supervisionada. Use apenas registros e entrevistas fictícios dos casos. Não publique matrículas, códigos individuais ou notas.

O PDF utiliza a cópia local licenciada de pdf-lib 1.17.1 da Aula 10. Na versão Apps Script, o carregamento é feito a partir do mesmo arquivo do portal HTTPS.
