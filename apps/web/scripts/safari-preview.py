"""Package the offline review copy using only local assets."""
from pathlib import Path
import re,sys,base64
game=Path(__file__).resolve().parents[1]/"public/games/safari-tycoon"
def read(name):return (game/name).read_text(encoding="utf8")
def uri(name,mime):
    return "data:"+mime+";base64,"+base64.b64encode((game/name).read_bytes()).decode()
def script(m):
    code=read(m[1])
    if m[1]=="mission.js":
        code=code.replace("const src=photo?'safari.webp':'reserve.webp';","const src=photo?window.photoPlate:window.landPlate;").replace("image.src='safari.webp'","image.src=window.photoPlate")
    return "<script>\n"+code.replace('</script','<\\/script')+"\n</script>"
s=read("index.html")
s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+read(m[1])+'</style>',s)
s=s.replace('src="reserve.webp"','src="'+uri('reserve.webp','image/webp')+'"')
s=re.sub(r'<script src="([^"]+)"></script>',script,s)
boot="window.dryPlate='"+uri("dry.webp","image/webp")+"';window.tourPlate='"+uri("tour.webp","image/webp")+"';window.corridorPlate='"+uri("corridor.webp","image/webp")+"';window.grassPlate='"+uri("grassland.webp","image/webp")+"';window.springPlate='"+uri("spring.webp","image/webp")+"';window.bankPlate='"+uri("bank.webp","image/webp")+"';window.landPlate=document.getElementById('land').src;window.photoPlate='"+uri("safari.webp","image/webp")+"';window.safariAsset='"+uri("wildlife.glb","application/octet-stream")+"';"
s=s.replace('<main id="world">','<main id="world">').replace("</main>","</main><script>"+boot+"</script>",1)
s=s.replace('</body>', '<!-- Babylon.js license\n'+read('../space-dodger/vendor/BABYLON-LICENSE.md').replace('--','- -')+'\n--></body>')
Path(sys.argv[1]).write_text(s,encoding="utf8")
