# the three soft glows of the header, drawn once as small pictures with the same colour and fade
# as radial-gradient(closest-side, colour, transparent). The phone scales a small picture up for free,
# where a gradient has to be drawn again at the full enlarged size.
import numpy as np
from PIL import Image
N=160
y,x=np.mgrid[0:N,0:N]+0.5
r=np.hypot(x-N/2,y-N/2)/(N/2)
for name,rgb,a in [('aura1',(0xe6,0xb9,0x5e),0x50),('aura2',(0x3f,0xbc,0xb0),0x5c),('aura3',(0x7b,0x6c,0xf0),0x38)]:
    al=np.clip(1-r,0,1)*a
    img=np.zeros((N,N,4),np.uint8); img[...,0],img[...,1],img[...,2]=rgb; img[...,3]=al.round()
    Image.fromarray(img,'RGBA').save(f'img/{name}.png',optimize=True)
