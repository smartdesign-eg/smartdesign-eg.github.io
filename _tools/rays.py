import numpy as np
from PIL import Image
N=1000
y,x=np.mgrid[0:N,0:N]+0.5
cx=cy=N/2
dx=x-cx; dy=y-cy
r=np.hypot(dx,dy)/(N/2)            # closest-side radius = half width
ang=(np.degrees(np.arctan2(dx,-dy)))%360   # 0deg at top, clockwise
a=(ang-8)%40                         # from 8deg, repeating every 40deg
gold=np.array([0xf7,0xdf,0xa0]);teal=np.array([0x8f,0xf0,0xe4])
A=np.zeros_like(a);C=np.zeros(a.shape+(3,))
m=(a<6);A[m]=a[m]/6*0x33/255;C[m]=gold
m=(a>=6)&(a<13);A[m]=(13-a[m])/7*0x33/255;C[m]=gold
m=(a>=19)&(a<25);A[m]=(a[m]-19)/6*0x2b/255;C[m]=teal
m=(a>=25)&(a<31);A[m]=(31-a[m])/6*0x2b/255;C[m]=teal
# mask: radial-gradient(closest-side,#000 30%,#000b 50%,#0000 75%)
M=np.interp(r,[0,.3,.5,.75,10],[1,1,0xbb/255,0,0])
alpha=A*M
img=np.dstack([C,alpha*255]).round().clip(0,255).astype(np.uint8)
Image.fromarray(img,'RGBA').save('img/rays.webp','WEBP',quality=80,method=6)

