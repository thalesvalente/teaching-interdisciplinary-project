#!/usr/bin/env python3
"""Fonte editável da Aula 10. Recria conteudo.js, os modelos Markdown e o gabarito.
Python 3 + Graphviz (dot), sem dependências de rede.
A fonte dos registros é o snapshot da Aula 09 v1.9, não um banco de alunos.
"""
from pathlib import Path
from copy import deepcopy
import html, json, re, subprocess, textwrap, xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
LESSON = HERE.parent.parent / "lessons/aula-10-diagrama-de-classes"
BASE = json.loads((HERE / "base-aula09.json").read_text(encoding="utf-8"))
ACTIVITY = "PPI1-A10"
VERSION = "PPI-A10-LAB-1.0"
MISSIONS = [
    {"name":"Ler classes e objetos","short":"Classes e objetos","time":"12 min","goal":"Distinguir tipo, objeto, atributo, operação e visibilidade."},
    {"name":"Ler relacionamentos","short":"Relacionamentos","time":"10 min","goal":"Interpretar multiplicidades e tipos de relação."},
    {"name":"Atribuir responsabilidades","short":"Responsabilidades","time":"10 min","goal":"Explicar como classes preservam as regras do domínio."},
    {"name":"Evoluir com IA","short":"Evoluir com IA","time":"13 min","goal":"Revisar o modelo diante de um requisito novo e verificá-lo."},
]

# Material formativo comum aos slides, estudo da missão 2 e legenda UML.
RELATIONSHIP_EXAMPLES = [
    dict(kind="association", name="Associação simples", a="Professor", b="Disciplina",
         aMult="0..*", bMult="0..*", verb="leciona", symbol="--",
         summary="Há apenas um vínculo; não existe intenção todo–parte.",
         caption="Um professor pode lecionar zero ou várias disciplinas; uma disciplina pode ter zero ou vários professores.",
         whenTitle="Vínculo entre objetos",
         when="Lecionar, consultar, orientar ou participar são vínculos, não propriedade.",
         deletionTitle="Sem regra automática",
         deletion="Excluir um professor não significa excluir a disciplina. A associação não define essa regra.",
         compare="A relação não afirma que uma classe é parte da outra."),
    dict(kind="aggregation", name="Agregação compartilhada", a="Playlist", b="Música",
         aMult="0..*", bMult="0..*", verb="agrupa", symbol="o--",
         summary="O todo agrupa partes; o losango vazio destaca essa intenção, sem impor propriedade exclusiva.",
         caption="Uma playlist agrupa músicas do catálogo. A mesma música pode integrar outras playlists ou nenhuma.",
         whenTitle="Agrupamento todo–parte",
         when="Use o losango vazio se explicitar o agrupamento ajudar a entender o domínio. Se não, associação simples basta.",
         deletionTitle="A música continua",
         deletion="Neste exemplo, excluir a playlist não apaga a música do catálogo. A regra é do domínio, não do símbolo.",
         compare="O losango vazio não exige exclusividade nem exclusão conjunta."),
    dict(kind="composition", name="Composição", a="Pedido", b="ItemPedido",
         aMult="1", bMult="0..*", verb="contém", symbol="*--",
         summary="O todo tem propriedade exclusiva sobre as partes enquanto vinculadas e controla seu ciclo de vida.",
         caption="Um pedido em rascunho pode estar vazio. Cada ItemPedido pertence a exatamente um Pedido.",
         whenTitle="Propriedade exclusiva",
         when="A mesma linha ItemPedido não pertence a dois pedidos ao mesmo tempo.",
         deletionTitle="Excluem-se seus itens",
         deletion="Excluir o pedido elimina as linhas ainda ligadas a ele. O Produto do catálogo continua existindo.",
         compare="Cada parte tem no máximo um todo composto por vez; excluir o todo elimina as partes ainda ligadas.")
]
RELATIONSHIP_DECISION = "É apenas vínculo? Associação. É todo–parte sem propriedade exclusiva? Agregação é opcional. Propriedade exclusiva e exclusão das partes ainda ligadas? Composição."

def atr(name, typ="String", column=None, optional=False):
    return dict(id=name, kind="attribute", name=name, type=typ, column=column or name,
                visibility="-", optional=optional)
def op(name, params=(), returns="Boolean"):
    return dict(id=name, kind="operation", name=name, params=[list(p) for p in params],
                type=returns, visibility="+")
def cls(entity, responsibility, attrs=(), ops=()):
    return dict(entity=entity, responsibility=responsibility, members=list(attrs)+list(ops))
def ID(): return atr("id")
def rel(a,b,m_a,m_b,label,kind="association"):
    return dict(a=a,b=b,aMult=m_a,bMult=m_b,label=label,kind=kind)
def vc(key, title, ids, *, direction="TB", note="", kind="base"):
    return dict(id=key,title=title,classes=ids,direction=direction,note=note,kind=kind)
def guide(view, instruction, tables=(), simulation=None, focus=(), hints=()):
    return dict(view=view,instruction=instruction,tables=list(tables),simulation=simulation,
                focus=list(focus),hints=list(hints))
def con(title, text): return dict(title=title,text=text)
def step(title,text,*tables,simulation=None):
    return dict(title=title,text=text,tables=list(tables),simulation=simulation)
def lesson(title,intro,concepts,view,focus,focus_reason,example,steps,discussion,answer,extra=None):
    return dict(title=title,intro=intro,concepts=concepts,view=view,focus=focus,
                focusReason=focus_reason,example=example,steps=steps,discussion=discussion,answer=answer,extra=extra)
def table(track,entity,columns,ids=None,*,where=None,focus=()):
    t=BASE[track]["tables"][entity]
    idx=[t["columns"].index(c) for c in columns]
    rows=[r for r in t["rows"] if (ids is None or r[0] in ids) and (where is None or where(r))]
    assert rows, (track,entity,ids)
    return dict(entity=entity,title=entity+" · dados da Aula 09",columns=columns,
                rows=[[r[i] for i in idx] for r in rows],focus=list(focus))
def E(entity,columns,ids=None,**kw):return table("eda",entity,columns,ids,**kw)
def M(entity,columns,ids=None,**kw):return table("memorias",entity,columns,ids,**kw)
def sim(title,columns,rows,note=""):
    return dict(title=title,columns=columns,rows=rows,note=note)
def q(qid,question,options,correct,why,view,instruction,*,tables=(),simulation=None,focus=(),hints=()):
    assert len(options)==4 and 0<=correct<4 and len(hints)==2
    return dict(id=qid,q=question,options=options,correct=correct,why=why,
                guide=guide(view,instruction,tables,simulation,focus,hints))
def from_canon(track, classes, labels):
    cmap={c["entity"]:name for name,c in classes.items() if c["entity"]}
    return [rel(cmap[a],cmap[b],"1","0..*" if many=="0 a muitos" else "1..*",labels.get((a,b),label))
            for a,b,one,many,label in BASE[track]["relations"]]

eda_classes = {
    "Campus":cls("CAMPUS","Identifica a unidade de ensino e consulta os cursos oferecidos.",
                 [ID(),atr("nome")],[op("listarCursos",returns="List<Curso>")]),
    "Curso":cls("CURSO","Identifica um curso e suas etapas curriculares.",[ID(),atr("nome")],
                [op("listarAnos",returns="List<AnoCurricular>")]),
    "AnoCurricular":cls("ANO_CURRICULAR","Representa uma etapa do curso, com as disciplinas previstas.",
                       [ID(),atr("numero","Integer")],[op("contempla",[("d","Disciplina")])]),
    "Turma":cls("TURMA","Representa a oferta da etapa em um ano letivo.",[ID(),atr("codigo"),atr("anoLetivo","Integer","ano_letivo")],
                [op("listarMatriculas",returns="List<Matricula>")]),
    "Estudante":cls("ESTUDANTE","Mantém a identidade do estudante ao longo de sua trajetória, sem nome ou dados pessoais.",
                     [ID()],[op("listarMatriculas",returns="List<Matricula>")]),
    "Matricula":cls("MATRICULA","Associa estudante e turma; verifica a disciplina prevista e registra um resultado único por disciplina.",
                    [ID(),atr("situacao")],[op("aceita",[("d","Disciplina")]),op("registrarResultado",[("d","Disciplina"),("nota","Real"),("freq","Real")])]),
    "Disciplina":cls("DISCIPLINA","Descreve um componente de determinada etapa curricular.",[ID(),atr("nome"),atr("cargaHoraria","Integer","carga_horaria",True)]),
    "Desempenho":cls("DESEMPENHO","Registra o resultado consolidado de uma matrícula em uma disciplina. Valida mudanças de nota e frequência.",
                    [atr("nota","Real"),atr("frequenciaPct","Real","frequencia_pct"),atr("situacaoDisciplina","String","situacao_disciplina")],
                    [op("atualizar",[("nota","Real"),("freq","Real")])]),
}
eda_rels=from_canon("eda",eda_classes,{("ANO_CURRICULAR","TURMA"):"organiza",("DISCIPLINA","DESEMPENHO"):"recebe resultados"})
eda_extra = {
    "CursoTecnico":cls(None,"Exemplo hipotético de especialização de Curso."),
    "CursoSuperior":cls(None,"Exemplo hipotético de especialização de Curso."),
}
eda_hypo_rels=[rel("Curso","CursoTecnico","","","","generalization"),rel("Curso","CursoSuperior","","","","generalization")]
eda_new=deepcopy(eda_classes)
eda_new["Desempenho"]["members"].append(op("registrarEtapa",[("bimestre","Integer"),("nota","Real"),("freq","Real")]))
eda_new["Desempenho"]["responsibility"] += " Cada etapa pertence exclusivamente a esse resultado."
eda_new["ResultadoEtapa"]=cls(None,"Guarda nota e frequência de um bimestre; não existe sem o Desempenho correspondente.",
                              [atr("bimestre","Integer"),atr("nota","Real"),atr("frequenciaPct","Real")],
                              [op("atualizar",[("nota","Real"),("freq","Real")])])
