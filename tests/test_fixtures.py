from pathlib import Path
from PIL import Image, ImageDraw
import fitz
p=Path(__file__).parent/'fixtures'
p.mkdir(exist_ok=True)
doc=fitz.open()
for i,(w,h) in enumerate([(595,842),(842,595),(400,500)],1):
 page=doc.new_page(width=w,height=h);page.insert_text((40,55),f"PAGE {i} - original text",fontsize=19);page.draw_rect(fitz.Rect(40,80,200,170),fill=(.3,.6,.7))
 if i==2: page.set_rotation(90)
doc.set_metadata({'title':'Test PDF','author':'Open test fixture'});doc.save(p/'sample.pdf');doc.save(p/'encrypted.pdf',encryption=fitz.PDF_ENCRYPT_AES_256,user_pw="test",owner_pw="owner");doc.close()
doc=fitz.open();doc.new_page().insert_text((40,60),'OTHER PAGE');doc.save(p/'other.pdf');doc.close()
im=Image.new('RGBA',(320,240),(0,0,0,0));d=ImageDraw.Draw(im);d.rectangle((10,10,170,210),fill=(240,30,25,255));d.ellipse((140,40,300,220),fill=(30,90,220,180));im.save(p/'alpha.png');im.save(p/'alpha.webp')
rgb=Image.new('RGB',(320,240),'white');rgb.paste(im,(0,0),im);rgb.save(p/'photo.jpg',quality=90);exif=rgb.getexif();exif[274]=6;rgb.save(p/'rotated.jpg',exif=exif)
(p/'empty.pdf').write_bytes(b'')
(p/'fake.pdf').write_bytes(b'not a real %PDF-1.7')
(p/'broken.pdf').write_bytes(b'%PDF-1.7\nnot a valid body')
(p/'fake.png').write_bytes(b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
# Stress/edge fixtures are generated from synthetic data (no user documents).
doc=fitz.open()
for i in range(120):
 page=doc.new_page(width=595,height=842)
 page.insert_text((60,80),f'STRESS PAGE {i+1:03d}',fontsize=18)
doc.save(p/'stress120.pdf',garbage=4,deflate=True);doc.close()
doc=fitz.open()
for rotation in (0,90,180,270):
 page=doc.new_page(width=600,height=800);page.insert_text((120,150),f'ROTATION {rotation}')
 page.set_cropbox(fitz.Rect(50,75,550,725));page.set_rotation(rotation)
doc.save(p/'crop-rotated.pdf');doc.close()
doc=fitz.open();page=doc.new_page();page.insert_text((60,80),'FORM AND LINK SAMPLE')
widget=fitz.Widget();widget.field_name='test';widget.field_type=fitz.PDF_WIDGET_TYPE_TEXT;widget.rect=fitz.Rect(60,100,250,125);widget.field_value='test value';page.add_widget(widget)
page.insert_link({'kind':fitz.LINK_URI,'from':fitz.Rect(60,130,250,155),'uri':'https://example.invalid/'})
page.add_text_annot((100,180),'Test note')
doc.xref_set_key(doc.pdf_catalog(),'OpenAction','<< /S /JavaScript /JS (app.alert\\(\\(\\"QA only\\"\\)\\)) >>')
doc.save(p/'advanced.pdf');doc.close()
im=Image.new('RGB',(4000,3000),'#4e897e');ImageDraw.Draw(im).rectangle((100,100,2100,1100),fill='#e6b44a');im.save(p/'large12mp.jpg',quality=90);im.close()
import struct,zlib
raw=bytearray((p/'alpha.png').read_bytes())
raw[16:24]=struct.pack('>II',50000,50000)
raw[29:33]=struct.pack('>I',zlib.crc32(raw[12:29])&0xffffffff)
(p/'oversize-header.png').write_bytes(raw)
