from pathlib import Path
import json
root=Path(__file__).resolve().parents[2]/'lessons/avaliacao-final-ppi'
s=(root/'shell.html').read_text()
data=json.dumps(json.loads((root/'banco.json').read_text()),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def build(pdf):
    return s.replace('__CSS__',(root/'estilo.css').read_text()).replace('__BANK__',data).replace('__MODELS__',(root/'model-diagrams.js').read_text()).replace('__PDF_REPORT__',(root/'pdf-report.js').read_text()).replace('__APP__',(root/'app.js').read_text()).replace('__PDF_SRC__',pdf)
(root/'index.html').write_text(build('../aula-10-diagrama-de-classes/pdf-lib.min.js'))
(root/'appscript'/'Index.html').write_text(build('https://thalesvalente.github.io/teaching-interdisciplinary-project/lessons/aula-10-diagrama-de-classes/pdf-lib.min.js'))

# One-file variant for quick manual installation; install EITHER this or the three separate files.
combined=(root/"appscript"/"Banco.gs").read_text()+"\n"+(root/"appscript"/"Code.gs").read_text().replace("HtmlService.createHtmlOutputFromFile('Index')","HtmlService.createHtmlOutput("+json.dumps((root/"appscript"/"Index.html").read_text(),ensure_ascii=False)+")")
(Path(__file__).resolve().parent/"Implantacao-unica.gs").write_text(combined)