eda_new_rels=eda_rels+[rel("Desempenho","ResultadoEtapa","1","0..4","detalha","composition")]
eda_views=[
    vc("full","Modelo de domínio completo",list(eda_classes),note="Oito classes, com as mesmas entidades e regras do DER da Aula 09; as operações são propostas para o domínio."),
    vc("campusCurso","Campus e Curso",["Campus","Curso"],note="Um campus organiza seus cursos. Compare a linha de associação com o vínculo campus_id da base relacional."),
    vc("estrutura","Estrutura acadêmica",["Campus","Curso","AnoCurricular","Disciplina"],note="Este bloco conecta a unidade, a oferta e o currículo."),
    vc("turma","Turma",["Turma"],note="Uma classe isolada para identificar seus atributos e operações."),
    vc("trajetoria","Trajetória acadêmica",["Estudante","Matricula","Turma"],note="A identidade do estudante é reutilizada nas matrículas em turmas diferentes."),
    vc("aceita","Matrícula",["Matricula"],note="Recorte da assinatura de operações. Uma operação pode receber um objeto de classe que está fora do recorte."),
    vc("resultado","Resultado por disciplina",["Matricula","Disciplina","Desempenho"],note="Cada Desempenho associa uma matrícula a uma disciplina e guarda atributos desse resultado."),
    vc("desempenho","Desempenho",["Desempenho"],note="Leia os atributos e a operação que permite alterar o resultado."),
    vc("regra","Regra de compatibilidade curricular",["AnoCurricular","Turma","Disciplina","Matricula","Desempenho"],note="As associações permitem consultar as duas etapas curriculares antes de registrar o resultado."),
    vc("heranca","Especialização de Curso · hipótese",["Curso","CursoTecnico","CursoSuperior"],kind="hypothesis",note="Exemplo hipotético, separado do DER atual. Os triângulos vazios apontam para a classe mais geral."),
    vc("evolution","Modelo evoluído · resultados por bimestre",["Matricula","Disciplina","Desempenho","ResultadoEtapa"],kind="evolved",note="Solução de referência do novo requisito, apenas para o trecho afetado. As demais classes permanecem no modelo completo."),
]
eda_rules=[
    "A mesma identidade de Estudante pode participar de várias matrículas. Cada matrícula referencia exatamente um estudante e uma turma.",
    "Cada Desempenho representa uma combinação única Matrícula + Disciplina no recorte anual. Cada referência deve existir.",
    "A etapa curricular da Disciplina deve coincidir com a etapa curricular da Turma da Matricula. Matricula.aceita(d) consulta essa condição; registrarResultado evita duplicidade e valida os valores.",
    "Nota em 0 a 10 e frequência percentual em 0 a 100 (inclusive). O tipo Real por si só não garante esses limites. Desempenho.atualizar retorna falso e mantém o estado anterior se os valores não forem válidos.",
    "O estado da matrícula vem do registro acadêmico. Nota ou frequência isoladas não determinam evasão.",
    "Identificação do objeto Desempenho usa o par de vínculos. Em persistência continuam existindo as PK/FK. Em UML o vínculo é expresso por associação; não é preciso duplicá-lo em atributos técnicos neste recorte.",
]
eda_study=[
    lesson("Da entidade Curso à classe Curso",
           "Na Aula 09, o DER (Diagrama de Entidade-Relacionamento) mostrou os dados e seus vínculos. Agora vamos descrever os objetos e o que eles podem fazer em um diagrama de classes UML (Linguagem de Modelagem Unificada). Começaremos pelos cursos do campus fictício.",
           [
               con("Classe e objeto","Uma classe descreve um tipo de objeto. Curso é a classe; cu01: Curso e cu02: Curso são dois objetos de Curso, cada qual com seu identificador e nome."),
               con("Atributos e tipos","Um atributo descreve o estado do objeto. Em UML, -nome: String significa um atributo privado nome, de tipo textual. String = texto; Integer = inteiro; Real = número que pode ter parte decimal; Boolean = verdadeiro ou falso (true/false)."),
               con("Operações e visibilidade","Leia +listarCursos(): List<Curso> em partes: + indica acesso público; listarCursos é o nome; () significa sem parâmetros; List<Curso> representa o retorno (uma lista de objetos Curso), na convenção adotada nesta aula. O método é o código que implementa essa operação. O sinal - significa privado."),
               con("DER e UML","No modelo lógico correspondente ao DER, CURSO.campus_id é uma FK (chave estrangeira): guarda o identificador do campus. No UML, a associação entre Campus e Curso representa o vínculo entre os objetos. São duas visões complementares; não basta converter tabelas automaticamente em classes.")
           ],"campusCurso",["Campus.listarCursos","Curso.nome","Curso.id"],"Curso descreve os atributos; Campus oferece uma operação para consultar os cursos associados.",
           "Exemplo guiado · uma classe, dois objetos",
           [
               step("1. Identifique as instâncias","As linhas CU01 e CU02 são ocorrências de CURSO. Podem ser representadas pelos objetos cu01: Curso e cu02: Curso. Ambos têm o mesmo tipo, mas valores diferentes.",
                    E("CURSO",["id","nome","campus_id"],["CU01","CU02"],focus=["id","nome"])),
               step("2. Imagine uma chamada da operação","O objeto c01: Campus representa Itapecuru-Mirim. Ao chamar listarCursos(), o comportamento proposto consulta seus vínculos e retorna os objetos CU01 e CU02. A chamada abaixo é uma simulação de execução, não um programa que acessa o SUAP.",
                    E("CAMPUS",["id","nome"],["C01"]),
                    simulation=sim("Simulação de operação",["Chamada","Resultado esperado"],[["c01.listarCursos()","CU01, CU02"]]))
           ],"Se o nome de CU01 mudar, a classe Curso precisa ser redefinida?","Não. A mudança altera o estado de um objeto. A definição de seus atributos e operações não muda."),
    lesson("Como os objetos se relacionam?",
           "Uma associação expressa a ligação entre instâncias. Para ler a multiplicidade, fixe um objeto de uma classe e observe a quantidade indicada perto da outra classe. Não leia como um fluxo de execução.",
           [
               con("Multiplicidade","1 significa exatamente um; 0..1, zero ou um; 0..*, zero ou muitos; 1..*, um ou mais. O número junto à classe Matricula indica quantas matrículas um estudante pode ter."),
               con("Associação e vínculo","Um traço contínuo representa uma associação. Desempenho é uma classe de vínculo comum entre Matricula e Disciplina, com atributos próprios, como nota. Ela não usa a notação especial de classe de associação UML."),
               con("Outros tipos de relação","Compare os três exemplos logo abaixo. Associação simples representa vínculo; agregação destaca todo–parte sem semântica universal de ciclo de vida; composição exige propriedade composta e exclusão das partes ainda ligadas. Generalização é diferente: representa uma relação é-um."),
           ],"trajetoria",["Estudante","Matricula"],"Observe os dois extremos da associação Estudante–Matricula, e a turma que cada matrícula referencia.",
           "Exemplo guiado · a trajetória de EST001",
           [
               step("1. Identifique o estudante","EST001 é um único estudante no modelo. O mesmo identificador permanece ao longo de sua trajetória.",
                    E("ESTUDANTE",["id"],["EST001"])),
               step("2. Examine os vínculos","M001 e M003 são duas instâncias distintas de Matricula, ambas pertencentes a EST001. As turmas TU01 e TU02 são distintas.",
                    E("MATRICULA",["id","estudante_id","turma_id","situacao"],["M001","M003"],focus=["estudante_id","turma_id"]),
                    E("TURMA",["id","codigo","ano_letivo"],["TU01","TU02"],focus=["ano_letivo"]))
           ],"A multiplicidade 0..* ao lado de Matricula significa que uma matrícula pode ter muitos estudantes?","Não. Ela informa quantas matrículas um estudante pode ter. O 1 junto a Estudante indica exatamente um estudante por matrícula.",
           extra={"view":"heranca","title":"Outro tipo de relação · generalização","text":"Exemplo separado e hipotético: CursoTecnico e CursoSuperior são especializações de Curso. O triângulo aponta para Curso. Só use herança se existir uma relação é-um; uma FK não determina herança."}),
    lesson("Qual classe deve cuidar de cada regra?",
           "Agora queremos que o modelo de domínio não apenas represente informações, mas descreva quem deve verificar as regras de negócio. A decisão do objeto pode ser representada sem escrever código.",
           [
               con("Responsabilidade","Matricula conhece sua turma. A classe dispõe de aceita(d: Disciplina) para verificar se a disciplina pertence à etapa curricular dessa turma. AnoCurricular pode responder contempla(d)."),
               con("Encapsulamento","No modelo proposto, os atributos de Desempenho são privados. A mudança passa pela operação pública atualizar(nota, freq), que pode validar os limites. Visibilidade ajuda a controlar mudanças, mas a regra precisa ser implementada."),
               con("Invariantes","Uma invariante é uma regra que deve continuar verdadeira. Existe apenas um Desempenho por matrícula e disciplina; a disciplina deve ser da etapa da turma. Nota: de 0 a 10. Frequência: de 0 a 100%. Se uma regra falhar, a operação recusa a mudança e mantém os valores anteriores."),
           ],"regra",["Matricula.aceita","AnoCurricular.contempla","Desempenho.atualizar"],"A classe Matricula verifica a compatibilidade curricular; Desempenho protege os valores do resultado.",
           "Exemplo guiado · uma disciplina incompatível",
           [
               step("1. Localize a matrícula","M005 pertence a TU02. Esse é o vínculo atual, não uma nova matrícula.",
                    E("MATRICULA",["id","turma_id"],["M005"])),
               step("2. Compare as etapas","TU02 pertence a AC02; a disciplina D09 pertence a AC05. Os identificadores existem, mas são etapas curriculares diferentes.",
                    E("TURMA",["id","ano_curricular_id"],["TU02"],focus=["ano_curricular_id"]),
                    E("DISCIPLINA",["id","ano_curricular_id","nome"],["D09"],focus=["ano_curricular_id"])),
               step("3. Raciocine sobre a operação","A operação aceita(d) deve retornar falso para D09. Registrar um resultado inválido deve ser recusado, ainda que a nota esteja entre 0 e 10.",
                    simulation=sim("Simulação de chamadas",["Objeto e operação","Comportamento esperado"],[["m005.aceita(d09)","false"],["m005.registrarResultado(d09, 8, 90)","false; não cria Desempenho"]]))
           ],"Uma interface que permite informar qualquer número já garante integridade?","Não. É necessário que a implementação preserve as regras de valores e de relacionamento, mesmo se a chamada vier de outra interface."),
    lesson("Como evoluir as classes com um requisito novo?",
           "O modelo atual guarda um único Desempenho consolidado por matrícula e disciplina. Precisamos agora guardar detalhes bimestrais sem destruir esse resultado. A decisão de como evoluir deve ser revisada, não copiada da primeira resposta de IA.",
           [
               con("Mudança de granularidade","Uma nota por bimestre se refere a um nível de detalhe diferente da nota consolidada. Não se deve substituir um valor pelo outro."),
               con("Propriedade e ciclo de vida","Use composição quando o requisito determina propriedade exclusiva e exclusão das partes ainda ligadas ao todo. Uma parte pode ser desligada antes da exclusão se o modelo permitir. Neste novo requisito, a etapa não pode ser transferida. Uma FK, sozinha, não determina composição."),
               con("Verificação de uma proposta","Confira classes e operações, multiplicidades, unicidade da etapa e dois registros fictícios. As operações declaradas são contratos de comportamento a implementar, não código executado pela aula."),
           ],"resultado",["Desempenho"],"O recorte mostra o modelo antes da mudança e a classe que controla o resultado consolidado.",
           "Exemplo guiado · distinguir dois bimestres",
           [
               step("1. Examine o resultado atual","M003/D05 é um resultado consolidado da base fictícia. O novo requisito não autoriza alterá-lo automaticamente.",
                    E("DESEMPENHO",["matricula_id","disciplina_id","nota","frequencia_pct"],where=lambda r:r[:2]==["M003","D05"],focus=["matricula_id","disciplina_id"])),
               step("2. Leia os dados que precisam coexistir","A equipe precisa guardar os dois detalhes da mesma matrícula e disciplina; só o bimestre e os valores mudam. Os exemplos não especificam cálculo da nota consolidada.",
                    simulation=sim("Requisito novo · detalhes hipotéticos",["Matrícula","Disciplina","Bimestre","Nota","Frequência (%)"],[["M003","D05","1","8,0","90"],["M003","D05","2","9,0","98"]]))
           ],"Deve existir identidade e regra de unicidade para cada detalhe?","Sim. É necessário distinguir cada etapa dentro do resultado consolidado e impedir duplicidade. Examine as condições do novo requisito na missão.")
]
eda_questions=[
    q("EDA-Q01","Qual alternativa representa uma classe, e não um objeto?",["TU02: Turma","Turma","TU03: Turma","M003: Matricula"],1,
      "Turma é o tipo definido pelo diagrama. TU02 e TU03 são instâncias do tipo Turma; M003 é uma instância de Matricula.",
      "turma","Compare o nome no primeiro compartimento com os identificadores da tabela.",
      tables=[E("TURMA",["id","codigo","ano_letivo"],["TU02","TU03"])],focus=["Turma"],hints=["A classe descreve o tipo; uma instância contém valores.","Na notação objeto: Classe, a parte depois de dois-pontos é o nome da classe."]),
    q("EDA-Q02","O que significa -nota: Real na classe Desempenho?",["Método público que retorna um número","Uma relação com a classe Real","Atributo privado de tipo numérico real","Uma multiplicidade da associação"],2,
      "O sinal - indica visibilidade privada. Nota é um atributo e Real descreve seu tipo.",
      "desempenho","Leia o compartimento de atributos. Observe sinal, nome e tipo.",focus=["Desempenho.nota"],hints=["As operações têm parênteses; atributos descrevem estado.","O símbolo anterior ao nome indica a visibilidade. Consulte a legenda."]),
    q("EDA-Q03","Como ler +aceita(d: Disciplina): Boolean em Matricula?",["Operação pública que recebe um objeto Disciplina e retorna verdadeiro ou falso","Atributo privado que guarda uma nota","Operação que sempre cria uma nova disciplina","Associação que limita Matrícula a duas disciplinas"],0,
      "O parâmetro d tem tipo Disciplina, e o tipo de retorno é Boolean. O sinal + indica operação pública.", "aceita","Leia a assinatura na seção de operações.",
      focus=["Matricula.aceita"],hints=["Os argumentos aparecem dentro dos parênteses.","Boolean como tipo de retorno representa uma decisão verdadeiro/falso."]),
    q("EDA-Q04","Como representar, no modelo de domínio, a referência CURSO.campus_id do DER?",["Duplicar Campus dentro de todos os atributos de Curso","Usar uma generalização, pois Curso é um tipo de Campus","Eliminar a referência entre as classes","Relacionar Curso a Campus por associação, preservando a FK no modelo relacional"],3,
      "A associação representa o vínculo entre objetos. Não é necessário repetir a FK como atributo do modelo conceitual; a persistência continua com a referência.",
      "campusCurso","Compare como a FK da tabela e o traço do UML expressam a mesma relação.",
      tables=[E("CURSO",["id","campus_id","nome"],["CU01","CU02"],focus=["campus_id"])],focus=["Campus","Curso"],hints=["A linha entre classes é uma associação.","No DER a chave estrangeira registra a referência; na UML a associação expressa o vínculo."]),
    q("EDA-Q05","A multiplicidade 1 junto a Campus e 0..* junto a Curso significa o quê?",["Um curso pode pertencer a muitos campi","Cada curso está ligado a um campus; um campus pode ter zero ou muitos cursos","Todo campus tem exatamente um curso","Cada curso pode existir sem campus"],1,
      "Fixe um curso: o extremo Campus vale 1. Fixe um campus: o extremo Curso vale 0..*.","campusCurso","Leia os números perto das extremidades, nos dois sentidos.",
      focus=["Campus","Curso"],hints=["Escolha primeiro um objeto Curso e olhe a multiplicidade no lado Campus.","Faça a leitura inversa, partindo de um Campus."]),
    q("EDA-Q06","EST001 aparece ligado às matrículas M001 e M003. Essa situação é permitida pelo UML atual?",["Não, cada estudante só pode ter uma matrícula","Não, porque os dois registros precisam ser iguais","Sim, mas apenas se as turmas forem iguais","Sim, cada estudante pode ter várias matrículas ao longo dos anos"],3,
      "A associação Estudante–Matricula permite múltiplas matrículas para o mesmo estudante; cada matrícula liga-se a um estudante.",
      "trajetoria","Compare as duas linhas e a multiplicidade do lado de Matricula.",
      tables=[E("MATRICULA",["id","estudante_id","turma_id"],["M001","M003"])],focus=["Estudante","Matricula"],hints=["EST001 é o mesmo objeto Estudante.","Os objetos Matricula têm IDs diferentes; a multiplicidade do lado Matricula não impõe máximo 1."]),
    q("EDA-Q07","Por que o atributo nota está em Desempenho, e não em Disciplina?",["Porque cada par matrícula/disciplina tem seu próprio resultado","Porque a nota é a identidade de um campus","Porque cada disciplina só tem uma nota para todos","Porque Desempenho deve herdar Nota"],0,
      "Desempenho representa o resultado individual em uma disciplina. M003/D03 e M005/D03 podem ter notas distintas sem duplicar Disciplina.",
      "resultado","Observe a associação com Matricula e Disciplina e compare os valores para D03.",
      tables=[E("DESEMPENHO",["matricula_id","disciplina_id","nota"],where=lambda r:r[1]=="D03")],focus=["Desempenho.nota"],hints=["D03 é a mesma disciplina nas três linhas.","Qual classe possui a informação que depende simultaneamente da matrícula e da disciplina?"]),
    q("EDA-Q08","No exemplo hipotético, para qual classe aponta o triângulo vazio das especializações?",["CursoTecnico","CursoSuperior","Curso, a classe mais geral","Matricula"],2,
      "Na generalização o triângulo vazio aponta para a classe mais geral; as especializações são tipos de Curso.",
      "heranca","Identifique a direção do triângulo. Este exemplo não altera o modelo EDA.",focus=["Curso"],hints=["Uma especialização é um tipo da classe geral.","Procure a classe que recebe os dois triângulos."]),
    q("EDA-Q09","Dado atualizar(nota, freq), qual comportamento é correto ao chamar atualizar(8, 110)?",["Aceitar, porque a nota é válida","Trocar a frequência por zero sem avisar","Recusar e preservar o estado anterior; frequência máxima é 100%","Criar uma nova matrícula"],2,
      "O tipo Real admite 110, mas a regra do domínio não admite frequência acima de 100. A operação deve retornar falso sem alterar o resultado.",
      "desempenho","O atributo frequenciaPct tem tipo Real. O domínio didático da frequência é 0 a 100.",
      simulation=sim("Chamada proposta (simulação)",["Nota","Frequência (%)"],[["8,0","110"]]),focus=["Desempenho.frequenciaPct","Desempenho.atualizar"],hints=["O tipo numérico e o intervalo de valores não são a mesma coisa.","As duas medidas precisam estar no domínio permitido."]),
    q("EDA-Q10","No modelo proposto, qual classe oferece a operação que permite verificar se uma disciplina é válida para a turma do estudante?",["Matricula, pela operação aceita(d) e pelo vínculo com Turma","Campus, pelo atributo nome","Estudante, pelo identificador id isoladamente","Desempenho, apenas por sua nota"],0,
      "Matricula conhece a Turma, que pertence ao AnoCurricular; aceita(d) consulta a compatibilidade com a etapa da Disciplina.",
      "regra","Localize a operação de verificação da matrícula, e as classes que permitem consultar as etapas.",
      focus=["Matricula.aceita","AnoCurricular.contempla"],hints=["A validação depende da turma que a matrícula referencia.","Procure a assinatura que recebe uma Disciplina e indica aceitação."]),
    q("EDA-Q11","Já existe M003/D02. Uma chamada de registrarResultado tenta criar outro Desempenho para esse mesmo par, com nota diferente. Qual regra é violada?",["A turma precisa ter um nome novo","Uma disciplina só pode participar de um resultado","A nota de uma disciplina precisa ser igual para todos","A unicidade do resultado consolidado por matrícula e disciplina"],3,
      "As duas referências formam a identificação do resultado consolidado. Alterar nota não cria uma segunda combinação válida.",
      "resultado","Separe a identificação do vínculo dos valores de nota e frequência.",
      tables=[E("DESEMPENHO",["matricula_id","disciplina_id","nota"],where=lambda r:r[:2]==["M003","D02"])],
      simulation=sim("Proposta (não cadastrada)",["Matrícula","Disciplina","Nota"],[["M003","D02","9,0"]]),focus=["Desempenho","Matricula.registrarResultado"],hints=["Verifique se o par de referências mudou.","O requisito estabelece um único resultado consolidado por par."]),
    q("EDA-Q12","O objeto m006 tenta registrar resultado em d05 com nota 8,0 e frequência 90%. Qual deve ser a decisão?",["Aceitar, pois as notas e frequências são válidas","Recusar: TU03 está em AC05, mas D05 está em AC02","Aceitar, pois a disciplina existe","Recusar apenas porque D05 é Banco de Dados"],1,
      "O vínculo M006/TU03 leva a AC05. D05 está em AC02. O modelo deve rejeitar mesmo com valores de nota e frequência válidos.",
      "regra","Siga os identificadores da matrícula até seu ano curricular e compare com a disciplina.",
      tables=[E("MATRICULA",["id","turma_id"],["M006"]),E("TURMA",["id","ano_curricular_id"],["TU03"]),E("DISCIPLINA",["id","ano_curricular_id","nome"],["D05"])],
      simulation=sim("Simulação de chamada",["Matrícula","Disciplina","Nota","Frequência (%)"],[["M006","D05","8,0","90"]]),focus=["Matricula.aceita","AnoCurricular"],hints=["M006 referencia TU03.","Compare as duas chaves ano_curricular_id da turma e da disciplina."]),
    q("EDA-Q13","Que alteração preserva o Desempenho consolidado e permite guardar cada etapa bimestral?",["Criar uma classe Estudante para cada bimestre","Substituir a nota consolidada pela última nota","Manter Desempenho e criar ResultadoEtapa, associada a ele","Adicionar uma nota diretamente em Campus"],2,
      "ResultadoEtapa representa o novo nível de detalhe enquanto Desempenho continua registrando o resultado consolidado.",
      "resultado","Investigue o modelo atual e pense onde guardar informações que ocorrem várias vezes dentro do resultado.",
      simulation=sim("Necessidade nova",["Resultado","Etapas"],[["M003/D05","1º e 2º bimestres, com valores próprios"]]),focus=["Desempenho"],hints=["O enunciado exige manter o objeto consolidado.","Uma classe adicional pode representar cada detalhe, sem alterar a identidade do objeto que já existe."]),
    q("EDA-Q14","Se o detalhe pertence exclusivamente a um Desempenho, não pode ser transferido e deixa de existir quando ele é excluído, qual representação atende ao requisito de até quatro bimestres?",["Composição: losango preenchido em Desempenho, 1 junto a ele e 0..4 junto a ResultadoEtapa","Generalização de Desempenho para ResultadoEtapa","Composição: losango preenchido em ResultadoEtapa, 4 desempenhos por etapa","Associação com exatamente um detalhe por desempenho"],0,
      "O requisito explicita propriedade exclusiva, ciclo de vida dependente e no máximo quatro etapas. O losango preenchido fica no todo; cada etapa tem exatamente um Desempenho.",
      "resultado","O UML atual ainda não contém ResultadoEtapa. Consulte a legenda e escolha a notação para o requisito novo.",
      focus=["Desempenho"],hints=["Descubra quem é o todo: o resultado consolidado ou a etapa?","O requisito permite cadastrar o resultado antes dos detalhes, que podem ser de nenhum até quatro."]),
    q("EDA-Q15","Qual informação deve impedir a repetição de uma etapa dentro de um mesmo Desempenho?",["A nota sozinha","O objeto Desempenho (matrícula e disciplina) junto ao número do bimestre","O nome da disciplina sozinho","A frequência sozinha"],1,
      "O detalhe é distinguido pelo resultado consolidado a que pertence e pelo bimestre. Nota e frequência podem coincidir.",
      "resultado","Use a identidade do resultado existente e observe o valor que diferencia as duas etapas.",
      simulation=sim("Detalhes hipotéticos",["Matrícula","Disciplina","Bimestre","Nota"],[["M005","D04","1","7,5"],["M005","D04","2","7,5"]]),focus=["Desempenho"],hints=["As duas etapas pertencem ao mesmo resultado.","Mesmo com notas iguais, o número do bimestre distingue as ocorrências."]),
    q("EDA-Q16","Já existe a etapa 1 de M003/D05. Qual teste melhor demonstra que registrarEtapa preserva o novo requisito?",["Aceitar novamente a etapa 1 sem verificar","Somar as notas e apagar os detalhes","Aceitar o bimestre 5 e substituir o resultado consolidado","Aceitar a etapa 2 válida, rejeitar outra etapa 1 e manter o consolidado"],3,
      "A proposta deve aceitar outro bimestre válido, rejeitar a duplicidade e manter as informações consolidadas. Também deve rejeitar bimestres fora de 1 a 4.",
      "resultado","A solução nova deve conservar o estado atual e validar detalhes exclusivos.",
      tables=[E("DESEMPENHO",["matricula_id","disciplina_id","nota"],where=lambda r:r[:2]==["M003","D05"])],
      simulation=sim("Condição de teste fictícia",["Resultado","Detalhe já registrado"],[["M003/D05","bimestre 1"]]),focus=["Desempenho"],hints=["Um teste pode ter um caso aceito e outro recusado.","Compare os dois casos com a regra de uma ocorrência por bimestre e a preservação do consolidado."]),
]

