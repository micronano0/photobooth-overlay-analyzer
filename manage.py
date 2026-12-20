import argparse, json, os, shutil, subprocess, sys, tempfile, time, urllib.request, urllib.error
from pathlib import Path
HERE=Path(__file__).resolve().parent
SERVICE='photobooth-app.service'
def ctl(*args): return subprocess.check_output(['systemctl','--user',*args],text=True).strip()
def run(*args): subprocess.run(['systemctl','--user',*args],check=True)
def atomic(p,b):
    fd,n=tempfile.mkstemp(dir=p.parent); os.close(fd)
    try:
        Path(n).write_bytes(b); os.chmod(n,p.stat().st_mode & 0o777 if p.exists() else 0o644); os.replace(n,p)
    finally: Path(n).unlink(missing_ok=True)
def prepare_patches(site, patches, installing):
    originals = {}
    staged = {}

    for patch in patches if installing else reversed(patches):
        p = site / patch['path']

        if p not in originals:
            originals[p] = p.read_bytes()
            staged[p] = originals[p].decode('utf-8')

        s = staged[p]
        old, new = patch['old'], patch['new']
        n = s.count(new)

        if n == 1:
            target = s if installing else s.replace(new, old, 1)
        elif n == 0 and s.count(old) == 1:
            target = s.replace(old, new, 1) if installing else s
        else:
            raise ValueError('Unbekannter Integrationsstand: ' + str(p))

        staged[p] = target

    return {
        p: content.encode('utf-8')
        for p, content in staged.items()
        if content.encode('utf-8') != originals[p]
    }


def main():
    a=argparse.ArgumentParser(); a.add_argument('action',choices=['install','uninstall']); a.add_argument('--check',action='store_true'); a.add_argument('--python'); a.add_argument('--data'); args=a.parse_args()
    if os.geteuid()==0: raise ValueError('Als Photobooth-Benutzer ausführen, nicht mit sudo.')
    import re
    exe=ctl('show',SERVICE,'-p','ExecStart','--value'); m=re.search(r'path=([^ ;]+)',exe)
    py=args.python or (m.group(1) if m else None)
    if not py: raise ValueError('Python nicht erkannt: --python angeben.')
    if not args.python:
        launcher = Path(py).resolve()
        if not launcher.name.startswith('python'):
            with launcher.open('rb') as f:
                first = f.readline(4096).decode('utf-8', errors='replace').strip()
            if first.startswith('#!'):
                interpreter = first[2:].strip()
                if Path(interpreter).is_file() and Path(interpreter).name.startswith('python'):
                    py = interpreter
        if not Path(py).name.startswith('python'):
            raise ValueError('Python nicht erkannt: --python angeben.')
    data=Path(args.data or ctl('show',SERVICE,'-p','WorkingDirectory','--value')).expanduser().resolve()
    if not (data/'config/config.json').is_file(): raise ValueError('Photobooth-Datenverzeichnis nicht erkannt.')
    probe='import importlib.util,importlib.metadata,json; print(json.dumps([importlib.metadata.version("photobooth-app"),importlib.util.find_spec("photobooth").origin]))'
    version,origin=json.loads(subprocess.check_output([py,'-c',probe],text=True))
    if version!='9.0.0': raise ValueError('Nur Photobooth 9.0.0 unterstützt: '+version)
    site=Path(origin).parent.parent; assets=site/'web/frontend/assets'; plugin=data/'plugins/overlayanalyzer'; page=assets/'AdminOverlayAnalyzerPage.js'
    installing=args.action=='install'
    changes=prepare_patches(
        site,
        json.loads((HERE/'patches.json').read_text()),
        installing
    )
    if installing:
        for name in ['runtime-core.esm-bundler-DTnvIjeT.js','auth-CyfwoILm.js']:
            if not (assets/name).is_file(): raise ValueError('Frontend inkompatibel: '+name)
        subprocess.run([py,'-c','import cv2,numpy,PIL,fastapi'],check=True)
        if plugin.exists() and not (plugin/'overlayanalyzer.py').is_file(): raise ValueError('Unbekannter Pluginordner')
    if page.exists() and 'AdminOverlayAnalyzerPage' not in page.read_text(): raise ValueError('Unbekannte Frontenddatei')
    print(f'Photobooth {version}: {site}\nDaten: {data}\nAktion: {args.action}; {len(changes)} Integrationsdateien zu ändern')
    if args.check: print('Vorprüfung OK – nichts verändert.'); return
    backup=Path(tempfile.mkdtemp(prefix='integration-',dir=(data/'backup').resolve())) if (data/'backup').is_dir() else None
    if backup is None:
        (data/'backup').mkdir(); backup=Path(tempfile.mkdtemp(prefix='integration-',dir=data/'backup'))
    saved={p:p.read_bytes() for p in changes}; saved[page]=page.read_bytes() if page.exists() else None
    if plugin.exists(): shutil.copytree(plugin,backup/'overlayanalyzer')
    for i,(p,b) in enumerate(saved.items()):
        if b is not None: (backup/f'file-{i}').write_bytes(b)
    (backup/'paths.json').write_text(json.dumps([str(p) for p in saved]))
    active=subprocess.run(['systemctl','--user','is-active','--quiet',SERVICE]).returncode==0
    run('stop',SERVICE)
    try:
        for p,b in changes.items(): atomic(p,b)
        if plugin.exists(): shutil.rmtree(plugin)
        if installing:
            plugin.parent.mkdir(parents=True, exist_ok=True)
            shutil.copytree(HERE/'overlayanalyzer',plugin); atomic(page,(plugin/'frontend/AdminOverlayAnalyzerPage.js').read_bytes())
        else: page.unlink(missing_ok=True)
        run('start',SERVICE)
        port=re.search(r'--port(?:=|\s+)(\d+)',exe); url='http://127.0.0.1:'+ (port.group(1) if port else '8000')+'/api/admin/overlay-analyzer/status'
        for _ in range(45):
            try:
                urllib.request.urlopen(url,timeout=2).close(); code=200
            except urllib.error.HTTPError as e: code=e.code
            except OSError: code=0
            if (installing and code==401) or (not installing and code in (404,405)):
                if subprocess.run(['systemctl','--user','is-active','--quiet',SERVICE]).returncode==0: break
            time.sleep(1)
        else: raise RuntimeError('Dienst/API-Prüfung fehlgeschlagen')
    except BaseException:
        run('stop',SERVICE)
        for p,b in saved.items():
            if b is None: p.unlink(missing_ok=True)
            else: atomic(p,b)
        if plugin.exists(): shutil.rmtree(plugin)
        if (backup/'overlayanalyzer').exists(): shutil.copytree(backup/'overlayanalyzer',plugin)
        if active: run('start',SERVICE)
        raise
    if installing:
        demo = data / 'userdata/overlayanalyzer/Photobooth-Testvorlage-Formen.png'
        try:
            demo.parent.mkdir(parents=True, exist_ok=True)
            with demo.open('xb') as f:
                f.write((HERE / 'demoassets' / demo.name).read_bytes())
            print('Demovorlage installiert:', demo)
        except FileExistsError:
            print('Demovorlage bereits vorhanden – unverändert.')
        except OSError as e:
            print('WARNUNG: Demovorlage konnte nicht installiert werden:', e)
    print('OK. Sicherung:',backup)
if __name__=='__main__':
    try: main()
    except Exception as e: sys.exit('FEHLER: '+str(e))
