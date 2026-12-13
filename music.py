"""Render the original music-box score. Run once before building the standalone page."""
import numpy as np
import wave
rate=32000
mix=np.zeros(20*rate)
def note(start,key,volume,length=2,pad=False):
 t=np.arange(int(rate*length))/rate
 f=440*2**((key-69)/12)
 a=2*np.pi*t*f
 if pad:
  wavelet=(np.sin(a)+.46*np.sin(a*1.003)+.17*np.sin(a*2.001))*np.sin(np.pi*t/length)**1.7
 else:
  wavelet=(np.sin(a)+.37*np.sin(a*2.004)*np.exp(-3*t)+.135*np.sin(a*4.07)*np.exp(-7*t)+.08*np.sin(a*.501))*np.exp(-5.4*t/length)*(1-np.exp(-190*t))*np.minimum(1,(length-t)*25)
 for delay,gain in [(0,1),(.235,.13),(.397,.074),(.68,.042)]:
  ix=(int((start+delay)*rate)+np.arange(len(t)))%len(mix)
  mix[ix]+=volume*gain*wavelet
for bar,chord in enumerate([[50,57,61,66],[47,54,62,66],[43,50,59,62],[45,52,57,61],[47,54,59,62],[43,50,57,59],[50,57,62,66],[45,52,61,64]]):
 for i,k in enumerate(chord):
  note(bar*2.5-.28+i*.036,k,.049 if i else .07,3.41,True)
  note(bar*2.5+i*.305,k+12,.044,1.8)
for t,n in [(0,81),(.94,78),(1.56,76),(2.18,74),(2.5,73),(3.12,74),(3.75,78),(4.36,81),(5,83),(5.63,85),(6,86),(6.92,81),(7.5,76),(8.12,78),(8.75,74),(9.36,73),(10.3,86),(10.91,83),(11.57,90),(11.87,86),(12.18,85),(12.5,83),(13.14,81),(13.74,79),(14.36,78),(15,81),(15.94,78),(16.25,76),(16.87,74),(17.5,73),(18.13,76),(18.75,78),(19.37,76)]:
 note(t,n,.103 if n<85 else .083,2.42)
for t in [1.6,6.02,10.31,11.57,15.03]:
 for i,n in enumerate([86,90,93,97]):note(t+.093*i,n,.033,1.41)
with wave.open('music.wav','wb') as file:
 file.setparams((1,2,rate,0,'NONE',''))
 file.writeframes((mix*27200/np.abs(mix).max()).astype('<i2').tobytes())