mem_classes={
    "Comunidade":cls("COMUNIDADE","Identifica a comunidade e permite consultar os pontos de memória.",
                     [ID(),atr("nome"),atr("descricao")],[op("listarPontos",returns="List<PontoMemoria>")]),
    "PontoMemoria":cls("PONTO_MEMORIA","Representa um lugar que reúne relatos, com coordenadas válidas.",
                      [ID(),atr("nome"),atr("descricao"),atr("latitude","Real"),atr("longitude","Real")],[op("coordenadasValidas")]),
    "Relato":cls("RELATO","Representa uma história, seu período e seu estado de publicação. Avalia condições de publicação.",
                 [ID(),atr("titulo"),atr("conteudo"),atr("periodoHistorico","String","periodo_historico"),atr("anoInicial","Integer","ano_inicial",True),atr("anoFinal","Integer","ano_final",True),atr("dataRegistro","Date","data_registro"),atr("situacaoRevisao","String","situacao_revisao"),atr("publicacaoAutorizada","Boolean","publicacao_autorizada")],
                 [op("periodoValido"),op("podePublicar"),op("podeExibir",[("m","Midia")])]),
    "Tema":cls("TEMA","Identifica uma categoria reutilizável.",[ID(),atr("nome"),atr("descricao")]),
    "RelatoTema":cls("RELATO_TEMA","Registra um vínculo único entre um Relato e um Tema."),
    "Fonte":cls("FONTE","Identifica a origem de uma informação.",[ID(),atr("tipo"),atr("descricao")]),
    "RelatoFonte":cls("RELATO_FONTE","Registra um vínculo único entre um Relato e uma Fonte."),
    "Midia":cls("MIDIA","Representa um recurso documental e sua autorização própria.",
                [ID(),atr("tipo"),atr("enderecoArquivo","String","endereco_arquivo"),atr("descricao"),atr("publicacaoAutorizada","Boolean","publicacao_autorizada")],[op("estaAutorizada")]),
}
mem_rels=from_canon("memorias",mem_classes,{("PONTO_MEMORIA","RELATO"):"reúne",("RELATO","MIDIA"):"contém"})
mem_extra={
    "Fotografia":cls(None,"Exemplo hipotético de especialização de Midia."),
    "Audio":cls(None,"Exemplo hipotético de especialização de Midia."),
}
mem_hypo_rels=[rel("Midia","Fotografia","","","","generalization"),rel("Midia","Audio","","","","generalization")]
mem_new=deepcopy(mem_classes)
mem_new["Relato"]["members"].append(op("vincularMidia",[("m","Midia"),("legenda","String")]))
mem_new["VinculoMidia"]=cls(None,"Vincula uma mídia a um relato. Guarda a legenda específica daquele vínculo.",[atr("legendaContextual")])
mem_new_rels=[r for r in mem_rels if (r["a"],r["b"])!=("Relato","Midia")] + [
    rel("Relato","VinculoMidia","1","0..*","possui"),rel("Midia","VinculoMidia","1","0..*","é usada em")]
