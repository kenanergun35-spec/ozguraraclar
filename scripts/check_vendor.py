"""Verify the packaged runtime vendor tree against the recorded SHA-256 hashes."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
vendor=root/'site'/'vendor'
expected=json.loads((root/'audit'/'vendor-sha256.json').read_text())
actual={p.relative_to(vendor).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in vendor.rglob('*') if p.is_file()}
if expected!=actual:
    print('Integrity mismatch:', sorted(set(expected)^set(actual))+[k for k,v in expected.items() if k in actual and actual[k]!=v])
    raise SystemExit(1)
print(f'Verified {len(actual)} vendor files.')
provenance=json.loads((root/'audit'/'vendor-provenance.json').read_text())
lock=json.loads((root/'audit'/'package-lock.json').read_text())['packages']
for path,entry in provenance['npm'].items():
    package=lock['node_modules/'+entry['package']]
    assert (entry['version'],entry['archiveIntegrity'],entry['archive'])==(package['version'],package['integrity'],package['resolved']),path
    assert entry['sha256']==actual[path],path
assert provenance['font']['sha256']==actual[provenance['font']['file']]
print(f'Pinned package provenance checked for {len(provenance["npm"])} runtime files and local font.')
