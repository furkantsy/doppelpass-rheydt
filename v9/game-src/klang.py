import numpy as np, scipy.signal as s, wave,os
R=24000
rng=np.random.default_rng(42)
def make(d):
 global t
 t=np.arange(int(R*d))/R
def tone(f):return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/R)
def band(a,b):
 z=s.sosfilt(s.butter(3,[a,b],fs=R,btype='bandpass',output='sos'),rng.normal(size=len(t)))
 return z/z.std()
def decay(k,offset=0):
 u=np.maximum(0,t-offset)
 return np.exp(-k*u)*(1-np.exp(-u*2000))
def write(name,z,loop=False):
 if loop:
  n=2400
  z[:n]=z[:n]*np.linspace(0,1,n)+z[-n:]*np.linspace(1,0,n)
  z=z[:-n]
 else:z[-480:]*=np.linspace(1,0,480)
 z=np.tanh(z/z.std()*(.225 if loop else .10))
 with wave.open('native/'+name+'.wav','w') as f:
  f.setparams((1,2,R,0,'NONE',''))
  f.writeframes((z*31000).astype('<i2').tobytes())
make(6.1)
write('wind',(band(82,450)*.8+band(390,1900)*.33+band(41,104)*.3)*(.72+.18*tone(.5)+.1*tone(1)),1)
z=band(540,9800)*.44+band(235,1300)*.34
for k in range(1250):
 i=rng.integers(len(t)-680)
 u=t[:680]
 z[i:i+680]+=rng.uniform(.22,2)*np.exp(-u*rng.uniform(100,320))*(rng.normal(size=len(u))+np.sin(u*6.28*rng.uniform(500,3500)*(1+u*11)))
write('rain',z,1)
make(2.1)
f=47+.32*tone(3)+.19*tone(14)
z=sum(tone(f*n)*v for n,v in zip([.5,1,1.5,2,3,4,5,6,7,9,10,14],[.24,.93,.35,1,.45,.58,.34,.19,.12,.17,.08,.04]))
write('motor',z+(.42*band(50,150)+.12*band(300,1700))*(1+.5*tone(f)),1)
write('roll',band(60,300)*.8+band(650,1700)*.53+band(2700,9000)*.18,1)
write('brake',band(1200,4500)*.41+band(525,1020)*.72+tone(948+tone(3)*83+tone(51)*20)+tone(1520+tone(4)*100)*.53,1)
make(1.38)
z=3*tone(42+132*np.exp(-35*t))*decay(10)+band(62,280)*2*decay(11)+band(300,6200)*1.6*decay(17)
for k in range(8):
 u=rng.uniform(0,.29)
 z+=(band(332,1900)+tone(rng.uniform(140,650)))*decay(17,u)*.49
for k in range(80):
 u=rng.uniform(.09,1.19)
 z+=tone(rng.uniform(2300,9300))*decay(rng.uniform(40,150),u)*(.55-u*.39)
write('crash',z)
make(.47)
write('door',band(75,215)*decay(26,.07)+tone(82)*decay(14,.074)+band(500,4700)*(.52*decay(65)+.39*decay(62,.103)))
write('step',(band(95,295)*decay(30)+band(900,4800)*(.17*decay(20,.018)+.12*decay(43,.098))))
make(2.1)
write('siren',sum(tone(np.where(t%1<.5,392,523)*j)/j**.89 for j in range(1,8)),1)
make(5.1)
z=np.zeros_like(t)
for k in range(8):
 f=rng.uniform(98,228)+tone(rng.uniform(2,5))*15+tone(6)*7
 buzz=s.sawtooth(6.28*np.cumsum(f)/R)
 vowels=0
 for a,b in [(330,800),(850,1530),(1960,2800)]:
  vowels+=s.sosfilt(s.butter(3,[a,b],fs=R,btype='bandpass',output='sos'),buzz)
 z+=(vowels+band(2500,5300)*.032)*np.maximum(0,tone(rng.uniform(2,5))+.55)*np.maximum(0,tone(rng.uniform(.29,.93))+.2)
write('voices',z+band(230,1020)*.18,1)
make(4.1)
z=band(200,1000)*.36
for a in [.19,.4,.78,1.18,2.77,2.93,3.21]:
 u=np.maximum(0,t-a)
 z+=tone(3100-9300*u+222*tone(19))*decay(18,a)*5
write('birds',z,1)

