"""Empacota a aula estática e a dependência PDF já licenciada. Nenhuma rede."""
from pathlib import Path
import zipfile, re
root=Path(__file__).resolve().parents[2]
lesson=root/'lessons/aula-11-git-versionamento'
vendor=root/'lessons/aula-10-diagrama-de-classes'
files=['index.html','engine.js','content.js','progress.js','app.js','pdf-report.js','estilo.css','pedagogia.html','cartoes.html']
out=lesson/'aula11-offline.zip'
portal='https://thalesvalente.github.io/teaching-interdisciplinary-project/'
def write(z,name,data):
    info=zipfile.ZipInfo('aula-11-git/'+name,date_time=(2026,12,3,0,0,0))
    info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16
    z.writestr(info,data,compresslevel=9)
with zipfile.ZipFile(out,'w') as z:
    for name in files:
        data=(lesson/name).read_bytes()
        if name.endswith('.html'):
            txt=data.decode().replace('href="../../"',f'href="{portal}"')
            if name=='index.html':
                txt=txt.replace('../aula-10-diagrama-de-classes/pdf-lib.min.js','vendor/pdf-lib.min.js')
                txt=re.sub(r'<a class="secondary offline-download"[^>]*>.*?</a>','<span class="small muted">Pacote offline: você já está utilizando a cópia local.</span>',txt)
                txt=txt.replace('Para estudar sem conexão, baixe o pacote e descompacte antes de abrir <code>index.html</code>.','Esta cópia foi preparada para estudo sem conexão; as referências externas exigirão internet somente se abertas.')
            data=txt.encode()
        write(z,name,data)
    write(z,'vendor/pdf-lib.min.js',(vendor/'pdf-lib.min.js').read_bytes())
    write(z,'vendor/LICENSE-pdf-lib.md',(vendor/'LICENSE-pdf-lib.md').read_bytes())
    write(z,'LEIA-ME.txt',('''IFMA | PPI I | Aula 11 - Git e versionamento de código

1. Extraia todos os arquivos em uma única pasta.
2. Abra aula-11-git/index.html em um navegador moderno.
3. Para rever a metodologia, abra pedagogia.html; para papel, cartoes.html.
4. O terminal é fictício: nenhuma conexão Git nem comandos reais são executados.
5. O PDF é gerado no navegador. Alguns navegadores restringem armazenamento local de arquivo; se ocorrer, a sessão funciona, mas evite recarregar.
6. Links do portal e dos artigos são opcionais e requerem internet. A simulação não depende deles.
''').encode())
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    names=set(z.namelist())
    assert all('aula-11-git/'+n in names for n in files)
    assert 'aula-11-git/vendor/pdf-lib.min.js' in names
    assert 'vendor/pdf-lib.min.js' in z.read('aula-11-git/index.html').decode()
print(out, out.stat().st_size)
