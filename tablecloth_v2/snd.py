import numpy as np,json,subprocess,sys
SR=44100
st=json.load(open('times.json'))  # scene starts (new clock), last = end
N=int(st[-1]*SR);R=np.random.default_rng(4)
voice=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voice.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
fx=np.zeros(N);mus=np.zeros(N)
def add(b,t,s,g=1):
    i=int(t*SR)
    if i<0 or i>=N:return
    s=s[:N-i];b[i:i+len(s)]+=s*g
def scratch(d):
    n=int(d*SR);w=R.standard_normal(n);F=np.fft.rfft(w);f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-((f-3200)/1700)**2);w=np.fft.irfft(F,n);w/=abs(w).max()
    t=np.arange(n)/SR;return w*(.35+.65*abs(np.sin(2*np.pi*R.uniform(3,5)*t)))*np.sin(np.pi*t/d)**.5
def tick(f=2100):
    t=np.arange(int(.03*SR))/SR;return np.sin(2*np.pi*f*t)*np.exp(-t*220)
def box(m,g=1):
    f=440*2**((m-69)/12);t=np.arange(int(2.2*SR))/SR;return g*(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*5)+.15*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*12))*np.exp(-t*2.6)
def pad(ms,d):
    t=np.arange(int(d*SR))/SR;e=np.minimum(1,t/.6)*np.minimum(1,(d-t)/.6);return sum(np.sin(2*np.pi*440*2**((m-69)/12)*t+k)+.4*np.sin(2*np.pi*440*2**((m-69)/12)*1.004*t) for k,m in enumerate(ms))*e/len(ms)
for i,a in enumerate(st[:-1]):
    b=st[i+1]
    if i==12: continue
    add(fx,a,scratch(min(.7,b-a)),.055)
    if b-a>1.4: add(fx,a+.8,scratch(.45),.04)
for k in range(24): add(fx,st[9]+.05+k*(st[10]-st[9])*.6/24,scratch(.07),.045)
def ticks(a,b,r0,r1):
    t=a
    while t<b: add(fx,t,tick(),.05);t+=1/(r0+(r1-r0)*(t-a)/(b-a))
ticks(st[1],st[5],2,2);ticks(st[5],st[8],2,3);ticks(st[8],st[12],3,9);ticks(st[12],st[12]+(st[13]-st[12])*.5,9,20)
# gold music box: warm; cyan: pad; silence before final reveal
mel=[72,76,79,76,74,77,81,77,72,76,79,84]
t=0.;k=0
while t<st[5]-.2: add(mus,t,box(mel[k%12]),.045);t+=.46;k+=1
a=st[5]
ch=[(57,64,72),(53,60,69),(55,62,71),(52,59,67)];k=0
while a<st[12]: add(mus,a,pad(ch[k%4],min(3.4,st[13]-a)),.05);a+=2.8;k+=1
t=st[5];step=.46
while t<st[12]: add(mus,t,box(60+[0,7,12,3][int(t*7)%4]),.022);t+=step;step=max(.15,step*.965)
for j,m in enumerate([72,76,79,84,79,76,81,79,76,72]): 
    x=st[15]+.15+j*.46
    if x<st[-1]-.3:add(mus,x,box(m),.06)
for m in(48,55,64): add(mus,st[15],pad((m,),max(1,st[-1]-st[15])),.025)
v=np.zeros(N);n=min(N,len(voice));v[:n]=voice[:n]
rms=np.sqrt(np.mean(v[abs(v)>.02]**2));v*=.16/rms
mix=v+fx+mus*1.0
mix=np.tanh(mix*1.1);mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))
(mix*32767*.92).astype('<i2').tofile('mix.raw')
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','mix.raw','-af','loudnorm=I=-14:TP=-1.5','-ar','48000','mix.wav'],check=True)