mem_views=[
    vc("full","Modelo de domínio completo",list(mem_classes),direction="LR",note="Oito classes correspondentes às entidades da Aula 09. Os vínculos não foram alterados; as operações são propostas."),
    vc("comunidade","Comunidades e lugares",["Comunidade","PontoMemoria"],note="Cada ponto de memória pertence a uma comunidade."),
    vc("pontoRelato","Ponto de memória e Relato",["PontoMemoria","Relato"],note="A localização pertence ao ponto; o relato representa a história narrada."),
    vc("ponto","Ponto de memória",["PontoMemoria"],note="Os atributos geográficos e a operação de validação pertencem ao ponto."),
    vc("midia","Mídia",["Midia"],note="Leia os atributos e a operação de autorização."),
    vc("relato","Relato",["Relato"],note="Leia os atributos de período, os de revisão/autorização e as operações."),
    vc("temas","Classificação por temas",["Relato","RelatoTema","Tema"],note="RelatoTema guarda cada par de vínculos. Não se trata de herança."),
    vc("fontes","Fontes dos relatos",["Relato","RelatoFonte","Fonte"],note="RelatoFonte vincula uma fonte a um relato; uma fonte pode fundamentar vários relatos."),
    vc("midias","Relatos e mídias",["Relato","Midia"],note="No modelo atual cada mídia referencia apenas um relato."),
    vc("publicacao","Condições da publicação",["Relato","RelatoFonte","Fonte","Midia"],note="O relato depende de evidências e autorização; cada mídia tem a própria autorização."),
    vc("heranca","Especialização de Midia · hipótese",["Midia","Fotografia","Audio"],kind="hypothesis",note="Exemplo hipotético para leitura da notação. O modelo atual mantém o tipo da mídia como atributo."),
    vc("evolution","Modelo evoluído · mídias reutilizáveis",["Relato","VinculoMidia","Midia"],kind="evolved",note="Trecho afetado pelo requisito novo; as outras associações de Relato permanecem no modelo completo."),
]
mem_rules=[
    "Cada PontoMemoria pertence a uma Comunidade; cada Relato aponta para um PontoMemoria. Latitude e longitude são atributos do ponto, informados juntos.",
    "O período histórico está em Relato. Se os anos inicial e final forem conhecidos, anoInicial <= anoFinal; anos desconhecidos podem permanecer ausentes. dataRegistro não substitui o período.",
    "Cada Relato possui ao menos um tema. Os pares Relato + Tema e Relato + Fonte são únicos.",
    "Cada mídia pertence a um relato no modelo atual. A autorizacao de mídia não é herdada do relato.",
    "Relato.podePublicar() vale verdadeiro se estiver revisado, autorizado e possuir ao menos uma fonte. Relato.podeExibir(m) exige também que m esteja vinculada e autorizada.",
    "Latitude deve estar no intervalo de -90 a 90 e longitude de -180 a 180. A chamada coordenadasValidas() deve avaliar ambos os valores.",
    "Tudo é uma simulação. Essas autorizações não representam consentimento real; nenhuma informação de comunidade real deve ser colocada no laboratório ou em uma IA."
]
mem_study=[
    lesson("Da entidade Ponto de memória à classe PontoMemoria",
           "Na Aula 09, o DER (Diagrama de Entidade-Relacionamento) registrava lugares e histórias. Agora o diagrama de classes UML (Linguagem de Modelagem Unificada) também descreve o que os objetos podem fazer. Observe a Casa de farinha e seus relatos fictícios.",
           [
               con("Classe e objeto","PontoMemoria é uma classe. p01: PontoMemoria e p02: PontoMemoria são objetos com diferentes localizações. A classe descreve quais atributos e operações todos esses objetos têm."),
               con("Atributos","Leia -latitude: Real: - significa privado, latitude é o nome e Real é um número que pode ter parte decimal. String = texto; Integer = inteiro; Boolean = verdadeiro/falso (true/false). O período histórico pertence a Relato, não ao lugar."),
               con("Operações e visibilidade","Leia +coordenadasValidas(): Boolean: + significa público; coordenadasValidas é o nome; () significa sem parâmetros; Boolean indica que retorna verdadeiro ou falso. O método é o código que implementa a operação."),
               con("DER e UML","No modelo lógico correspondente ao DER, RELATO.ponto_memoria_id é uma FK (chave estrangeira): guarda o identificador do lugar. No UML, a associação entre Relato e PontoMemoria expressa o vínculo entre objetos. O DER e o UML são complementares; não se trata de conversão automática.")
           ],"pontoRelato",["PontoMemoria.latitude","PontoMemoria.longitude","Relato.periodoHistorico","PontoMemoria.coordenadasValidas"],
           "A localização é responsabilidade do ponto; a história e o período pertencem ao relato.",
           "Exemplo guiado · objetos e localização",
           [
               step("1. Identifique os lugares","P01 e P02 inspiram dois objetos de PontoMemoria. Os campos da classe são os mesmos, os valores mudam.",
                    M("PONTO_MEMORIA",["id","nome","latitude","longitude"],["P01","P02"],focus=["latitude","longitude"])),
               step("2. Observe histórias de um único lugar","REL01 e REL02 são objetos da classe Relato, associados ao mesmo objeto P01, mas com períodos diferentes.",
                    M("RELATO",["id","ponto_memoria_id","periodo_historico"],["REL01","REL02"],focus=["ponto_memoria_id","periodo_historico"]))
           ],"Se as coordenadas do lugar forem corrigidas, é necessário alterar todos os relatos?","Não. A localização pertence ao ponto. Os relatos continuam vinculados ao mesmo objeto PontoMemoria."),
    lesson("Como os relatos compartilham temas?",
           "Uma associação é um vínculo entre objetos. A multiplicidade é lida olhando a extremidade oposta ao objeto de partida. Uma classe que representa o vínculo pode preservar a estrutura que já vimos no DER.",
           [
               con("Multiplicidade","1 = exatamente um; 0..1 = zero ou um; 0..* = zero ou muitos; 1..* = um ou mais. Cada Relato deve ter pelo menos um vínculo de tema. Um Tema pode participar de vários vínculos."),
               con("Classes de vínculo","RelatoTema e RelatoFonte representam cada par associado. Elas não precisam ter atributos de chave estrangeira duplicados no diagrama conceitual: suas associações expressam os pares. São classes comuns de vínculo neste modelo."),
               con("Outros tipos de relação","Compare os três exemplos logo abaixo. Associação simples representa vínculo; agregação destaca todo–parte sem semântica universal de ciclo de vida; composição exige propriedade composta e exclusão das partes ainda ligadas. Generalização é diferente: representa uma relação é-um.")
           ],"temas",["RelatoTema"],"O vínculo permite representar vários temas de um relato e reutilizar o mesmo tema.",
           "Exemplo guiado · tema Trabalho",
           [
               step("1. Veja o objeto Tema","Trabalho tem o identificador T02. Não é necessário criar outro cadastro desse tema para usá-lo em outra história.",
                    M("TEMA",["id","nome"],["T02"])),
               step("2. Observe os objetos de vínculo","Os pares REL01/T02 e REL02/T02 representam vínculos diferentes que usam o mesmo Tema. REL01 também se vincula a T01.",
                    M("RELATO_TEMA",["relato_id","tema_id"],where=lambda r:r in [["REL01","T01"],["REL01","T02"],["REL02","T02"]],focus=["relato_id","tema_id"]))
           ],"A classe RelatoTema é uma especialização de Tema?","Não. Ela representa o vínculo entre dois objetos; um vínculo não é um tipo de tema.",
           extra={"view":"heranca","title":"Outro tipo de relação · generalização","text":"Exemplo hipotético: Fotografia e Audio são tipos de Midia; o triângulo indica a classe geral. O modelo atual mantém tipo como atributo. Herança é uma possibilidade quando subtipos necessitam de características ou comportamentos próprios."}),
    lesson("Quem deve verificar as condições de publicação?",
           "Uma classe de domínio pode ter responsabilidades que ajudam a preservar as regras. Vamos analisar uma situação da base fictícia: nem toda mídia de um relato pode ser exibida publicamente.",
           [
               con("Responsabilidade","Relato.podePublicar() consulta se o relato foi revisado, autorizado e tem ao menos uma fonte. Relato.podeExibir(m) verifica também se a mídia está vinculada e autorizada."),
               con("Encapsulamento","A autorização é um atributo distinto em Relato e Midia. A operação pública estaAutorizada() permite consultar a autorização da mídia. A implementação é responsável por preservar a regra; visibilidade por si só não basta."),
               con("Invariantes","Latitude: de -90° a 90°. Longitude: de -180° a 180°. Verifique os dois valores. Se os dois anos históricos forem conhecidos, o inicial deve ser menor ou igual ao final. Se um ano for desconhecido, deixe-o ausente: não invente datas.")
           ],"publicacao",["Relato.podePublicar","Relato.podeExibir","Midia.estaAutorizada"],"Relato reúne as condições de publicação e Midia conserva sua própria autorização.",
           "Exemplo guiado · um relato e duas mídias",
           [
               step("1. Verifique o relato","REL01 está revisado e autorizado, mas precisamos conferir também as fontes.",
                    M("RELATO",["id","situacao_revisao","publicacao_autorizada"],["REL01"],focus=["situacao_revisao","publicacao_autorizada"])),
               step("2. Confira a evidência","Os vínculos de RelatoFonte permitem encontrar as fontes F01 e F02. O relato cumpre a condição de pelo menos uma fonte.",
                    M("RELATO_FONTE",["relato_id","fonte_id"],["REL01"],focus=["fonte_id"])),
               step("3. Consulte as mídias","MD01 está autorizada e MD02 não. podePublicar() pode retornar true para REL01; podeExibir(md02) deve retornar false. A autorização de cada recurso permanece independente.",
                    M("MIDIA",["id","relato_id","tipo","publicacao_autorizada"],["MD01","MD02"],focus=["publicacao_autorizada"]),
                    simulation=sim("Simulação de operação",["Chamada","Retorno esperado"],[["rel01.podeExibir(md01)","true"],["rel01.podeExibir(md02)","false"]]))
           ],"Se o relato for autorizado, sua mídia também está automaticamente autorizada?","Não. Publicar exige as condições do relato e, para cada mídia exibida, que esteja vinculada e autorizada."),
    lesson("Como representar o novo vínculo entre relato e mídia?",
           "No modelo atual, cada mídia está ligada a exatamente um relato. O novo requisito é reutilizar a mesma fotografia em vários relatos, com uma legenda diferente em cada história. É preciso representar a informação relativa ao vínculo.",
           [
               con("Reutilização","Uma fotografia é um objeto Midia. Replicar seu cadastro apenas para mudar uma legenda pode gerar inconsistências de identificação e autorização."),
               con("Atributos da relação","Se o valor depende da combinação de dois objetos, pense em uma classe que represente o vínculo. Compare com RelatoTema, usado para reutilizar temas."),
               con("Verificar com IA","A proposta precisa preservar atributos e operações, retirar o vínculo que ficaria redundante, definir as multiplicidades e testar exemplos. Não envie matrículas, dados reais ou histórias não autorizadas à IA.")
           ],"midias",["Relato","Midia"],"Recorte do modelo atual: Midia está ligada diretamente a um Relato.",
           "Exemplo guiado · uma fotografia, dois contextos",
           [
               step("1. Observe o registro atual","MD01 é uma fotografia de REL01. O cadastro possui uma referência ao relato e uma autorização global.",
                    M("MIDIA",["id","relato_id","tipo","publicacao_autorizada"],["MD01"],focus=["id","relato_id"])),
               step("2. Leia o que precisa mudar","São dois contextos de uso para a mesma mídia; as legendas podem ter valores diferentes sem duplicar a informação global da fotografia.",
                    simulation=sim("Requisito novo · vínculos hipotéticos",["Mídia","Relato","Legenda pretendida"],[["MD01","REL01","Construção coletiva"],["MD01","REL02","Trabalho comunitário"]]))
           ],"Uma única legenda armazenada em Midia resolveria os dois contextos?","Não preservaria duas legendas independentes para uma única mídia. É preciso representar cada uso de maneira distinta, sem duplicar o cadastro da fotografia.",
           extra={"view":"temas","title":"Compare com uma associação que já existe","text":"O padrão Relato–RelatoTema–Tema separa a identidade do tema da identidade do vínculo. Investigue como adaptar esse padrão ao novo requisito, sem presumir que uma classe precisa herdar de outra."})
]
mem_questions=[
    q("MEM-Q01","Qual alternativa representa um objeto da classe Midia?",["Midia","Fotografia (tipo textual)","Relato","md05: Midia"],3,
      "md05: Midia identifica uma instância da classe Midia. Midia é o tipo; Fotografia é o valor de tipo no registro MD05.",
      "midia","Compare a definição da classe com um valor de identificador da base de objetos.",
      tables=[M("MIDIA",["id","tipo","descricao"],["MD05"])],focus=["Midia"],hints=["Na notação objeto: Classe, antes de dois-pontos vem o nome do objeto.","Procure a instância de Midia que representa o registro MD05."]),
    q("MEM-Q02","O que representa -latitude: Real em PontoMemoria?",["Atributo privado de tipo numérico real","Operação pública sem argumentos","Identificador obrigatório de uma história","Multiplicidade de uma associação"],0,
      "Latitude é atributo de PontoMemoria. O sinal - denota privado e Real indica tipo numérico real.",
      "ponto","Examine o compartimento de atributos e consulte a legenda de visibilidade.",focus=["PontoMemoria.latitude"],hints=["O nome não possui parênteses, portanto não é operação.","O símbolo - é uma marca de visibilidade."]),
    q("MEM-Q03","Como ler +podeExibir(m: Midia): Boolean em Relato?",["Atributo que guarda uma lista de fontes","Relação que torna toda mídia pública","Operação pública que recebe um objeto Midia e retorna verdadeiro ou falso","Método privado sem argumentos"],2,
      "A operação pública recebe m, cujo tipo é Midia, e retorna uma decisão booleana. O diagrama não mostra a implementação.",
      "midias","Localize a assinatura no compartimento inferior de Relato.",focus=["Relato.podeExibir"],hints=["Dentro dos parênteses está o parâmetro m: Midia.","O tipo de retorno, depois dos parênteses, é Boolean."]),
    q("MEM-Q04","Como representar o vínculo RELATO.ponto_memoria_id no modelo de domínio?",["Associar Relato a PontoMemoria, mantendo a FK no modelo relacional","Criar uma classe para cada coordenada","Fazer Relato herdar de PontoMemoria","Apagar a localização do relato"],0,
      "No domínio a associação liga os objetos. O modelo de persistência continua usando a FK; ela não precisa estar duplicada como atributo no recorte UML.",
      "pontoRelato","Compare a referência da tabela com a linha entre os dois tipos.",
      tables=[M("RELATO",["id","ponto_memoria_id","periodo_historico"],["REL01","REL02"])],focus=["PontoMemoria","Relato"],hints=["A FK é uma maneira de armazenar a referência.","A linha do UML representa o vínculo entre os objetos associados."]),
    q("MEM-Q05","Como interpretar 1 junto a PontoMemoria e 0..* junto a Relato?",["Cada relato pode ter vários pontos","Cada ponto tem exatamente um relato","Um relato pode existir sem ponto","Cada relato tem um ponto; um ponto pode reunir zero ou vários relatos"],3,
      "Partindo de um relato, a multiplicidade junto a PontoMemoria é 1. Partindo de um ponto, a multiplicidade junto a Relato é 0..*.",
      "pontoRelato","Faça a leitura a partir de cada classe, olhando o número do outro lado.",
      focus=["PontoMemoria","Relato"],hints=["Fixe um único Relato e olhe a extremidade PontoMemoria.","Agora fixe um único PontoMemoria e olhe a extremidade Relato."]),
    q("MEM-Q06","Relato está ligado a RelatoTema com multiplicidade 1..* do lado do vínculo. Um novo relato sem nenhum tema atende ao modelo atual?",["Sim, pois todo tema é opcional","Não, o modelo exige pelo menos um vínculo de tema por relato","Sim, se suas coordenadas forem válidas","Não, porque cada relato precisa de exatamente quatro temas"],1,
      "O 1..* no extremo RelatoTema determina a existência de pelo menos um vínculo temático por relato.",
      "temas","Leia a multiplicidade mínima de RelatoTema para um único Relato.",focus=["RelatoTema"],hints=["O primeiro número representa o limite mínimo.","1..* exclui a quantidade zero."]),
    q("MEM-Q07","F03 fundamenta REL03 e REL04. Qual classe permite reutilizar a mesma Fonte sem duplicá-la?",["PontoMemoria","Midia","RelatoFonte, que representa os dois vínculos","Comunidade"],2,
      "RelatoFonte representa o par relato/fonte. Dois vínculos distintos podem usar a mesma Fonte F03.",
      "fontes","Observe o vínculo entre Fonte e Relato.",
      tables=[M("RELATO_FONTE",["relato_id","fonte_id"],["REL03","REL04"],focus=["fonte_id"])],focus=["RelatoFonte"],hints=["A Fonte continua sendo um único objeto.","Procure a classe intermediária que representa os pares."]),
    q("MEM-Q08","No recorte hipotético, o triângulo vazio aponta para Midia. Que relação isso representa?",["Composição: Midia é parte de Audio","Generalização: Fotografia e Audio são especializações de Midia","Associação obrigatória: Midia sempre possui as duas instâncias","Agregação: cada Midia guarda uma Fotografia"],1,
      "O triângulo vazio aponta para a classe mais geral. Os subtipos podem compartilhar características definidas em Midia.",
      "heranca","Leia a notação do exemplo hipotético, separado do modelo atual.",focus=["Midia","Fotografia","Audio"],hints=["O triângulo vazio é diferente dos losangos.","A relação é do tipo é-um, não contém-um."]),
    q("MEM-Q09","REL03 possui uma fonte, porém está em revisão e não autorizado. O que podePublicar() deve retornar?",["true, porque tem fonte","true, porque possui um ponto","false, pois precisa estar revisado e autorizado, além de ter fonte","true, porque há outro relato publicado no ponto"],2,
      "Uma fonte satisfaz apenas uma das condições. REL03 não está revisado nem autorizado; a operação deve retornar false.",
      "publicacao","Examine as condições: revisão concluída, autorização e pelo menos uma fonte.",
      tables=[M("RELATO",["id","situacao_revisao","publicacao_autorizada"],["REL03"]),M("RELATO_FONTE",["relato_id","fonte_id"],["REL03"])],focus=["Relato.podePublicar"],hints=["Verifique os três requisitos, não apenas a fonte.","EM_REVISAO e NAO não satisfazem duas das condições."]),
    q("MEM-Q10","REL01 pode ser publicado, mas a autorização de MD02 é NAO. O que rel01.podeExibir(md02) deve retornar?",["false, pois a mídia também precisa estar autorizada","true, pois a autorização do relato é suficiente","true, pois MD02 é áudio","false, porque relatos não podem ter mídia"],0,
      "Mesmo com o relato publicável, a operação deve verificar que cada mídia está vinculada e autorizada. MD02 tem autorização negativa.",
      "midias","Observe que Relato e Midia têm atributos de autorização diferentes.",
      tables=[M("RELATO",["id","situacao_revisao","publicacao_autorizada"],["REL01"]),M("MIDIA",["id","relato_id","publicacao_autorizada"],["MD02"])],focus=["Relato.podeExibir","Midia.publicacaoAutorizada"],hints=["Uma autorização não implica a outra.","Observe publicacao_autorizada de MIDIA."]),
    q("MEM-Q11","Um ponto fictício tem latitude 91° e longitude -44,350°. Qual operação deve retornar falso?",["Relato.podePublicar()","Midia.estaAutorizada()","Comunidade.listarPontos()","PontoMemoria.coordenadasValidas()"],3,
      "O atributo latitude pertence a PontoMemoria. O limite é de -90 a 90; a operação deve detectar a violação.",
      "ponto","O domínio de latitude é -90 a 90; o de longitude, -180 a 180.",
      simulation=sim("Proposta (não cadastrada)",["Latitude","Longitude"],[["91","-44,350"]]),focus=["PontoMemoria.latitude","PontoMemoria.coordenadasValidas"],hints=["A classe que guarda a localização é PontoMemoria.","Localize a operação que valida suas coordenadas."]),
    q("MEM-Q12","Uma proposta informa anoInicial 2000 e anoFinal 1990. O que periodoValido() deve verificar?",["Aceitar, pois os dois são valores inteiros","Recusar, pois o ano inicial não pode ser posterior ao final","Substituir ambos por dataRegistro","Recusar todos os relatos com anos desconhecidos"],1,
      "Quando os dois anos existem, o ano inicial deve ser menor ou igual ao ano final. Anos desconhecidos podem permanecer ausentes sem inventar datas.",
      "relato","Compare os campos que representam os limites do período com a data de registro.",
      simulation=sim("Proposta (simulação)",["anoInicial","anoFinal","dataRegistro"],[["2000","1990","2026-09-09"]]),focus=["Relato.anoInicial","Relato.anoFinal","Relato.periodoValido"],hints=["O ano de registro é distinto do período histórico.","Compare a ordem dos dois anos quando ambos foram informados."]),
    q("MEM-Q13","Que alteração permite cadastrar uma mídia uma vez e associá-la a vários relatos?",["Criar VinculoMidia entre Relato e Midia, substituindo a associação direta","Criar um novo objeto Midia para cada uso","Fazer Midia herdar de Relato","Eliminar a classe Relato"],0,
      "A classe de vínculo representa cada uso, preserva uma única mídia e substitui a associação direta que limitava a mídia a um relato.",
      "midias","Este é o diagrama atual. Compare a necessidade nova com o padrão de RelatoTema estudado.",
      simulation=sim("Vínculos pretendidos",["Mídia","Relatos"],[["MD01","REL01, REL02"]]),focus=["Relato","Midia"],hints=["A identidade MD01 precisa ser preservada.","Uma classe intermediária pode representar os pares sem duplicar Midia."]),
    q("MEM-Q14","Onde deve ficar legendaContextual, se a mesma fotografia precisa de uma legenda diferente para cada relato?",["Na Comunidade, pois todos os relatos têm a mesma legenda","Em Midia, com uma única legenda global","Em VinculoMidia, pois a legenda caracteriza o uso em cada relato","Em PontoMemoria, junto à latitude"],2,
      "A legenda contextual depende do par Relato + Midia. Por isso pertence à classe que representa esse vínculo.",
      "midias","Duas linhas hipotéticas compartilham a mídia, mas têm descrições diferentes.",
      simulation=sim("Informações do requisito",["Mídia","Relato","Legenda"],[["MD01","REL01","Construção coletiva"],["MD01","REL02","Saberes da produção"]]),focus=["Midia"],hints=["O atributo não descreve apenas a fotografia isolada.","Qual objeto representa o par uso–mídia em um relato específico?"]),
    q("MEM-Q15","Qual multiplicidade é adequada para os dois vínculos do novo modelo, se relatos podem não ter mídias e mídias podem estar cadastradas antes de serem usadas?",["Cada vínculo deve ter zero relatos e zero mídias","Cada relato tem exatamente uma mídia e cada mídia um relato","Cada vínculo pertence a vários relatos, mas a uma única mídia","Cada vínculo refere exatamente um relato e uma mídia; cada relato ou mídia pode ter zero ou muitos vínculos"],3,
      "Os dois lados da associação muitos-para-muitos são representados por vínculos: cada vínculo tem um relato e uma mídia; cada objeto pode ter 0..* desses vínculos.",
      "midias","O modelo mostrado é o anterior. Raciocine sobre a classe de vínculo e as necessidades do novo requisito.",focus=["Relato","Midia"],hints=["Um vínculo é uma combinação de dois objetos, não uma lista de objetos.","Considere que as duas entidades podem existir antes de receber um vínculo."]),
    q("MEM-Q16","Qual teste comprova que a extensão reutiliza MD01 e preserva a regra de associação única?",["Cadastrar MD01 duas vezes com o mesmo identificador","Manter uma MD01 e criar vínculos REL01/MD01 e REL02/MD01 com legendas distintas; rejeitar outro REL01/MD01","Salvar dois relatos no atributo tipo de Midia","Apagar a autorização para que todas as mídias sejam públicas"],1,
      "Dois vínculos distintos podem reutilizar o mesmo objeto MD01; repetir o mesmo par deve ser rejeitado. As autorizações continuam necessárias.",
      "midias","A mídia já está cadastrada. A solução precisa preservar esse objeto e distinguir seus usos.",
      tables=[M("MIDIA",["id","relato_id","tipo"],["MD01"])],
      simulation=sim("Requisito novo (hipótese)",["Mídia","Histórias a documentar"],[["MD01","REL01 e REL02"]]),focus=["Midia.id","Relato.id"],hints=["Os identificadores de mídia não devem ser duplicados.","Teste dois pares diferentes e uma tentativa de repetir um par."]),
]

