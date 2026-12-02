# Aula 10 — Do DER ao diagrama de classes

IFMA · Campus Itapecuru-Mirim · PPI I. Versão do laboratório: PPI-A10-LAB-1.0.

## Uso

Abra [laboratorio.html](laboratorio.html). Escolha EDA ou Memórias Quilombolas. Em cada missão, percorra os exemplos, consulte os diagramas e as tabelas, responda às quatro questões e revise com as pistas. A ordem das alternativas é sorteada e mantida no navegador; identificadores canônicos são preservados no comprovante. A nota vai de 0 a 10, com 0,625 ponto (6,25 XP) por questão resolvida. Pistas e novas tentativas não retiram pontos.

A equipe pode consultar toda a aula antes de preencher a identificação. Para gerar um comprovante, confirme as matrículas completas (8 algarismos + .ITA + 4 algarismos), sem repetição. O gerador faz a validação de formato, não confirma identidade no SUAP. O PDF informa trilha, atividade, versão, situação parcial/concluída, matrículas, nota e os 16 IDs de questão com respostas e pontuação. A conferência docente pode recalcular a nota com o gabarito. O comprovante não é assinado digitalmente nem prova autoria; avaliação e entrega permanecem sob orientação docente.

O prompt da missão 4 contém somente os modelos didáticos e o novo requisito. O uso de IA externa é **opcional**; não há integração automática. Nunca inclua dados pessoais ou relatos reais. Ao resolver as quatro questões da missão 4, uma evolução de referência e casos de teste ficam disponíveis para comparação e exportação Markdown.

## Funcionamento técnico

- HTML, CSS, JavaScript, SVG e pdf-lib versionado localmente; sem CDNs, chamadas de API ou telemetria.
- Dados/estudos/questões em `conteudo.js`, derivados da base canônica da Aula 09. As operações são propostas de comportamento.
- Estado independente por trilha em `localStorage`, chave `ppi-a10-lab-2026-v1`. Novo grupo limpa **somente** a trilha atual após confirmação. Navegação privada, limpeza do armazenamento ou troca de navegador podem apagar/perder o estado.
- `estado.js`: validação, histórico de tentativas, pontos, contrato do PDF; `laboratorio.js`: interface, consulta e visualizador; `pdf-report.js`: gera o documento.
- O visualizador permite zoom (10–400%), enquadramento, ajuste à largura, rolagem, toque, arraste e teclado. Há texto alternativo e descrição das classes, relações e código Mermaid.
- Para funcionar offline, mantenha juntos todos os arquivos desta pasta e abra `laboratorio.html`. Os links de referências e do portal dependem do acesso externo. Sem armazenamento do navegador, o estudo continua, mas gere o comprovante antes de fechar.
- `pdf-lib.min.js`: mesma biblioteca local usada na Aula 09, licença em `LICENSE-pdf-lib.md`.

## Manutenção

O roteiro, os modelos, a base de origem e o gabarito ficam em [docs/aula10](../../docs/aula10/). Para regenerar os dados e SVGs, execute da raiz: `python docs/aula10/gerar-conteudo.py` com Python 3 e Graphviz. Confira as diferenças nos artefatos gerados; alterações nas respostas ou critérios devem receber nova versão. Testes e instruções em [QA.md](../../docs/aula10/QA.md).

### Revisão 1.1 — 01/12/2026

Aprimoramentos no percurso e na consulta móvel: seleção da trilha antes do início, barra compacta de navegação e nota, apoio recolhível nas questões, leitura de registros em cartões, descrição das relações nos dois sentidos, retorno rápido à atividade e evolução. O contrato de avaliação continua v1.0, com progressos, questões, alternativas, gabarito, modelos e PDFs preservados. Consulte [a revisão pedagógica e de usabilidade](../../docs/aula10/REVISAO-PEDAGOGICA-USABILIDADE-v1.1.md).

### Revisão 1.1.1 — correção de cache

A inicialização aceita o HTML v1.0 eventualmente retido no cache; o HTML novo usa um nome de arquivo JS versionado. Não houve mudança no estado ou contrato de avaliação. [Registro da correção](../../docs/aula10/CORRECAO-CACHE-v1.1.1.md).

### Slides interativos — Aula 10

[Abrir slides](slides.html). 31 telas com duas trilhas, exemplos guiados do laboratório, checagens formativas sem nota (incluindo três casos contrastantes de associação/agregação/composição), diagramas ampliáveis e notas do professor (N). Use as setas, a lista de páginas e F para tela cheia. Em telas estreitas, modo de leitura vertical. O HTML é autônomo e a navegação dos slides não altera a atividade, o gabarito, o progresso ou o PDF. [Roteiro e verificação](../../docs/aula10/SLIDES-ROTEIRO-E-QA.md).

### Revisão didática de 02/12/2026 (slides 1.1.1, laboratório 1.1.2)

Os três exemplos de associação, agregação compartilhada e composição agora são derivados da mesma fonte para slides, estudo da missão 2 e legenda. A teoria diferencia o DER conceitual do modelo lógico (PK/FK), classes comuns de vínculo e a notação especial de classe de associação. O aluno pode voltar aos slides pelo cabeçalho da atividade. A avaliação permanece PPI-A10-LAB-1.0; nenhum progresso é reiniciado. [Revisão pedagógica integrada e QA](../../docs/aula10/REVISAO-INTEGRADA-2026-12-02.md).
