# PPI I — Aula 10: do DER ao diagrama de classes UML

**IFMA · Campus Itapecuru-Mirim · Técnico em Informática integrado ao Ensino Médio.**

**Revisão didática 1.1.2 · 02/12/2026 (modelos e avaliação v1.0).**

[Abrir o Laboratório Vivo](https://thalesvalente.github.io/teaching-interdisciplinary-project/lessons/aula-10-diagrama-de-classes/laboratorio.html).

## Finalidade e continuidade

Aula de 50 minutos, preparada como continuidade da Aula 09, que apresentou o DER e o modelo lógico dos dois projetos. Corresponde à Unidade U4 do plano de ensino PPI I: classes, objetos, responsabilidades e rastreabilidade entre requisitos, dados e POO. É uma proposta de replanejamento didático; não altera o plano SUAP, o instrumento PPI1-4C ou notas anteriores.

Os modelos são pedagógicos, com operações propostas (contratos de comportamento, não implementações). O modelo conceitual de domínio da UML não é um esquema de tabelas: uma associação representa vínculos entre objetos; suas PK/FK continuam no modelo de persistência. Classes comuns representam vínculos associativos para facilitar a rastreabilidade. Não se deduz composição ou herança automaticamente das FKs. As cardinalidades são mantidas desde o DER consolidado da Aula 09; os exemplos de generalização são hipóteses separadas. As classes de vínculo sem atributos ou operações próprios têm compartimentos vazios.

O snapshot `base-aula09.json` foi extraído da Aula 09 v1.9 no commit `bf5eb2243a2289fdc87dd348b51ceb39e42c7be2`, SHA do HTML `8c8b7b39704d04680646298c9774d20c4af3da96`. Todos os dados são fictícios.

## Roteiro e objetivos

| Tempo | Missão | Resultado esperado |
|---|---|---|
| 0–3 min | Identificar equipe e trilha | Selecionar o projeto |
| 3–15 min | Classes e objetos | Distinguir classe, objeto, atributo, tipo, operação e visibilidade |
| 15–25 min | Relacionamentos | Ler associação, multiplicidade e generalização; diferenciar agregação e composição |
| 25–35 min | Responsabilidades | Verificar regras, encapsulamento e condições de aceitação |
| 35–48 min | Evolução com IA | Escolher extensão, testar e comparar o modelo |
| 48–50 min | Comprovante e síntese | Baixar PDF da atividade |

## Notação

- Um retângulo de classe tem compartimentos para nome, atributos e operações. Atributos: `-nome: String`; operações: `+aceita(d: Disciplina): Boolean`. + indica público; - privado; # protegido; ~ visibilidade de pacote.

- Em cada associação, a multiplicidade junto à classe B indica quantos objetos B podem se ligar a um objeto A. 0..*, 1..*, 0..1, 1 e 0..4 seguem essa leitura. Usamos traço contínuo sem indicar navegabilidade.

- Triângulo vazio aponta para a classe geral. O losango vazio indica agregação compartilhada: a semântica precisa depende do domínio, não implica exclusividade ou exclusão. O losango preenchido indica composição: no máximo um proprietário composto simultâneo; a exclusão do todo elimina as partes ainda ligadas. Se permitido pelo modelo, uma parte pode ser destacada antes da exclusão. Ambos os losangos ficam junto ao todo (OMG UML 2.5.1, seção 11.2.3).

- Os SVGs são derivados dos mesmos membros, relações e multiplicidades usados para gerar o Mermaid. O código Mermaid escreve o tipo antes do nome de alguns membros e separa o tipo de retorno por um espaço; a notação visual segue a forma UML nome: tipo. As figuras podem mostrar compartimentos vazios e assinaturas quebradas em linhas apenas para leitura.

### Exemplos formativos de relações (fora dos modelos dos projetos)

É apenas vínculo? Associação. É todo–parte sem propriedade exclusiva? Agregação é opcional. Propriedade exclusiva e exclusão das partes ainda ligadas? Composição.

#### Associação simples

Há apenas um vínculo; não existe intenção todo–parte.

```mermaid
classDiagram
    Professor "0..*" -- "0..*" Disciplina : leciona
```

Um professor pode lecionar zero ou várias disciplinas; uma disciplina pode ter zero ou vários professores.

Excluir um professor não significa excluir a disciplina. A associação não define essa regra.

#### Agregação compartilhada

O todo agrupa partes; o losango vazio destaca essa intenção, sem impor propriedade exclusiva.

```mermaid
classDiagram
    Playlist "0..*" o-- "0..*" Música : agrupa
```

Uma playlist agrupa músicas do catálogo. A mesma música pode integrar outras playlists ou nenhuma.

Neste exemplo, excluir a playlist não apaga a música do catálogo. A regra é do domínio, não do símbolo.

#### Composição

O todo tem propriedade exclusiva sobre as partes enquanto vinculadas e controla seu ciclo de vida.

```mermaid
classDiagram
    Pedido "1" *-- "0..*" ItemPedido : contém
```

Um pedido em rascunho pode estar vazio. Cada ItemPedido pertence a exatamente um Pedido.

Excluir o pedido elimina as linhas ainda ligadas a ele. O Produto do catálogo continua existindo.

## EDA — Evasão e Permanência Estudantil

### Modelo de domínio atual


```mermaid
classDiagram
    direction TB
    class Campus {
        -String id
        -String nome
        +listarCursos() List~Curso~
    }
    class Curso {
        -String id
        -String nome
        +listarAnos() List~AnoCurricular~
    }
    class AnoCurricular {
        -String id
        -Integer numero
        +contempla(Disciplina d) Boolean
    }
    class Turma {
        -String id
        -String codigo
        -Integer anoLetivo
        +listarMatriculas() List~Matricula~
    }
    class Estudante {
        -String id
        +listarMatriculas() List~Matricula~
    }
    class Matricula {
        -String id
        -String situacao
        +aceita(Disciplina d) Boolean
        +registrarResultado(Disciplina d, Real nota, Real freq) Boolean
    }
    class Disciplina {
        -String id
        -String nome
        -Integer cargaHoraria [0..1]
    }
    class Desempenho {
        -Real nota
        -Real frequenciaPct
        -String situacaoDisciplina
        +atualizar(Real nota, Real freq) Boolean
    }
    Campus "1" -- "0..*" Curso : oferece
    Curso "1" -- "1..*" AnoCurricular : possui
    AnoCurricular "1" -- "1..*" Disciplina : contempla
    AnoCurricular "1" -- "0..*" Turma : organiza
    Turma "1" -- "0..*" Matricula : recebe
    Estudante "1" -- "0..*" Matricula : possui
    Matricula "1" -- "0..*" Desempenho : registra
    Disciplina "1" -- "0..*" Desempenho : recebe resultados
```

### Rastreabilidade DER–classes

| Entidade do DER | Classe UML | Responsabilidade proposta |
|---|---|---|
| `CAMPUS` | `Campus` | Identifica a unidade de ensino e consulta os cursos oferecidos. |
| `CURSO` | `Curso` | Identifica um curso e suas etapas curriculares. |
| `ANO_CURRICULAR` | `AnoCurricular` | Representa uma etapa do curso, com as disciplinas previstas. |
| `TURMA` | `Turma` | Representa a oferta da etapa em um ano letivo. |
| `ESTUDANTE` | `Estudante` | Mantém a identidade do estudante ao longo de sua trajetória, sem nome ou dados pessoais. |
| `MATRICULA` | `Matricula` | Associa estudante e turma; verifica a disciplina prevista e registra um resultado único por disciplina. |
| `DISCIPLINA` | `Disciplina` | Descreve um componente de determinada etapa curricular. |
| `DESEMPENHO` | `Desempenho` | Registra o resultado consolidado de uma matrícula em uma disciplina. Valida mudanças de nota e frequência. |


### Regras de domínio

- A mesma identidade de Estudante pode participar de várias matrículas. Cada matrícula referencia exatamente um estudante e uma turma.

- Cada Desempenho representa uma combinação única Matrícula + Disciplina no recorte anual. Cada referência deve existir.

- A etapa curricular da Disciplina deve coincidir com a etapa curricular da Turma da Matricula. Matricula.aceita(d) consulta essa condição; registrarResultado evita duplicidade e valida os valores.

- Nota em 0 a 10 e frequência percentual em 0 a 100 (inclusive). O tipo Real por si só não garante esses limites. Desempenho.atualizar retorna falso e mantém o estado anterior se os valores não forem válidos.

- O estado da matrícula vem do registro acadêmico. Nota ou frequência isoladas não determinam evasão.

- Identificação do objeto Desempenho usa o par de vínculos. Em persistência continuam existindo as PK/FK. Em UML o vínculo é expresso por associação; não é preciso duplicá-lo em atributos técnicos neste recorte.


### Novo requisito e solução de referência

Registrar notas e frequências de 1 a 4 bimestres sem alterar automaticamente o resultado consolidado. Cada etapa é detalhe exclusivo de um Desempenho, não pode ser transferida e deixa de existir se ele for excluído; o resultado pode existir antes de suas etapas. Não permita repetir o bimestre para a mesma matrícula/disciplina.

ResultadoEtapa guarda bimestre, nota e frequência, com uma operação de atualização. Desempenho conserva sua identificação por matrícula/disciplina e passa a registrar as etapas, validando o intervalo 1 a 4, valores e unicidade. A composição fica no Desempenho devido ao requisito explícito de propriedade e ciclo de vida; o limite é 0..4 etapas por Desempenho e exatamente um Desempenho por etapa.


```mermaid
classDiagram
    direction TB
    class Matricula {
        -String id
        -String situacao
        +aceita(Disciplina d) Boolean
        +registrarResultado(Disciplina d, Real nota, Real freq) Boolean
    }
    class Disciplina {
        -String id
        -String nome
        -Integer cargaHoraria [0..1]
    }
    class Desempenho {
        -Real nota
        -Real frequenciaPct
        -String situacaoDisciplina
        +atualizar(Real nota, Real freq) Boolean
        +registrarEtapa(Integer bimestre, Real nota, Real freq) Boolean
    }
    class ResultadoEtapa {
        -Integer bimestre
        -Real nota
        -Real frequenciaPct
        +atualizar(Real nota, Real freq) Boolean
    }
    Matricula "1" -- "0..*" Desempenho : registra
    Disciplina "1" -- "0..*" Desempenho : recebe resultados
    Desempenho "1" *-- "0..4" ResultadoEtapa : detalha
```

As classes e associações fora desse recorte permanecem no modelo completo. Os exemplos de teste são hipóteses de comportamento, não execução de um sistema real.

| Caso de teste fictício | Resultado esperado |
|---|---|
| Adicionar bimestre 1 válido ao consolidado | Aceitar |
| Adicionar bimestre 2 válido ao mesmo consolidado | Aceitar |
| Repetir bimestre 1 ou tentar bimestre 5 | Rejeitar; conservar estado |
| Conferir nota consolidada após as chamadas | Igual à anterior; nenhum cálculo automático especificado |

## Mapa de Memórias Quilombolas

### Modelo de domínio atual


```mermaid
classDiagram
    direction LR
    class Comunidade {
        -String id
        -String nome
        -String descricao
        +listarPontos() List~PontoMemoria~
    }
    class PontoMemoria {
        -String id
        -String nome
        -String descricao
        -Real latitude
        -Real longitude
        +coordenadasValidas() Boolean
    }
    class Relato {
        -String id
        -String titulo
        -String conteudo
        -String periodoHistorico
        -Integer anoInicial [0..1]
        -Integer anoFinal [0..1]
        -Date dataRegistro
        -String situacaoRevisao
        -Boolean publicacaoAutorizada
        +periodoValido() Boolean
        +podePublicar() Boolean
        +podeExibir(Midia m) Boolean
    }
    class Tema {
        -String id
        -String nome
        -String descricao
    }
    class RelatoTema
    class Fonte {
        -String id
        -String tipo
        -String descricao
    }
    class RelatoFonte
    class Midia {
        -String id
        -String tipo
        -String enderecoArquivo
        -String descricao
        -Boolean publicacaoAutorizada
        +estaAutorizada() Boolean
    }
    Comunidade "1" -- "0..*" PontoMemoria : possui
    PontoMemoria "1" -- "0..*" Relato : reúne
    Relato "1" -- "1..*" RelatoTema : possui
    Tema "1" -- "0..*" RelatoTema : classifica
    Relato "1" -- "0..*" RelatoFonte : utiliza
    Fonte "1" -- "0..*" RelatoFonte : fundamenta
    Relato "1" -- "0..*" Midia : contém
```

### Rastreabilidade DER–classes

| Entidade do DER | Classe UML | Responsabilidade proposta |
|---|---|---|
| `COMUNIDADE` | `Comunidade` | Identifica a comunidade e permite consultar os pontos de memória. |
| `PONTO_MEMORIA` | `PontoMemoria` | Representa um lugar que reúne relatos, com coordenadas válidas. |
| `RELATO` | `Relato` | Representa uma história, seu período e seu estado de publicação. Avalia condições de publicação. |
| `TEMA` | `Tema` | Identifica uma categoria reutilizável. |
| `RELATO_TEMA` | `RelatoTema` | Registra um vínculo único entre um Relato e um Tema. |
| `FONTE` | `Fonte` | Identifica a origem de uma informação. |
| `RELATO_FONTE` | `RelatoFonte` | Registra um vínculo único entre um Relato e uma Fonte. |
| `MIDIA` | `Midia` | Representa um recurso documental e sua autorização própria. |


### Regras de domínio

- Cada PontoMemoria pertence a uma Comunidade; cada Relato aponta para um PontoMemoria. Latitude e longitude são atributos do ponto, informados juntos.

- O período histórico está em Relato. Se os anos inicial e final forem conhecidos, anoInicial <= anoFinal; anos desconhecidos podem permanecer ausentes. dataRegistro não substitui o período.

- Cada Relato possui ao menos um tema. Os pares Relato + Tema e Relato + Fonte são únicos.

- Cada mídia pertence a um relato no modelo atual. A autorizacao de mídia não é herdada do relato.

- Relato.podePublicar() vale verdadeiro se estiver revisado, autorizado e possuir ao menos uma fonte. Relato.podeExibir(m) exige também que m esteja vinculada e autorizada.

- Latitude deve estar no intervalo de -90 a 90 e longitude de -180 a 180. A chamada coordenadasValidas() deve avaliar ambos os valores.

- Tudo é uma simulação. Essas autorizações não representam consentimento real; nenhuma informação de comunidade real deve ser colocada no laboratório ou em uma IA.


### Novo requisito e solução de referência

Cadastrar uma fotografia uma única vez e associá-la a vários relatos. Cada uso deve ter uma legenda contextual própria. Relato e Midia podem existir antes de ganhar vínculos. Uma mesma combinação relato/mídia não pode ser repetida. Preserve a autorização própria da mídia e as condições de publicação dos relatos.

Substitua a associação direta entre Relato e Midia por VinculoMidia. Cada vínculo refere exatamente um Relato e uma Midia; ambos podem ter 0..* vínculos. legendaContextual pertence ao vínculo. Relato ganha vincularMidia(m, legenda), que impede repetir o par, enquanto podeExibir(m) continua verificando vínculo e as duas autorizações. Não se deve duplicar a fotografia nem remover sua autorização.


```mermaid
classDiagram
    direction TB
    class Relato {
        -String id
        -String titulo
        -String conteudo
        -String periodoHistorico
        -Integer anoInicial [0..1]
        -Integer anoFinal [0..1]
        -Date dataRegistro
        -String situacaoRevisao
        -Boolean publicacaoAutorizada
        +periodoValido() Boolean
        +podePublicar() Boolean
        +podeExibir(Midia m) Boolean
        +vincularMidia(Midia m, String legenda) Boolean
    }
    class VinculoMidia {
        -String legendaContextual
    }
    class Midia {
        -String id
        -String tipo
        -String enderecoArquivo
        -String descricao
        -Boolean publicacaoAutorizada
        +estaAutorizada() Boolean
    }
    Relato "1" -- "0..*" VinculoMidia : possui
    Midia "1" -- "0..*" VinculoMidia : é usada em
```

As classes e associações fora desse recorte permanecem no modelo completo. Os exemplos de teste são hipóteses de comportamento, não execução de um sistema real.

| Caso de teste fictício | Resultado esperado |
|---|---|
| Vincular MD01 a REL01 com legenda A | Aceitar (ou migrar o vínculo existente) |
| Vincular MD01 a REL02 com legenda B | Aceitar; mesma mídia, outra legenda |
| Repetir REL01/MD01 | Rejeitar duplicata |
| Tentar exibir mídia não autorizada em relato autorizável | Rejeitar exibição |

## Avaliação e comprovante

São quatro questões por missão, 16 por trilha, 0,625 ponto e 6,25 XP por questão resolvida (10 pontos / 100 XP). As quatro alternativas são aleatorizadas por tentativa de equipe e sua ordem permanece salva; o identificador de alternativa (O1 a O4) é estável. As pistas e novas tentativas não diminuem a pontuação. A referência do requisito novo é liberada após as quatro questões da missão de evolução serem resolvidas.

O PDF textual usa `PPI-A10-PDF-1`, `PPI1-A10` e `PPI-A10-LAB-1.0`. As matrículas são confirmadas no navegador, com o formato 8 algarismos, .ITA e 4 algarismos. Não é consulta ao SUAP. No comprovante cada questão é registrada com QID, resposta por ID, pontuação, tentativas e pistas, permitindo correção em lote com o gabarito e `extrair-notas-pdf.py`. A nota automática tem escala 0–10; a decisão de lançamento institucional e o peso são do docente. Não existe backend, telemetria, API paga ou envio automático. Nenhuma identificação real é incluída no prompt IA.

## Referências

- IFMA. Plano de Ensino de Prática Profissional Integrada I, 2026.2. Unidade U4; seções 4–6, 8 e 12.

- [Modelagens consolidadas da Aula 09](../aula09/MODELAGENS-CONSOLIDADAS.md). Base dos dois modelos e dos dados fictícios.

- OBJECT MANAGEMENT GROUP (OMG). *OMG Unified Modeling Language (OMG UML), Version 2.5.1*. 2017. Disponível em: https://www.omg.org/spec/UML/2.5.1. Acesso em 1 dez. 2026.

- LARMAN, Craig. *Utilizando UML e padrões*. 3. ed. Porto Alegre: Bookman, 2007.

- MERMAID. *Class diagrams*. Disponível em: https://mermaid.js.org/syntax/classDiagram.html. Acesso em 1 dez. 2026.

- SCHNEIDER, S. et al. A meta-analysis of how signaling affects learning with media. *Educational Research Review*, v. 23, p. 1–24, 2018.

- W3C. *WCAG 2.2*, especialmente 1.4.1 Uso de cor, 1.4.10 Reflow e 2.1.1 Teclado. https://www.w3.org/TR/WCAG22/.

- DILLON, Andrew (Hopding). *pdf-lib*, 1.17.1. Licença MIT, cópia local já usada na Aula 09.

## Reproduzir os artefatos

Execute `python docs/aula10/gerar-conteudo.py` na raiz do repositório (Python 3 e Graphviz). O navegador carrega arquivos locais estáticos; nenhum build é necessário para os alunos.