# Consistência do conteúdo e derivação visual de uma única fonte.
NS="{http://www.w3.org/2000/svg}"
ET.register_namespace("", NS[1:-1])
def fmt_type(t): return t.replace("<","~").replace(">","~")
def uml_label(m):
    if m["kind"]=="attribute":
        return m["visibility"]+m["name"]+": "+m["type"]+(" [0..1]" if m["optional"] else "")
    return m["visibility"]+m["name"]+"("+", ".join(n+": "+t for n,t in m["params"])+"): "+m["type"]
def label_lines(m):
    # Quebra apenas nas fronteiras de parâmetros. Não corta nomes ou tipos.
    if m["kind"]=="operation" and len(uml_label(m))>37 and len(m["params"])>1:
        p=[n+": "+t for n,t in m["params"]]
        first=m["visibility"]+m["name"]+"("+p[0]+","
        rest="  "+", ".join(p[1:])+"):"
        return [first,rest,"  "+m["type"]]
    if m["kind"]=="operation" and len(uml_label(m))>37:
        before,after=uml_label(m).rsplit(": ",1); return [before+":","  "+after]
    return [uml_label(m)]
def mermaid(classes,relations,ids,direction="TB"):
    lines=["classDiagram","    direction "+direction]
    for name in ids:
        members=classes[name]["members"]
        if not members: lines.append("    class "+name)
        else:
            lines.append("    class "+name+" {")
            for m in members:
                if m["kind"]=="attribute":
                    val=m["visibility"]+fmt_type(m["type"])+" "+m["name"]
                    if m["optional"]: val+=" [0..1]"
                else:
                    val=m["visibility"]+m["name"]+"("+", ".join(fmt_type(t)+" "+n for n,t in m["params"])+") "+fmt_type(m["type"])
                lines.append("        "+val)
            lines.append("    }")
    for r in relations:
        a,b,kind=r["a"],r["b"],r["kind"]
        if kind=="generalization": lines.append(f"    {a} <|-- {b}"); continue
        sym={"association":"--","composition":"*--","aggregation":"o--"}[kind]
        lines.append(f'    {a} "{r["aMult"]}" {sym} "{r["bMult"]}" {b}'+(" : "+r["label"] if r["label"] else ""))
    return "\n".join(lines)+"\n"

