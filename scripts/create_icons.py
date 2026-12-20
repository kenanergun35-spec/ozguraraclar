"""Build small, original branding assets with the already bundled DejaVu font."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]/'site'
font=root/'vendor/DejaVuSans.ttf'
def logo(n,maskable=False):
    im=Image.new('RGB' if maskable else 'RGBA',(n,n),'#146b65' if maskable else (0,0,0,0))
    d=ImageDraw.Draw(im)
    if not maskable:d.rounded_rectangle((0,0,n-1,n-1),radius=n//4,fill='#146b65')
    for x,y in [(18,18),(34,18),(18,34),(34,34)]:
        d.rectangle((round(x*n/64),round(y*n/64),round((x+12)*n/64)-1,round((y+12)*n/64)-1),fill='white')
    d.ellipse((round(36*n/64),round(36*n/64),round(44*n/64),round(44*n/64)),fill='#146b65')
    return im
logo(180).convert('RGB').save(root/'apple-touch-icon.png')
logo(64).save(root/'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])
logo(512,True).save(root/'icon-maskable.png')
im=Image.new('RGB',(1200,630),'#123f40');d=ImageDraw.Draw(im)
d.rounded_rectangle((0,0,1200,630),radius=0,fill='#123f40')
d.ellipse((930,-280,1500,290),fill='#1c6059')
im.paste(logo(104),(72,69),logo(104))
d.text((194,88),'ÖzgürAraçlar',font=ImageFont.truetype(str(font),52),fill='#ffffff')
d.text((72,232),'40 ücretsiz dijital araç',font=ImageFont.truetype(str(font),57),fill='#ffffff')
d.text((74,323),'40 free, private digital tools',font=ImageFont.truetype(str(font),32),fill='#d7eee9')
d.text((74,468),'PDF  •  Görsel / Image  •  Metin / Text',font=ImageFont.truetype(str(font),28),fill='#d7eee9')
im.save(root/'og-image.png',optimize=True)
