#!/usr/bin/env python3
"""Extract a GitHub get_file_contents result (persisted Paperclip test-call JSON) to a file. usage: ghx.py RESULT.txt OUT [--b64]"""
import json,sys,base64,hashlib
src,out=sys.argv[1],sys.argv[2]
d=json.load(open(src))
blocks=d['result']['data']['content']
txt=None
for b in blocks:
    if b.get('type')=='resource': txt=b['resource']['text']
head=blocks[0]['text']
sha=head.split('SHA: ')[1].split(')')[0] if 'SHA: ' in head else None
raw=txt.encode('utf-8')
calc=hashlib.sha1(b'blob %d\0'%len(raw)+raw).hexdigest()
print('sha ok' if calc==sha else f'SHA MISMATCH {calc} vs {sha}', len(raw))
if '--b64' in sys.argv:
    open(out,'wb').write(base64.b64decode(''.join(txt.split())))
else:
    open(out,'w').write(txt)