def render_svg(classes,relations,ids,direction,title):
    esc=lambda s:html.escape(s,quote=True)
    lines=['digraph G {',
           f'graph [rankdir={direction}, bgcolor="transparent",pad=0.20,nodesep=0.53,ranksep=0.85,splines=polyline,outputorder=edgesfirst,fontname="Arial"];',
           'node [shape=plain,fontname="Arial",fontsize=13];',
           'edge [fontname="Arial",fontsize=11,fontcolor="#1e4833",color="#35684d",penwidth=1.55,labelfontname="Arial",labelfontsize=12,labelfontcolor="#173e2a",labeldistance=2.0,labelangle=32,arrowsize=0.95];']
    for name in ids:
        members=classes[name]["members"]
        rows=[f'<TR><TD BGCOLOR="#e4f1e8" ALIGN="CENTER" CELLPADDING="8"><FONT COLOR="#153e2b" POINT-SIZE="15"><B>{name}</B></FONT></TD></TR>']
        # Dois compartimentos separados. Textos em cinza indicam compartimento vazio, não membros.
        for kind,placeholder in [("attribute","sem atributos próprios"),("operation","sem operações neste recorte")]:
            rows.append('<HR/>')
            ms=[m for m in members if m["kind"]==kind]
            if not ms:
                rows.append(f'<TR><TD ALIGN="LEFT" CELLPADDING="6"><FONT COLOR="#526b5b" POINT-SIZE="11"><I>{placeholder}</I></FONT></TD></TR>')
            else:
                for m in ms:
                    parts='<BR ALIGN="LEFT"/>'.join(esc(p) for p in label_lines(m))
                    rows.append(f'<TR><TD ALIGN="LEFT" CELLPADDING="5"><FONT COLOR="#1b3528" POINT-SIZE="12">{parts}</FONT></TD></TR>')
        label='<TABLE BORDER="1" COLOR="#88ae97" BGCOLOR="#ffffff" CELLBORDER="0" CELLSPACING="0" CELLPADDING="0">'+''.join(rows)+'</TABLE>'
        lines.append(f'{name} [label=<{label}>];')
    for r in relations:
        a,b,kind=r["a"],r["b"],r["kind"]
        if kind=="generalization":
            lines.append(f'{a} -> {b} [dir=back,arrowtail=empty];')
        else:
            attrs=['dir=none'] if kind=="association" else ['dir=back','arrowtail='+("diamond" if kind=="composition" else "odiamond")]
            attrs.extend(["taillabel="+json.dumps(r["aMult"]),"headlabel="+json.dumps(r["bMult"]),"label="+json.dumps(r["label"],ensure_ascii=False)])
            lines.append(f'{a} -> {b} ['+",".join(attrs)+'];')
    # Organize o percurso mais longo em três faixas para projeção e leitura.
    # Os agrupamentos afetam somente a disposição gráfica, não o modelo UML.
    if set(ids)==set(eda_classes):
        lines.extend(['{ rank=same; Campus; Curso; AnoCurricular; }',
                      '{ rank=same; Estudante; Turma; Disciplina; }',
                      '{ rank=same; Matricula; Desempenho; }'])
    lines.append('}')
    p=subprocess.run(["dot","-Tsvg"],input="\n".join(lines),text=True,encoding="utf-8",capture_output=True,check=True)
    if p.stderr.strip(): raise RuntimeError(p.stderr)
    root=ET.fromstring(p.stdout)
    root.set("role","img");root.set("aria-label",title+". Classes: "+", ".join(ids)+".")
    root.set("class","uml-svg");root.attrib.pop("width",None);root.attrib.pop("height",None)
    for graph in root.findall(NS+"g"):
        for child in list(graph):
            if child.tag==NS+"polygon" and child.get("fill")=="transparent":graph.remove(child)
    seen_nodes=set();seen_edges=set()
    for group in root.iter(NS+"g"):
        kind=group.get("class","")
        t=group.find(NS+"title")
        if t is None: continue
        if kind=="node":
            name=t.text;seen_nodes.add(name);group.set("data-class",name)
            ml={line.strip():m["id"] for m in classes[name]["members"] for line in label_lines(m)}
            for child in group.iter():
                if child.tag==NS+"polygon" and child.get("fill")=="#e4f1e8":child.set("class","class-head")
                if child.tag==NS+"polygon" and child.get("stroke")=="#88ae97":child.set("class","class-frame")
                if child.tag==NS+"text":
                    label="".join(child.itertext()).strip()
                    if label in ml: child.set("data-member",ml[label])
        elif kind=="edge":
            edge=t.text;seen_edges.add(edge);group.set("data-relation",edge)
    assert set(ids)==seen_nodes
    assert seen_edges=={r["a"]+"->"+r["b"] for r in relations}
    # Cada relação de associação tem as multiplicidades renderizadas nas pontas.
    for group in root.iter(NS+"g"):
        if group.get("class")!="edge":continue
        edge=group.get("data-relation")
        r=next(r for r in relations if r["a"]+"->"+r["b"]==edge)
        texts=group.findall(NS+"text")
        txt=["".join(x.itertext()) for x in texts]
        if r["kind"]!="generalization":
            assert r["aMult"] in txt and r["bMult"] in txt,(edge,txt)
            # Separe o verbo das cardinalidades quando o layout aproxima
            # seus centros (sobretudo nas associações horizontais).
            if r["label"] and txt and txt[0]==r["label"]:
                verb=texts[0]
                x,y=float(verb.get("x")),float(verb.get("y"))
                nearby=any(abs(y-float(t.get("y")))<13 and
                    abs(x-float(t.get("x")))<(len(r["label"])*6.8+len(t.text or "")*7.2)/2+3
                    for t in texts[1:])
                if nearby:verb.set("y",f"{y-14:.2f}")
    return ET.tostring(root,encoding="unicode").replace(' xmlns:ns1="http://www.w3.org/1999/xlink"','')

