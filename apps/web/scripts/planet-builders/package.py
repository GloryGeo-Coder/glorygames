"""Create a self-contained offline edition of First Light."""
from pathlib import Path
from base64 import b64encode
import re,sys,json
root=Path(__file__).resolve().parents[2]/'public/games/planet-builders'
out=Path(sys.argv[1])
def inline(match):
    path=match.group(1)
    text=(root/path).read_text('utf8')
    if path.endswith('.css'):return '<style>'+text+'</style>'
    return '<script>'+re.sub('</script',lambda m:r'<\/script',text,flags=re.I)+'\n</script>'
html=(root/'index.html').read_text('utf8')
assets={name:'data:'+mime+';base64,'+b64encode((root/name).read_bytes()).decode()
        for name,mime in [('helios.jpg','image/jpeg'),('regolith.jpg','image/jpeg'),
                          ('harbour.png','image/png'),('valley.bin','application/octet-stream')]}
html=re.sub(r'<(?:script src|link rel="stylesheet" href)="([^"]+)">(?:</script>)?',inline,html)
html=html.replace('</head>','<script>window.PACK='+json.dumps(assets)+'</script></head>')
html+='\n<!-- '+(root/'../space-dodger/vendor/BABYLON-LICENSE.md').read_text('utf8')+' -->'
(out/'First-Light.html').write_text(html,'utf8')
