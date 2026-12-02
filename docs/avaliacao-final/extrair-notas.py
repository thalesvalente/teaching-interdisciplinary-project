"""Consolida comprovantes da avaliação PPI Final. Não escreve na planilha.
Uso: python extrair-notas.py caminho_dos_pdfs --saida melhores.csv
Também aceita um PDF ou um .zip. Requer pypdf.
A conferência é documental, não autentica PDFs locais nem recibos.
"""
import argparse,csv,io,json,re
from pathlib import Path
from zipfile import ZipFile
from pypdf import PdfReader
BANK=json.loads((Path(__file__).resolve().parents[2]/'lessons/avaliacao-final-ppi/banco.json').read_text())
MAT=r'[0-9]{8}\.ITA[0-9]{4}'
UUID=r'[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}'
def field(text,name,pattern):
    a=re.findall(r'^\s*'+name+r':\s*('+pattern+r')\s*$',text,re.M)
    if len(a)!=1:raise ValueError('Campo inválido: '+name)
    return a[0]
def read_pdf(data,name):
    text='\n'.join(p.extract_text() or '' for p in PdfReader(io.BytesIO(data)).pages)
    formato=field(text,'FORMATO_PDF',r'PPI-FINAL-PDF-[12]')
    field(text,'VERSAO',re.escape(BANK['version']))
    if formato.endswith('-1'):
        mats=(field(text,'MATRICULA',MAT),)
    else:
        total=int(field(text,'TOTAL_INTEGRANTES',r'[1-9][0-9]?'))
        mats=tuple(sorted(re.findall(r'^\s*MATRICULA:\s*('+MAT+r')\s*$',text,re.M)))
        if not 1<=total<=30 or len(mats)!=total or len(set(mats))!=total:raise ValueError('Lista de integrantes inválida ou duplicada.')
    track=field(text,'TRILHA','EDA|MEMORIAS').lower();attempt=field(text,'TENTATIVA',UUID)
    declared=float(field(text,'NOTA_TENTATIVA',r'(?:[0-9]|10)\.[05]'))
    receipt=field(text,'RECIBO',r'SEM_REGISTRO|PF-[0-9A-F]{32}')
    answers=re.findall(r'^\s*([A-Z]+-[0-9]{2})\s*\|\s*(O[123])\s*\|\s*(0\.[05])\s*$',text,re.M)
    qs=BANK['tracks'][track]['questions']
    if len(answers)!=20 or len({a[0] for a in answers})!=20 or set(a[0] for a in answers)!=set(q['id'] for q in qs):raise ValueError('Conjunto de respostas incompatível.')
    d={qid:(a,float(p)) for qid,a,p in answers};score=0
    for q in qs:
        a,p=d[q['id']];expected=.5 if a==q['correct'] else 0
        if p!=expected:raise ValueError('Pontos inconsistentes em '+q['id'])
        score+=expected
    if score!=declared or not 0<=score<=10:raise ValueError('Nota declarada diverge do gabarito.')
    return dict(matriculas=mats,trilha=track,tentativa=attempt,nota=score,recibo=receipt,arquivo=name,respostas=tuple(d[q['id']][0] for q in qs))
def inputs(path):
    if path.is_dir():
        for p in sorted(path.rglob('*.pdf')):yield str(p),p.read_bytes()
    elif path.suffix.lower()=='.zip':
        with ZipFile(path) as z:
            for n in z.namelist():
                if n.lower().endswith('.pdf'):yield n,z.read(n)
    else:yield path.name,path.read_bytes()
def consolidate(records):
    grouped={}
    for r in records:
        for m in r['matriculas']:
            by=grouped.setdefault(m,{'eda':None,'memorias':None,'best':None,'attempts':0})
            by['attempts']+=1;t=r['trilha']
            by[t]=r['nota'] if by[t] is None else max(by[t],r['nota'])
            if by['best'] is None or r['nota']>by['best']['nota']:by['best']=r
    return grouped
def main():
    p=argparse.ArgumentParser();p.add_argument('origem',type=Path);p.add_argument('--saida',type=Path,default=Path('melhores.csv'));args=p.parse_args()
    errors=[];records={};conflicts=set()
    for name,data in inputs(args.origem):
        try:
            r=read_pdf(data,name);key=r['tentativa']
            if key in records and any(records[key][f]!=r[f] for f in ('matriculas','trilha','nota','respostas','recibo')):
                # Registered copy and local copy may legitimately share the same attempt.
                old=records[key];same=all(old[f]==r[f] for f in ('matriculas','trilha','nota','respostas'))
                if same and 'SEM_REGISTRO' in (old['recibo'],r['recibo']):
                    if r['recibo']!='SEM_REGISTRO':records[key]=r
                else:conflicts.add(key);errors.append((name,'ID de tentativa com registros conflitantes'))
            else:records.setdefault(key,r)
        except Exception as exc:errors.append((name,str(exc)))
    valid=[r for k,r in records.items() if k not in conflicts]
    groups=consolidate(valid);args.saida.parent.mkdir(parents=True,exist_ok=True)
    with args.saida.open('w',newline='',encoding='utf-8-sig') as out:
        w=csv.writer(out,delimiter=';');w.writerow(['MATRICULA','MELHOR_EDA','MELHOR_MEMORIAS','NOTA_FINAL','TRILHA_MELHOR','TENTATIVAS','RECIBO','ARQUIVO','SITUACAO'])
        for m,b in sorted(groups.items()):
            f=lambda x:'' if x is None else f'{x:.1f}'.replace('.',',')
            best=b['best'];w.writerow([m,f(b['eda']),f(b['memorias']),f(best['nota']),best['trilha'],b['attempts'],best['recibo'],best['arquivo'],'CONFERIR NA PLANILHA' if best['recibo']!='SEM_REGISTRO' else 'LOCAL — CONFERÊNCIA DOCENTE'])
    err=args.saida.with_name(args.saida.stem+'-pendencias.csv')
    with err.open('w',encoding='utf-8-sig',newline='') as out:
        w=csv.writer(out,delimiter=';');w.writerow(['ARQUIVO','PENDENCIA']);w.writerows(errors)
    print(f'{len(valid)} tentativa(s) válida(s), {len(groups)} matrícula(s), {len(errors)} pendência(s). Não é prova de autenticidade.')
if __name__=='__main__':main()
