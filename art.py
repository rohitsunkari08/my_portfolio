from math import *
for name in ['fleet','signal','pulse']:
 s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 400" fill="none"><defs><pattern width="34" height="34" patternUnits="userSpaceOnUse" id="p"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".18"/></pattern></defs><rect width="680" height="400" fill="url(#p)"/>'
 if name=='fleet':
  for i in range(8):
   x=165+i*32;y=150+i*12
   s+=f'<g transform="translate({x} {y}) skewY(21)"><path d="M0 0v-68l98 -82 28 10V9L28 90 0 80Z" fill="#1d1212" stroke="#ff7660"/><path d="M28 90V-59L126 -140V9Z" fill="{"#ff4a36" if i<6 else "#291412"}" stroke="#ffa092"/><path d="M0 -68L28 -59" stroke="#ffa092"/></g>'
  s+='<path d="M475 173l-42 73 22 -4 -7 41 38 -69 -22 4Z" fill="#ff5848"/>'
 if name=='signal':
  for i in range(37):
   pts=' '.join(f'{x},{200+(i-18)*3+sin(x*.021+i*.11)*110*exp(-((x-340)/162)**2)}' for x in range(45,640,4))
   s+=f'<polyline points="{pts}" stroke="{"#ff4939" if i%6==0 else "#eee"}" opacity=".74"/>'
 if name=='pulse':
  for i in range(36):
   s+=f'<path transform="translate(340 192) scale({1-i*.025})" d="M0 150C-260 -30 -77 -185 0 -89C77 -185 260 -30 0 150Z" stroke="#ff5142" opacity="{1-i*.021}"/>'
  s+='<path d="M55 200h188l18 -25 25 43 28 -99 34 150 24 -69h45l21 -27 21 27H625" stroke="white" stroke-width="3"/>'
 open('site/'+name+'.svg','w').write(s+'</svg>')
