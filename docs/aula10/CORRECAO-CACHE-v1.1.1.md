# Correção de inicialização — Aula 10, revisão 1.1.1

**01/12/2026.** A captura enviada pelo docente mostra a página v1.0 (rodapé e controles antigos), com os contêineres de missões, estudo e consulta vazios. O código v1.1 registrava eventos em seis novos controles antes da renderização; quando o navegador conservava o HTML v1.0 e carregava o JS atualizado pelo caminho sem versão, a primeira referência a um controle ausente interrompia a execução.

A revisão 1.1.1:

- mantém os atalhos opcionais e compatíveis com o HTML 1.0; o caminho anterior continua funcionando;
- publica o mesmo aplicativo em arquivo de nome versionado (laboratorio-r111.js), referenciado pelo HTML atualizado, e atualiza as referências do CSS e conteúdo;
- mostra uma mensagem de carregamento com caminho de recuperação caso a inicialização não seja concluída;
- mantém a chave de armazenamento, as respostas, as notas, os modelos, o gabarito e o PDF da avaliação v1.0.

**QA:** prévia serviu a cópia exata do HTML 1.0 com os recursos atuais e o novo HTML 1.1.1, lado a lado em 390 px. Em ambos, quatro missões, estudos EDA e Memórias, diagramas e consulta renderizaram sem erro observado ou rolagem horizontal do documento. O estado anterior permaneceu disponível. Com novo grupo exclusivamente fictício no HTML legado, foram explorados os dois passos e respondida a primeira questão, com 0,63/10 e feedback correto. A mensagem de carregamento do HTML novo desapareceu após a inicialização. A suíte de estado/PDF também foi reexecutada.

Para manutenção, preserve a compatibilidade do caminho sem versão, mantenha a cópia versionada idêntica à fonte da mesma revisão e teste o HTML anterior com os recursos publicados. Não é necessário limpar o armazenamento do navegador; se uma cópia antiga continuar sendo exibida, abra laboratorio.html?rev=111.
