"""Optional offline reproducibility check of the five original npm tarballs.
Pass a directory containing files from npm pack for precisely the locked
versions. Match by SHA-512, not by filename, and compare each packaged member."""
import sys,hashlib,base64,json,tarfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
if len(sys.argv)!=2:raise SystemExit('Usage: python scripts/check_upstream.py <npm-tarball-directory>')
archives={}
for p in Path(sys.argv[1]).glob('*.tgz'):
    integrity='sha512-'+base64.b64encode(hashlib.sha512(p.read_bytes()).digest()).decode()
    archives[integrity]=p
provenance=json.loads((root/'audit/vendor-provenance.json').read_text())
groups={}
for rel,entry in provenance['npm'].items():groups.setdefault(entry['archiveIntegrity'],[]).append((rel,entry))
for integrity,records in groups.items():
    if integrity not in archives:raise SystemExit('Missing exact upstream tarball for '+records[0][1]['package'])
    with tarfile.open(archives[integrity],'r:gz') as t:
        for rel,entry in records:
            assert t.extractfile(entry['member']).read() == (root/'site/vendor'/rel).read_bytes(),rel
    print('Verified',records[0][1]['package'],records[0][1]['version'],len(records),'members')
print('All 5 locked npm archives matched.')
