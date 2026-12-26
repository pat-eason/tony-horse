# python3 shrink.py in.pdf out.pdf
# keeps the PDF's text and drawings; stores its pictures as JPEG instead of raw pixels, then writes a new index
import re,zlib,subprocess,sys
src,dst=sys.argv[1:3]; d=open(src,'rb').read(); objs={}; out=[]
pos=[(int(m[1]),m.start()) for m in re.finditer(rb'(?<![0-9])(\d+) 0 obj\b',d)]
trailer=re.search(rb'trailer\s*<<(.*?)>>\s*startxref',d,re.S); assert trailer,'no trailer'
xr=int(re.search(rb'startxref\s+(\d+)',d)[1]); n=int(re.search(rb'/Size (\d+)',trailer[1])[1]); lines=d[xr:].split(b'\n')
off={}
k=2
for i in range(n):
    e=lines[k+i]; 
    if e[17:18]==b'n': off[i]=int(e[:10])
saved=0
# the paper grain is the same picture on ten pages: keep the first and point the rest at it
pairs=[(int(m[1]),int(m[2])) for m in re.finditer(rb'(\d+) 0 obj\s*<<\s*/Type /XObject\s*/Subtype /Image\s*/Width 836\s*/Height 1255\s*/ColorSpace /DeviceRGB\s*/SMask (\d+) 0 R[^>]*?/Length (\d+)',d) if int(m[3])>800000]
grain=[p[0] for p in pairs] or [0]; masks=[p[1] for p in pairs]; assert len(set(masks))==len(masks)
print('grain copies',len(grain))
swap={g:grain[0] for g in grain[1:]}; gone=set(grain[1:])|set(masks[1:])
def alias(i,b):
    if i in gone: return None
    if b'stream' in b: h,sep,t=b.partition(b'stream')
    else: h,sep,t=b,b'',b''
    h=re.sub(rb'(?<=[ \[])(\d+) 0 R',lambda m:(b'%d 0 R'%swap.get(int(m[1]),int(m[1]))),h); return h+sep+t
body=bytearray(b'%PDF-1.4\n%\xd3\xeb\xe9\xe1\n'); new={}
order=sorted(off.items(),key=lambda x:x[1]); ends=[o for _,o in order[1:]]+[xr]
for (i,o),e in zip(order,ends):
    b=d[o:e]; m=re.match(rb'(\d+ 0 obj\s*<<)(.*?)(>>\s*stream\r?\n)',b,re.S)
    if m and b'/Subtype /Image' in m[2] and b'/DeviceRGB' in m[2] and b'FlateDecode' in m[2] and b'Predictor' not in m[2]:
        L=int(re.search(rb'/Length (\d+)',m[2])[1]); raw=zlib.decompress(b[m.end():m.end()+L]); w=int(re.search(rb'/Width (\d+)',m[2])[1]); h=int(re.search(rb'/Height (\d+)',m[2])[1]); assert len(raw)==w*h*3,(i,len(raw),w,h)
        if w*h>40000:
            j=subprocess.run(['ffmpeg','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-i','-','-pix_fmt','yuvj444p','-q:v','5','-f','mjpeg','-'],input=raw,capture_output=True,check=True).stdout
            if len(j)<L:
                hd=re.sub(rb'/Length \d+',b'/Length %d'%len(j),m[2]).replace(b'/FlateDecode',b'/DCTDecode'); b=m[1]+hd+m[3]+j+b'\nendstream\nendobj\n'; saved+=L-len(j)
    b=alias(i,b)
    if b is None: continue
    new[i]=len(body); body+=b if b.endswith(b'\n') else b+b'\n'
x=len(body); body+=b'xref\n0 %d\n0000000000 65535 f \n'%n
for i in range(1,n): body+=b'%010d 00000 n \n'%new[i] if i in new else b'0000000000 65535 f \n'
body+=b'trailer\n<<'+trailer[1]+b'>>\nstartxref\n%d\n%%%%EOF\n'%x; open(dst,'wb').write(body); print(len(d),'->',len(body))
