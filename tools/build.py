import sys, json, hashlib, zipfile, pathlib, subprocess
root=pathlib.Path(__file__).resolve().parents[1]
out=pathlib.Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=True)
manifest=json.loads((root/'module.json').read_text())
module=manifest['id'];version=manifest['version']
paths=sorted(p for p in root.rglob('*') if p.is_file() and not any(x in {'.git','node_modules','__pycache__','archive'} for x in p.relative_to(root).parts) and p.relative_to(root).parts[:2] != ('docs','validation'))
rel={p.relative_to(root).as_posix():p for p in paths}
for path in manifest['esmodules']+manifest['styles']+[l['path'] for l in manifest['languages']]:
 assert path.removeprefix('./') in rel,path
for path,p in rel.items():
 if p.suffix in {'.mjs','.js'}: subprocess.run(['node','--check',str(p)],check=True,capture_output=True)
 if p.suffix=='.json':json.loads(p.read_text())
archive=out/f'{module}-v{version}.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for name,p in rel.items():
  info=zipfile.ZipInfo(f'{module}/{name}',date_time=(2026,12,19,0,0,0))
  info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16
  z.writestr(info,p.read_bytes())
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 assert z.namelist()==[f'{module}/{p}' for p in rel]
 hashes={name:hashlib.sha256(p.read_bytes()).hexdigest() for name,p in rel.items()}
 print(f'{archive}: {len(rel)} files, sha256={hashlib.sha256(archive.read_bytes()).hexdigest()}')
 report={'version':version,'source':'local, owner-provided fork and upstream 1.1.0','git_commit':None,'channel':'manual','archive':archive.name,'archive_sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'source_hashes':hashes,'static_js_checks':sum(p.suffix in {'.js','.mjs'} for p in rel.values())}
 (out/f'{module}-v{version}-build-report.json').write_text(json.dumps(report,indent=2)+'\n')
