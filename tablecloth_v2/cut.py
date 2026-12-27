import re,subprocess,json
o=subprocess.run("ffmpeg -i raw.mp3 -af silencedetect=n=-38dB:d=0.18 -f null - 2>&1",shell=True,capture_output=True,text=True).stdout
S=[(float(a)-float(d),float(a)) for a,d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',o)]
END=S.pop()[0]+.12
def keep(e):
    for k,v in{14.37:.6,32.46:.8,37.55:1.0,41.06:1.1}.items():
        if abs(e-k)<.05:return v
    return .4
segs=[];p=0;cuts=[]
for s,e in S:
    k=min(keep(e),e-s); segs.append((p,s+k*.5)); p=e-k*.5
segs.append((p,END))
def m(t):
    a=0
    for x,y in segs:
        if t<=y:return a+max(0,t-x)
        a+=y-x
    return a
f=''.join(f"[0]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={b-a-.01}:d=0.01[a{i}];" for i,(a,b) in enumerate(segs))
f+=''.join(f"[a{i}]" for i in range(len(segs)))+f"concat=n={len(segs)}:v=0:a=1[o]"
subprocess.run(['ffmpeg','-y','-v','error','-i','raw.mp3','-filter_complex',f,'-map','[o]','-b:a','192k','voice.mp3'],check=True)
on=[0,5.393,8.439,9.981,12.456,14.372,16.308,19.986,22.284,23.811,27.009,29.340,32.465,34.023,37.551,41.064]
t=[0]+[round(m(x)-.08,3) for x in on[1:]]+[0]; t[-1]=round(t[-2]+5.0,3)
json.dump(t,open('times.json','w'));print(t)
