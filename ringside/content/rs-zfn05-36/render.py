import sys, os, math, random, subprocess, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1080,1920,30
FONT='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
BG=(13,17,23); GOLD=(245,183,0); RED=(192,57,43); WHITE=(245,245,245); GREY=(150,158,170)
def F(s): return ImageFont.truetype(FONT,s)
spec=json.load(open(sys.argv[1])); out=sys.argv[2]; tmp=sys.argv[3]
os.makedirs(tmp,exist_ok=True)
random.seed(7)
grains=[Image.effect_noise((W//2,H//2),60).resize((W,H)).convert('L') for _ in range(4)]
def text_block(d, lines, y, size, colors, stroke=3, spacing=1.25, cx=W//2):
    f=F(size); 
    for i,(ln,col) in enumerate(zip(lines,colors)):
        bb=d.textbbox((0,0),ln,font=f,stroke_width=stroke)
        w=bb[2]-bb[0]
        d.text((cx-w//2, y+int(i*size*spacing)), ln, font=f, fill=col, stroke_width=stroke, stroke_fill=col if stroke<4 else (0,0,0))
    return y+int(len(lines)*size*spacing)
def ease(x): x=max(0,min(1,x)); return 1-(1-x)**3
def frame(scene, t, dur, idx):
    img=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(img)
    # background glow
    acc=RED if scene.get('red') else GOLD
    glow=Image.new('RGB',(W,H),(0,0,0)); g=ImageDraw.Draw(glow)
    r=700+60*math.sin(t*2)
    g.ellipse((W//2-r,H//2-r-150,W//2+r,H//2+r-150),fill=tuple(int(c*0.22) for c in acc))
    glow=glow.filter(ImageFilter.GaussianBlur(160)); img=Image.blend(img, Image.composite(glow,img,Image.new('L',(W,H),255)),1.0)
    img=Image.fromarray if False else img
    d=ImageDraw.Draw(img)
    # bars
    d.rectangle((0,0,W,10),fill=acc); d.rectangle((0,H-10,W,H),fill=acc)
    # header
    f=F(38); d.text((60,70),'@ringside.note',font=f,fill=GREY)
    k=scene.get('kicker','')
    if k:
        fk=F(44); bb=d.textbbox((0,0),k,font=fk); w=bb[2]-bb[0]
        a=ease(t/0.35); x=W//2-w//2; y=430
        d.rounded_rectangle((x-28,y-14,x+w+28,y+bb[3]+22),radius=14,fill=acc)
        d.text((x,y),k,font=fk,fill=BG)
    # main text with pop-in
    a=ease(t/0.4)
    layer=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(layer)
    y=scene.get('y',640)
    if scene.get('quote'):
        ld.text((70,y-170),'“',font=F(260),fill=acc+(255,))
    for blk in scene['blocks']:
        lines=blk['t'].split('\n'); size=blk.get('size',96)
        col=GOLD if blk.get('c')=='gold' else RED if blk.get('c')=='red' else GREY if blk.get('c')=='grey' else WHITE
        y=text_block(ld,lines,y,size,[col+(255,)]*len(lines),stroke=blk.get('stroke',2))+blk.get('gap',40)
    s=0.86+0.14*a + 0.015*t
    lw,lh=int(W*s),int(H*s); layer=layer.resize((lw,lh),Image.LANCZOS)
    alpha=layer.split()[3].point(lambda v:int(v*min(1,t/0.25)))
    layer.putalpha(alpha)
    img.paste(layer,((W-lw)//2,(H-lh)//2+int(30*(1-a))),layer)
    d=ImageDraw.Draw(img)
    # footer
    foot=scene.get('foot','비공식 팬 계정 · 출처: MK스포츠(2026.12.19)')
    ff=F(32); bb=d.textbbox((0,0),foot,font=ff); d.text((W//2-(bb[2]-bb[0])//2,H-150),foot,font=ff,fill=GREY)
    # progress bar
    d.rectangle((0,H-10,int(W*(scene['_start']+t)/spec['_total']),H),fill=WHITE)
    # flash at cut
    if t<0.12 and idx>0:
        img=Image.blend(img,Image.new('RGB',(W,H),(255,255,255)),0.55*(1-t/0.12))
    img=Image.blend(img.convert('RGB'),Image.merge('RGB',[grains[int(t*FPS)%4]]*3),0.05)
    return img
total=sum(s['seconds'] for s in spec['scenes']); spec['_total']=total
acc_t=0
for s in spec['scenes']: s['_start']=acc_t; acc_t+=s['seconds']
silent=os.path.join(tmp,'silent.mp4')
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-preset','medium','-crf','20','-r',str(FPS),silent],stdin=subprocess.PIPE)
for i,s in enumerate(spec['scenes']):
    n=int(round(s['seconds']*FPS))
    for k in range(n):
        frame(s,k/FPS,s['seconds'],i).save(p.stdin,'JPEG',quality=90)
p.stdin.close(); p.wait()
# sound bed (synthesized, as in tools/render_reel.js)
beat=60/96
kick=f"0.9*sin(2*PI*(45+90*exp(-mod(t,{beat})*28))*mod(t,{beat}))*exp(-mod(t,{beat})*7)"
hat=f"0.12*(random(0)*2-1)*exp(-mod(t+{beat/2},{beat})*60)"
drone="0.10*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*0.25*t))+0.05*sin(2*PI*82.4*t)"
bed=os.path.join(tmp,'bed.wav'); hit=os.path.join(tmp,'hit.wav'); mix=os.path.join(tmp,'mix.wav')
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i',f"aevalsrc='{kick}+{hat}+{drone}':s=44100:d={total:.3f}",'-af',f'lowpass=f=5000,afade=t=in:d=0.6,afade=t=out:st={total-1.2:.3f}:d=1.2','-ac','2',bed],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i',"aevalsrc='0.5*(random(0)*2-1)*exp(-abs(t-0.12)*30)*lt(t,0.3)+1.0*sin(2*PI*(38+140*exp(-t*18))*t)*exp(-t*5)':s=44100:d=0.9",'-af','lowpass=f=6000','-ac','2',hit],check=True)
inputs=['-i',bed]; parts=[]
for i,s in enumerate(spec['scenes']):
    ms=int(s['_start']*1000); inputs+=['-i',hit]; parts.append(f"[{i+1}]adelay={ms}|{ms},volume={0.5 if i==0 else 0.32}[h{i}]")
filt=';'.join(parts)+f";[0]volume=0.35[b];[b]{''.join(f'[h{i}]' for i in range(len(spec['scenes'])))}amix=inputs={len(spec['scenes'])+1}:normalize=0,alimiter=limit=0.9[o]"
subprocess.run(['ffmpeg','-y','-loglevel','error',*inputs,'-filter_complex',filt,'-map','[o]','-t',f'{total:.3f}',mix],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',silent,'-i',mix,'-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],check=True)
print('done',total)
