// Orthographic software renderer for the little yarn scenes. Curved tubes
// are swept by spheres into a shared depth buffer. No CDN or GPU required.
const materials=[
 [76,137,122],   // old loop
 [226,104,60],   // working end
 [210,148,82],   // bamboo
 [43,90,80],     // moving needle
 [234,168,65],   // hook
 [145,175,150],  // swatch behind the stitch
 [161,69,40]     // tail
]
const radians=Math.PI/180
const lerp=(a,b,t)=>a+(b-a)*t
export function smooth(t,a=0,b=1){
 const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
function spline(a,b,c,d,u){
 return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
}
export function project([x,y,z],yaw,pitch,left){
 const a=yaw*radians,b=pitch*radians
 x-=240;y-=140
 const px=Math.cos(a)*x+Math.sin(a)*z
 const pz=-Math.sin(a)*x+Math.cos(a)*z
 return [240+(left?-1:1)*px,140+Math.cos(b)*y+Math.sin(b)*pz,Math.cos(b)*pz-Math.sin(b)*y]
}
export function renderer(canvas){
 const c=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height,n=w*h
 const image=c.createImageData(w,h),rgba=image.data
 const depth=new Float32Array(n), color=new Uint8Array(n), tone=new Float32Array(n)
 const strandAngle=new Float32Array(n),side=new Float32Array(n)
 const scale=w/480
 // Coordinates along the yarn control the helical strand texture. The
 // projected path tangent defines a transverse coordinate at each pixel.
 function tube(point,r,material,along,tx,ty){
  const x=point[0],y=point[1],z=point[2],rr=r*r
  const minX=Math.max(0,Math.floor(x-r)),maxX=Math.min(w-1,Math.ceil(x+r))
  if(minX>maxX||y+r<0||y-r>h)return
  const wool=material<2||material>4
  const sy=Math.max(0,Math.floor(y-r)),ey=Math.min(h-1,Math.ceil(y+r))
  for(let py=sy;py<=ey;py++){
   const dy=py-y,sub=rr-dy*dy
   if(sub<0)continue
   const d=Math.sqrt(sub)
   const first=Math.max(minX,Math.ceil(x-d)),last=Math.min(maxX,Math.floor(x+d))
   for(let px=first,k=py*w+px;px<=last;px++,k++){
    const dx=px-x,dz=Math.sqrt(Math.max(0,sub-dx*dx)),value=z+dz
    if(value<=depth[k])continue
    depth[k]=value;color[k]=material
    const across=(dy*tx-dx*ty)/r
    const l=(along+dx*tx+dy*ty)/scale
    tone[k]=.63+.49*(-.43*dx-.67*dy+.60*dz)/r
    side[k]=across
    strandAngle[k]=wool?l*.53+across*3.35:l
   }
  }
 }
 return function draw(parts,{yaw=0,pitch=0,left=false,zoom=false}={}){
  depth.fill(-9999);rgba.fill(0)
  const factor=scale*(zoom?1.33:1)
  for(const {points,material,radius} of parts){
   const nodes=points.map(v=>{
    const [x,y,z]=project(v,yaw,pitch,left)
    return [(x-240)*factor+w/2,(y-140)*factor+h/2,z*factor,(v[3]??radius)*factor]
   })
   let distance=0,last=nodes[0]
   for(let j=0;j<nodes.length-1;j++){
    const a=nodes[Math.max(0,j-1)],b=nodes[j],q=nodes[j+1],d=nodes[Math.min(nodes.length-1,j+2)]
    const m=Math.max(2,Math.ceil(Math.hypot(q[0]-b[0],q[1]-b[1],q[2]-b[2])/10))
    for(let index=1;index<=m;index++){
     const u=index/m
     const pt=[0,1,2].map(k=>spline(a[k],b[k],q[k],d[k],u))
     pt.push(lerp(b[3],q[3],u))
     const dx=pt[0]-last[0],dy=pt[1]-last[1],dz=pt[2]-last[2]
     const plane=Math.hypot(dx,dy)||1, length=Math.hypot(dx,dy,dz)
     const steps=Math.max(1,Math.ceil(length/2.1))
     for(let s=1;s<=steps;s++){
      const t=s/steps
      tube([last[0]+dx*t,last[1]+dy*t,last[2]+dz*t],lerp(last[3],pt[3],t),material,distance+length*t,dx/plane,dy/plane)
     }
     distance+=length;last=pt
    }
   }
  }
  const offset=Math.round(4*scale),upper=(w+1)*offset
  for(let k=0;k<n;k++){
   const z=depth[k],p=k*4
   if(z===-9999){
    if(k%w>=offset&&depth[k-upper]>-9999){rgba[p]=77;rgba[p+1]=49;rgba[p+2]=26;rgba[p+3]=19}
    continue
   }
   const rgb=materials[color[k]]
   let light=tone[k]
   const material=color[k],a=strandAngle[k],across=side[k]
   if(material<2||material>4){
    light+=.092*Math.sin(a)+.04*Math.sin(2*a+.6)+.031*Math.sin(a*5)+.018*Math.cos(a*8.8)+.025
   }else if(material===2){
    light+=.021*Math.sin(across*36+Math.sin(a*.04))+.016*Math.cos(across*62+a*.08)
   }else{
    const f=across+.32
    light+=.28/(1+75*f*f)+.08*Math.cos(12*across)
   }
   if(depth[k-upper]>z+4)light*=.81
   if(depth[k+offset]>z+5)light*=.89
   if(depth[k+w*offset]>z+6)light*=.94
   const spec=Math.max(0,light-.86)*67
   rgba[p]=rgb[0]*light+spec+5;rgba[p+1]=rgb[1]*light+spec+3;rgba[p+2]=rgb[2]*light+spec;rgba[p+3]=255
  }
  c.putImageData(image,0,0)
 }
}
