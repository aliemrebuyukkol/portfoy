// Original calico mascot. Shared coordinates with the introductory lesson.
const TAU=Math.PI*2
function ellipse(c,x,y,w,h,fill,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=fill;c.fill()
}
function shape(c,d,fill,stroke,width=2){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 return p
}
const stroke=(c,d,color,w)=>shape(c,d,null,color,w)
export function ball(c,x,y,r,angle=0){
 c.save();c.translate(x,y);c.scale(r/80,r/80);c.rotate(angle)
 const red='#b24d36'
 ellipse(c,0,0,80,80,red)
 c.save();c.clip()
 for(let i=-150;i<152;i+=10){
  const d=`M-104 ${i+58}Q-12 ${i-58} 106 ${i-39}`
  stroke(c,d,red,13);stroke(c,d,'#ee845b',10);stroke(c,d,'#ffb18a',3)
 }
 for(let i=0;i<9;i++){
  const d=`M${-84+i*7} ${-42-i*6} Q${-25+i*9} ${-46-i*4} ${68+i*5} ${69-i*11}`
  stroke(c,d,red,14);stroke(c,d,'#f39369',10);stroke(c,d,'#ffc398',3)
 }
 for(let i=0;i<8;i++){
  const d=`M${-111+i*10} 100 Q${-104+i*10} ${-61+i*8} ${-18+i*8} ${-86+i*9}`
  stroke(c,d,red,13);stroke(c,d,'#e97853',10);stroke(c,d,'#ffb185',3)
 }
 c.restore()
 const shade=c.createRadialGradient(-27,-35,3,-17,-24,100)
 shade.addColorStop(0,'#ffddb74f');shade.addColorStop(.65,'#ffdbb100');shade.addColorStop(1,'#72240b60')
 ellipse(c,0,0,80,80,shade);c.restore()
}
function paw(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 shape(c,'M-64 -18 Q-59 -26 -43 -28 Q-38 -38 12 -29 C51 -27 58 10 35 21 Q17 37 -17 35 Q-57 44 -65 19Q-71 3 -64 -18','#fae9ce','#935735',2)
 shape(c,'M-60 15Q21 31 43 6Q37 31 -12 34Q-52 40 -60 15','#efd1ac')
 stroke(c,'M12 29q-7 -9 0 -17M31 24q-7 -6 -3 -13','#b77f59',2.4)
 c.restore()
}
function spark(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r)
 shape(c,'M0 -1 Q.12 -.13 .84 0 Q.12 .12 0 1 Q-.12 .12 -.84 0 Q-.12 -.13 0 -1',color)
 c.restore()
}
export function kitten(c,seconds=0){
 const t=seconds,breathe=Math.sin(t*2.1),reach=(1-Math.cos(t*1.6))*.5
 const x=468+32*reach,y=266
 const ink='#633f2d',spot='#59463d',cream='#fff2d8',amber='#df8644'
 ellipse(c,317,335,242,22,'#ad775021')
 ellipse(c,316,335,190,13,'#9d562119')
 ellipse(c,x,333,73,10,'#934b2d25')
 // A curling tail moves behind the shoulders.
 c.save();c.translate(191,249);c.rotate(.16*Math.sin(t*1.5))
 const tail='M8 7 C-92 -2 -83 -116 -117 -111 Q-141 -105 -130 -78'
 stroke(c,tail,ink,45);stroke(c,tail,amber,40)
 stroke(c,'M-88 -66 Q-107 -128 -127 -103 Q-139 -88 -130 -78',spot,41)
 stroke(c,'M-53 -17l-12 15 M-76 -41l-15 9','#b85e34',12)
 c.restore()
 c.save();c.translate(0,2*breathe)
 shape(c,'M139 310C81 267 122 148 218 159C273 154 338 217 363 289Q343 342 224 333Q156 335 139 310',amber,ink,3)
 shape(c,'M129 205Q173 145 227 166Q168 216 194 275Q141 296 129 205',spot)
 shape(c,'M190 311 Q157 200 291 218 Q352 222 353 309Q275 346 190 311',cream)
 c.restore()
 paw(c,359+28*reach,283-24*reach,-.31+.13*reach)
 paw(c,217,301,-.02)
 // The head rotates around the neck. Gaze tracks the ball.
 c.save();c.translate(285,192+4*breathe);c.rotate(.09+reach*.08)
 const face='M-124 -19 Q-141 -70 -122 -141 Q-114 -156 -95 -143 L-34 -108 Q4 -116 40 -107 L106 -146 Q122 -157 127 -135 Q141 -66 123 -23 C152 57 98 97 7 99 C-92 102 -148 56 -124 -19Z'
 const mask=shape(c,face,cream,ink,4)
 c.save();c.clip(mask)
 shape(c,'M-156 -152H-5 Q-18 -74 -55 -45 Q-120 -12 -143 11',amber)
 shape(c,'M-4 -158L160 -173V-4 Q103 24 73 -10Q29 -75 3 -66Z',spot)
 shape(c,'M60 -116Q99 -155 151 -160L141 -14Q119 -37 72 -44',amber)
 shape(c,'M-107 -117Q-95 -123 -60 -90L-110 -56Q-115 -91 -107 -117M77 -86L112 -121Q121 -92 111 -57Z','#ec9e86')
 shape(c,'M-139 17Q-99 91 21 84Q102 80 133 24Q103 119 -9 124Q-137 104 -139 17','#eccba5')
 stroke(c,'M-74 -78L-60 -63M-50 -94L-42 -77','#b85c2c',8)
 c.restore()
 const blink=1-Math.pow(Math.max(0,Math.cos(t*1.95+2.2)),95)
 for(const s of [-1,1]){
  const ex=60*s+9
  ellipse(c,ex+5*s,29,22,10,'#ed916e80',-.1*s)
  if(blink<.22)stroke(c,`M${ex-15} 4 q15 12 30 0`,ink,4)
  else{
   ellipse(c,ex+3*reach,0,16,21*blink,'#3e3026')
   ellipse(c,ex-1+3*reach,-7*blink,5,6*blink,'#fff')
   ellipse(c,ex+8+3*reach,7*blink,2.5,2.5*blink,'#ffcf99')
  }
  for(let j=0;j<3;j++)stroke(c,`M${s*95} ${20+j*11} q${s*33} ${j*7-8} ${s*58} ${j*12-12}`,ink,2.1)
 }
 shape(c,'M-3 13Q8 9 19 13Q24 16 8 25Q-8 17 -3 13','#a75742')
 stroke(c,'M8 24Q9 42 -9 32 M8 24Q11 40 25 31','#65432e',3.4)
 c.restore()
 stroke(c,`M${x-7} 329 C${x-55} 387 257 318 166 349 C52 382 40 328 78 326 C122 326 90 382 7 358`,'#ab452c',9)
 stroke(c,`M${x-7} 328 C${x-55} 386 257 317 166 348 C52 381 40 327 78 325 C122 325 90 381 7 357`,'#ed895c',5)
 ball(c,x,y,72,reach*32/72-.2)
 spark(c,479,104,16+3*breathe,'#d99539');spark(c,520,141,10-3*breathe,'#e7ab42')
 spark(c,88,94,12-2*breathe,'#cd803a')
}
