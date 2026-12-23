;(()=>{
const T=window.THREE,slots=all('.art')
if(!T||reduced.matches)return
const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(!gl)return
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.35
const studio=document.createElement('canvas');studio.width=1024;studio.height=512
const g=studio.getContext('2d')
g.fillStyle='#352e2b';g.fillRect(0,0,1024,512)
for(const [x,y,w,h,color] of [[15,0,170,290,'#ffffff'],[221,50,21,400,'#fff'],[310,190,115,280,'#d1cebb'],[505,0,40,460,'#e2dfd9'],[570,40,225,230,'#ffffff'],[820,50,12,400,'#fff'],[920,60,55,390,'#d1cebb']]){
 g.fillStyle=color;g.fillRect(x,y,w,h)
}
const env=new T.CanvasTexture(studio);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
const world=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.1,80);cam.position.z=10
world.environment=env
const key=new T.DirectionalLight(0xffffff,2.2);key.position.set(4,5,4);world.add(key,new T.HemisphereLight(0xffffff,0x352e2b,.8))
const olive=new T.MeshStandardMaterial({color:0x848262,metalness:.18,roughness:.48,envMapIntensity:.35})
function slab(w,h,d,m){
 const shape=new T.Shape()
 shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);shape.lineTo(w/2,h/2);shape.lineTo(-w/2,h/2);shape.closePath()
 const geometry=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:5,bevelThickness:.018,bevelSize:.018,bevelEnabled:true})
 geometry.center();return new T.Mesh(geometry,m)
}
const root=new T.Group();world.add(root)
root.add(slab(.45,4.2,.27,olive))
let running=false,current=-1,last=0,tx=0,ty=0
function size(){if(current>=0){const s=slots[current].clientWidth;renderer.setSize(s,s,false)}}
function check(){
 const i=slots.findIndex(el=>{const r=el.getBoundingClientRect();return r.height&&r.top<innerHeight&&r.bottom>0})
 if(i!==current){slots.forEach(el=>el.classList.remove('ready'));current=i;if(i>=0){slots[i].append(canvas);size()}}
 if(!running&&i>=0&&!document.hidden&&!reduced.matches){running=true;requestAnimationFrame(draw)}
}
function draw(t){
 if(current<0||document.hidden||reduced.matches){running=false;return}
 requestAnimationFrame(draw)
 if(t-last<32)return;last=t
 const rect=slots[current].getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height))),s=current?Math.max(0,1-p*2):p

 root.rotation.y+=((current?s*1.4:-.85+2.6*p+Math.sin(t*.00065)*.12+tx)-root.rotation.y)*.065
 root.rotation.x+=((current?-.18*s:-.22+ty)-root.rotation.x)*.08
 root.rotation.z=current?-.22*s:-.38+.55*p
 root.position.y=Math.sin(t*.001)*.06
 renderer.render(world,cam);slots[current].classList.add('ready')
}
addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*.43;ty=(e.clientY/innerHeight-.5)*.25},{passive:true})
;['scroll','resize','hashchange'].forEach(e=>addEventListener(e,check,{passive:true}))
document.addEventListener('visibilitychange',check);addEventListener('resize',size);check()
})()