def validate_table(data,table):
    src=data["tables"][table["entity"]]
    ix=[src["columns"].index(c) for c in table["columns"]]
    assert set(table["focus"])<=set(table["columns"])
    for row in table["rows"]:
        assert row in [[r[i] for i in ix] for r in src["rows"]]
def compile_track(key,classes,relations,extra,hypo_rels,evolved,evolved_rels,views,study,qs,rules,scenario,sol):
    base=BASE[key]
    assert len(classes)==8 and len(qs)==16 and len(study)==4
    assert len(relations)==len(base["relations"])
    byid={}
    assert sorted(c["entity"] for c in classes.values())==sorted(base["tables"])
    for c in classes.values():
        for m in c["members"]:
            if m["kind"]=="attribute":assert m["column"] in base["tables"][c["entity"]]["columns"]
    for v in views:
        mode=v["kind"]
        source=classes if mode=="base" else ({**classes,**extra} if mode=="hypothesis" else evolved)
        allrels=relations if mode=="base" else (hypo_rels if mode=="hypothesis" else evolved_rels)
        ids=v["classes"]; rs=[r for r in allrels if r["a"] in ids and r["b"] in ids]
        v={**v,"relations":rs,"mermaid":mermaid(source,rs,ids,v["direction"]),
           "svg":render_svg(source,rs,ids,v["direction"],v["title"])}
        byid[v["id"]]=v
    # Checks: scopes, source-table fidelity, focus members and stable correct IDs.
    def focus_ok(view,focus):
        model={**classes,**extra,**evolved}
        for raw in focus:
            a,*member=raw.split(".");assert a in byid[view]["classes"],(key,view,raw)
            if member:assert member[0] in [m["id"] for m in model[a]["members"]]
    for s in study:
        assert s["view"] in byid
        focus_ok(s["view"],s["focus"])
        for st in s["steps"]:
            for t in st["tables"]:validate_table(base,t)
            if st["simulation"]:assert all(len(r)==len(st["simulation"]["columns"]) for r in st["simulation"]["rows"])
        if s["extra"]: assert s["extra"]["view"] in byid
    for qi in qs:
        g=qi["guide"]
        assert g["view"] in byid and byid[g["view"]]["kind"]!="evolved"
        focus_ok(g["view"],g["focus"])
        for t in g["tables"]:validate_table(base,t)
        if g["simulation"]:assert all(len(r)==len(g["simulation"]["columns"]) for r in g["simulation"]["rows"])
    return dict(title=base["title"],classes=classes,relations=relations,views=byid,tables=base["tables"],
                der=base["mermaid"],study=study,questions=qs,rules=rules,scenario=scenario,solution=sol,
                evolvedClasses=evolved,evolvedRelations=evolved_rels)

