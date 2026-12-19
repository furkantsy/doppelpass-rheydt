from piper_tts import PiperVoice
import wave, json, os, numpy as np
from scipy.signal import butter,sosfilt
lines=[
"Na, Furkan! Alles klar bei dir?",
"Hey, hast du kurz Zeit?",
"Grüß dich! Auch schon unterwegs?",
"Dein Wagen steht noch an der Gracht. Gleich neben den Pollern.",
"Am Markt ist ein Kiosk. Wenn du Hunger hast, schau da mal rein.",
"Ich hab hier noch ein Paket. Kannst du das für mich wegbringen?",
"Danke dir. Das Geld gibt’s bei der Übergabe.",
"Bis später, Furkan!",
"Hey! Was soll das?",
"Lass mich in Ruhe!",
"Ich ruf die Polizei!",
"Hallo! Was darf's sein?",
"Einmal das Brötchen. Lass es dir schmecken!",
"Heute ist wirklich wenig los.",
"Ich muss gleich noch zum Bahnhof.",
"Wir sehen uns nach dem Training!",
"Hoffentlich bleibt es heute trocken.",
"Pass auf, da kommt ein Auto!",
"Am Wochenende bin ich wieder im Stadion.",
"Die Tür mit der grünen Hausnummer. Gleich da drüben.",
"Furkan, hast du schon gehört? Dein Bruder war vorhin am Markt.",
"Wenn du Arbeit suchst, frag mal am Kiosk nach.",
"Na, wie lief das letzte Spiel?",
"Deine Lieferung ist für heute meine letzte.",
"Hey, stehen bleiben! Gib mir dein Geld!",
"Jetzt reicht’s!",
"Verschwinde hier!",
]
v=PiperVoice.load("thorsten.onnx")
out='../public/ton/'
for n,s in enumerate(lines):
 path=out+'wort'+str(n)+'.wav'
 with wave.open(path,'wb') as f:v.synthesize_wav(s,f)
 print(n,flush=True)
open('worte.js','w').write('const worte='+json.dumps(lines,ensure_ascii=False)+';\n')
R=24000
rng=np.random.default_rng(42)
def save(file,x):
 with wave.open(out+file+'.wav','w') as f:
  f.setparams((1,2,R,0,'NONE',''))
  f.writeframes((np.tanh(x)*31000).astype('<i2').tobytes())
z=np.zeros(R*9)
for i in range(610):
 n=rng.integers(len(z)-2100)
 u=np.arange(2000)/R
 f=rng.uniform(760,4700)
 h=sosfilt(butter(2,[f*.56,f*1.72],fs=R,btype='bandpass',output='sos'),rng.normal(size=len(u)))
 z[n:n+len(u)]+=rng.uniform(.06,.68)*np.exp(-u*rng.uniform(85,310))*(h+.17*np.sin(u*6.28*f*(1+u*5)))*(1-np.exp(-u*3900))
save('tropfen',z)
t=np.arange(R*.31)/R
save('schlag',np.exp(-t*28)*(.78*np.sin(t*6.28*(146-330*t))+1.9*sosfilt(butter(3,520,fs=R,output='sos'),rng.normal(size=len(t))))+rng.normal(size=len(t))*.25*np.exp(-t*84))