DATA=dict(version=VERSION,activity=ACTIVITY,missions=MISSIONS,relationshipExamples=RELATIONSHIP_EXAMPLES,relationshipDecision=RELATIONSHIP_DECISION,tracks={
    "eda":compile_track("eda",eda_classes,eda_rels,eda_extra,eda_hypo_rels,eda_new,eda_new_rels,eda_views,eda_study,eda_questions,eda_rules,
       "Registrar notas e frequências de 1 a 4 bimestres sem alterar automaticamente o resultado consolidado. Cada etapa é detalhe exclusivo de um Desempenho, não pode ser transferida e deixa de existir se ele for excluído; o resultado pode existir antes de suas etapas. Não permita repetir o bimestre para a mesma matrícula/disciplina.",
       dict(description="ResultadoEtapa guarda bimestre, nota e frequência, com uma operação de atualização. Desempenho conserva sua identificação por matrícula/disciplina e passa a registrar as etapas, validando o intervalo 1 a 4, valores e unicidade. A composição fica no Desempenho devido ao requisito explícito de propriedade e ciclo de vida; o limite é 0..4 etapas por Desempenho e exatamente um Desempenho por etapa.",
            tests=[["Adicionar bimestre 1 válido ao consolidado","Aceitar"],["Adicionar bimestre 2 válido ao mesmo consolidado","Aceitar"],["Repetir bimestre 1 ou tentar bimestre 5","Rejeitar; conservar estado"],["Conferir nota consolidada após as chamadas","Igual à anterior; nenhum cálculo automático especificado"]])),
    "memorias":compile_track("memorias",mem_classes,mem_rels,mem_extra,mem_hypo_rels,mem_new,mem_new_rels,mem_views,mem_study,mem_questions,mem_rules,
       "Cadastrar uma fotografia uma única vez e associá-la a vários relatos. Cada uso deve ter uma legenda contextual própria. Relato e Midia podem existir antes de ganhar vínculos. Uma mesma combinação relato/mídia não pode ser repetida. Preserve a autorização própria da mídia e as condições de publicação dos relatos.",
       dict(description="Substitua a associação direta entre Relato e Midia por VinculoMidia. Cada vínculo refere exatamente um Relato e uma Midia; ambos podem ter 0..* vínculos. legendaContextual pertence ao vínculo. Relato ganha vincularMidia(m, legenda), que impede repetir o par, enquanto podeExibir(m) continua verificando vínculo e as duas autorizações. Não se deve duplicar a fotografia nem remover sua autorização.",
            tests=[["Vincular MD01 a REL01 com legenda A","Aceitar (ou migrar o vínculo existente)"],["Vincular MD01 a REL02 com legenda B","Aceitar; mesma mídia, outra legenda"],["Repetir REL01/MD01","Rejeitar duplicata"],["Tentar exibir mídia não autorizada em relato autorizável","Rejeitar exibição"]]))
})
def write_outputs():
    (LESSON/"conteudo.js").write_text("/* Gerado por docs/aula10/gerar-conteudo.py; dados integralmente sintéticos. */\n(function(root){ 'use strict'; root.PPI_A10 = "+json.dumps(DATA,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")+"; })(typeof globalThis === 'object' ? globalThis : this);\n",encoding="utf-8")
    bank={"versao":VERSION,"atividade":ACTIVITY,"chaves":{}}
    for key,d in DATA["tracks"].items():
        bank["chaves"][key.upper()]={"A10-"+q["id"]:"O"+str(q["correct"]+1) for q in d["questions"]}
    (HERE/"gabarito-aula10-v10.json").write_text(json.dumps(bank,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    md=["# PPI I — Aula 10: do DER ao diagrama de classes UML",
        "**IFMA · Campus Itapecuru-Mirim · Técnico em Informática integrado ao Ensino Médio.**",
        "**Revisão didática 1.1.2 · 02/12/2026 (modelos e avaliação v1.0).**",
        "[Abrir o Laboratório Vivo](https://thalesvalente.github.io/teaching-interdisciplinary-project/lessons/aula-10-diagrama-de-classes/laboratorio.html).",
        "## Finalidade e continuidade",
        "Aula de 50 minutos, preparada como continuidade da Aula 09, que apresentou o DER e o modelo lógico dos dois projetos. Corresponde à Unidade U4 do plano de ensino PPI I: classes, objetos, responsabilidades e rastreabilidade entre requisitos, dados e POO. É uma proposta de replanejamento didático; não altera o plano SUAP, o instrumento PPI1-4C ou notas anteriores.",
        "Os modelos são pedagógicos, com operações propostas (contratos de comportamento, não implementações). O modelo conceitual de domínio da UML não é um esquema de tabelas: uma associação representa vínculos entre objetos; suas PK/FK continuam no modelo de persistência. Classes comuns representam vínculos associativos para facilitar a rastreabilidade. Não se deduz composição ou herança automaticamente das FKs. As cardinalidades são mantidas desde o DER consolidado da Aula 09; os exemplos de generalização são hipóteses separadas. As classes de vínculo sem atributos ou operações próprios têm compartimentos vazios.",
        "O snapshot `base-aula09.json` foi extraído da Aula 09 v1.9 no commit `bf5eb2243a2289fdc87dd348b51ceb39e42c7be2`, SHA do HTML `8c8b7b39704d04680646298c9774d20c4af3da96`. Todos os dados são fictícios.",
        "## Roteiro e objetivos",
        "| Tempo | Missão | Resultado esperado |","|---|---|---|",
        "| 0–3 min | Identificar equipe e trilha | Selecionar o projeto |",
        "| 3–15 min | Classes e objetos | Distinguir classe, objeto, atributo, tipo, operação e visibilidade |",
        "| 15–25 min | Relacionamentos | Ler associação, multiplicidade e generalização; diferenciar agregação e composição |",
        "| 25–35 min | Responsabilidades | Verificar regras, encapsulamento e condições de aceitação |",
        "| 35–48 min | Evolução com IA | Escolher extensão, testar e comparar o modelo |",
        "| 48–50 min | Comprovante e síntese | Baixar PDF da atividade |",
        "## Notação",
        "- Um retângulo de classe tem compartimentos para nome, atributos e operações. Atributos: `-nome: String`; operações: `+aceita(d: Disciplina): Boolean`. + indica público; - privado; # protegido; ~ visibilidade de pacote.",
        "- Em cada associação, a multiplicidade junto à classe B indica quantos objetos B podem se ligar a um objeto A. 0..*, 1..*, 0..1, 1 e 0..4 seguem essa leitura. Usamos traço contínuo sem indicar navegabilidade.",
        "- Triângulo vazio aponta para a classe geral. O losango vazio indica agregação compartilhada: a semântica precisa depende do domínio, não implica exclusividade ou exclusão. O losango preenchido indica composição: no máximo um proprietário composto simultâneo; a exclusão do todo elimina as partes ainda ligadas. Se permitido pelo modelo, uma parte pode ser destacada antes da exclusão. Ambos os losangos ficam junto ao todo (OMG UML 2.5.1, seção 11.2.3).",
        "- Os SVGs são derivados dos mesmos membros, relações e multiplicidades usados para gerar o Mermaid. O código Mermaid escreve o tipo antes do nome de alguns membros e separa o tipo de retorno por um espaço; a notação visual segue a forma UML nome: tipo. As figuras podem mostrar compartimentos vazios e assinaturas quebradas em linhas apenas para leitura.",
    ]
    md.extend(["### Exemplos formativos de relações (fora dos modelos dos projetos)", RELATIONSHIP_DECISION])
    for ex in RELATIONSHIP_EXAMPLES:
        code = 'classDiagram\n    {} "{}" {} "{}" {} : {}'.format(ex["a"],ex["aMult"],ex["symbol"],ex["bMult"],ex["b"],ex["verb"])
        md.extend(["#### "+ex["name"],ex["summary"],chr(96)*3+"mermaid\n"+code+"\n"+chr(96)*3,ex["caption"],ex["deletion"]])
    for k,d in DATA["tracks"].items():
        md.extend(["## "+d["title"],"### Modelo de domínio atual","\n```mermaid\n"+d["views"]["full"]["mermaid"]+"```","### Rastreabilidade DER–classes",
                   "| Entidade do DER | Classe UML | Responsabilidade proposta |","|---|---|---|"])
        for name,c in d["classes"].items(): md.append(f'| `{c["entity"]}` | `{name}` | {c["responsibility"]} |')
        md.extend(["\n### Regras de domínio",*["- "+r for r in d["rules"]],"\n### Novo requisito e solução de referência",d["scenario"],d["solution"]["description"],
                   "\n```mermaid\n"+d["views"]["evolution"]["mermaid"]+"```",
                   "As classes e associações fora desse recorte permanecem no modelo completo. Os exemplos de teste são hipóteses de comportamento, não execução de um sistema real.",
                   "| Caso de teste fictício | Resultado esperado |","|---|---|",
                   *["| "+" | ".join(r)+" |" for r in d["solution"]["tests"]]])
    md.extend(["## Avaliação e comprovante","São quatro questões por missão, 16 por trilha, 0,625 ponto e 6,25 XP por questão resolvida (10 pontos / 100 XP). As quatro alternativas são aleatorizadas por tentativa de equipe e sua ordem permanece salva; o identificador de alternativa (O1 a O4) é estável. As pistas e novas tentativas não diminuem a pontuação. A referência do requisito novo é liberada após as quatro questões da missão de evolução serem resolvidas.",
               "O PDF textual usa `PPI-A10-PDF-1`, `PPI1-A10` e `PPI-A10-LAB-1.0`. As matrículas são confirmadas no navegador, com o formato 8 algarismos, .ITA e 4 algarismos. Não é consulta ao SUAP. No comprovante cada questão é registrada com QID, resposta por ID, pontuação, tentativas e pistas, permitindo correção em lote com o gabarito e `extrair-notas-pdf.py`. A nota automática tem escala 0–10; a decisão de lançamento institucional e o peso são do docente. Não existe backend, telemetria, API paga ou envio automático. Nenhuma identificação real é incluída no prompt IA.",
               "## Referências",
               "- IFMA. Plano de Ensino de Prática Profissional Integrada I, 2026.2. Unidade U4; seções 4–6, 8 e 12.",
               "- [Modelagens consolidadas da Aula 09](../aula09/MODELAGENS-CONSOLIDADAS.md). Base dos dois modelos e dos dados fictícios.",
               "- OBJECT MANAGEMENT GROUP (OMG). *OMG Unified Modeling Language (OMG UML), Version 2.5.1*. 2017. Disponível em: https://www.omg.org/spec/UML/2.5.1. Acesso em 1 dez. 2026.",
               "- LARMAN, Craig. *Utilizando UML e padrões*. 3. ed. Porto Alegre: Bookman, 2007.",
               "- MERMAID. *Class diagrams*. Disponível em: https://mermaid.js.org/syntax/classDiagram.html. Acesso em 1 dez. 2026.",
               "- SCHNEIDER, S. et al. A meta-analysis of how signaling affects learning with media. *Educational Research Review*, v. 23, p. 1–24, 2018.",
               "- W3C. *WCAG 2.2*, especialmente 1.4.1 Uso de cor, 1.4.10 Reflow e 2.1.1 Teclado. https://www.w3.org/TR/WCAG22/.",
               "- DILLON, Andrew (Hopding). *pdf-lib*, 1.17.1. Licença MIT, cópia local já usada na Aula 09.",
               "## Reproduzir os artefatos",
               "Execute `python docs/aula10/gerar-conteudo.py` na raiz do repositório (Python 3 e Graphviz). O navegador carrega arquivos locais estáticos; nenhum build é necessário para os alunos."
               ])
    document="\n\n".join(md)+"\n"
    document=re.sub(r"(?m)(^\|[^\n]*\|)\n\n(?=\|)", r"\1\n", document)
    (HERE/"MODELOS-DE-DOMINIO.md").write_text(document,encoding="utf-8")
    print("PASS: 8 estudos, 32 questões; "+str(sum(len(d["views"]) for d in DATA["tracks"].values()))+" diagramas derivados, gabarito e documentação gerados.")
if __name__=="__main__":write_outputs()
