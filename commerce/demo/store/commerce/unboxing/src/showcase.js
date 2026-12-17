import * as T from './vendor/three.module.min.js';
import {v, mesh, caseObject, specs, product, loadBrand, loadProductPhotos} from './objects.js';

const canvas=document.querySelector('.scene-canvas');
const status=document.getElementById('statusEl');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let inView=true;
window.addEventListener('message',event=>{
  if(event.origin===location.origin && event.source===parent && typeof event.data?.commerceSceneVisible==='boolean') inView=event.data.commerceSceneVisible;
});
const duration=7.5, heroTime=2.75;
const opensAt=.72, closesAt=6.31, closedAt=7.14, firstReturn=3.76;
const range=(x,a,b)=>Math.min(b,Math.max(a,x));
const unit=x=>range(x,0,1);
const mix=(a,b,f)=>a+(b-a)*f;
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
const out=x=>1-Math.pow(1-unit(x),3);

try { await Promise.all([loadBrand(),loadProductPhotos()]); boot(); } catch (e) {
  console.error(e); status.textContent='تعذّر تشغيل المشهد ثلاثي الأبعاد. جرّب متصفحًا يدعم WebGL.';
}
function boot(){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0x000000,0); renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.23;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,55);
  const fill=new T.HemisphereLight(0xffefef,0x765369,2.0);scene.add(fill);
  function light(c,int,x,y,z){const l=new T.DirectionalLight(c,int);l.position.set(x,y,z);scene.add(l);}
  light(0xffded4,3.1,-4,7,5);light(0xc1a4ff,2.5,5,5,-4);light(0xffcda0,.85,5,1,4);
  const studio=new T.Scene();studio.background=new T.Color(0x453546);
  function panel(x,y,z,w,h,c,power){const a=mesh(studio,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(power),side:T.DoubleSide,toneMapped:false}),x,y,z);a.lookAt(0,0,0);}
  panel(-5,3,4,3,9,0xffe4da,3);panel(3,6,-3,7,4,0xf4c0ff,3);panel(5,1,3,1.6,7,0xffedd6,2);panel(0,7,1,4,4,0xfff0ed,2.25);
  const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.037).texture;pmrem.dispose();

  function radialTexture(stops){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');const grad=ctx.createRadialGradient(128,128,0,128,128,127);for(const stop of stops)grad.addColorStop(...stop);ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
  const lid=caseObject(scene);
  const sparks=[];
  const sparkMap=radialTexture([[0,'#fff4d9'],[.19,'#fff1d9'],[.33,'#fff0d39e'],[1,'#ffd3bd00']]);
  for(let i=0;i<23;i++){
    const a=new T.Sprite(new T.SpriteMaterial({map:sparkMap,color:i%3===0?0xffd3ff:0xffe0bc,transparent:true,depthWrite:false,toneMapped:false}));scene.add(a);sparks.push(a);
  }
  const atMouth=v(0,1.88,0), positions=44;
  const objects=specs.map((s,i)=>{
    const model=product(scene,s,i);const home=v(...s.home), goal=v(...s.goal), sign=Math.sign(goal.x);
    const mouth=atMouth.clone().add(v(home.x*.63,.1+i*.039,home.z*.65));
    const rise=new T.CubicBezierCurve3(home,home.clone().add(v(0,.48,0)),mouth.clone().add(v(-.09*sign,-.4,0)),mouth);
    const arc=new T.CubicBezierCurve3(mouth,mouth.clone().add(v(.22*sign,1.18,i===3?.77:.18)),goal.clone().add(v(-sign*.85,Math.abs(goal.x)>2?.78:-.38,.25)),goal);
    const pts=new Float32Array(positions*3), geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3));
    const line=new T.Line(geo,new T.LineBasicMaterial({color:s.swatch,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));line.frustumCulled=false;scene.add(line);
    return {s,model,goal,rise,arc,line,pts};
  });
  let t=motion.matches?heroTime:0, width=1,height=1, lastFrame=null, needsRender=true, frameId=0;
  const center=v(0,.74,0), temp=v();
  function cameraPose(){
    const aspect=width/height;
    const reveal=smooth((t-opensAt)/.98)*(1-smooth((t-5.78)/1.25));
    const distance=mix(Math.max(4.45,6.25/aspect),Math.max(9.1,13.1/aspect),reveal);
    center.y=mix(.74,2.18,reveal);
    const elevation=.20;
    camera.position.set(0,center.y+distance*Math.sin(elevation),distance*Math.cos(elevation));camera.lookAt(center);camera.updateMatrixWorld();
  }
  function resize(){
    const r=canvas.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(width,height,false);
    camera.aspect=width/height;camera.updateProjectionMatrix();cameraPose();needsRender=true;
  }
  function animatePose(time){
    const pop=unit((time-opensAt)/.46), close=smooth((time-closesAt)/(closedAt-closesAt));
    const swing=out(pop)+Math.sin(pop*Math.PI)*.065;lid.rotation.x=-1.98*swing*(1-close);
    objects.forEach((a,i)=>{
      const {s,model,arc,rise,line,pts}=a;
      const launch=unit((time-1.12-s.delay*.76)/.97);
      const returnAt=s.brief?firstReturn:4.82+(.43-s.delay)*.8;
      const retreat=unit((time-returnAt)/(s.brief?1.02:1.16));
      const travel=retreat>0?1-smooth(retreat):out(launch);
      const gate=.34, flight=unit((travel-gate)/(1-gate));
      if(travel<gate)rise.getPoint(travel/gate,model.position);else arc.getPoint(flight,model.position);
      model.visible=travel>.003;
      const wave=travel*travel, hoverTime=time*2.15+i*1.36;
      model.position.y+=wave*Math.sin(hoverTime)*.094;
      model.position.x+=wave*Math.cos(hoverTime*.81)*.061;
      model.position.z+=wave*Math.sin(hoverTime*.64)*.055;
      model.rotation.set(.045+wave*(.14*Math.sin(hoverTime*.77)+(i===3?.24:0)),s.yaw+wave*Math.sin(hoverTime*.63)*.21,s.tilt*wave+wave*Math.sin(hoverTime*.71)*.082);
      const zoom=mix(.65,1.03,smooth(travel));model.scale.setScalar(zoom);
      const fading=retreat>0?1-smooth(retreat):1-smooth((time-2.32)/.73)*.93;
      line.material.opacity=flight*fading*.57;line.visible=line.material.opacity>.009;
      if(line.visible){for(let j=0;j<positions;j++){arc.getPoint(flight*j/(positions-1),temp);temp.toArray(pts,j*3);}line.geometry.attributes.position.needsUpdate=true;}
    });
    sparks.forEach((o,i)=>{
      const pct=unit((time-1.18-(i%5)*.046)/(1.43+(i%6)*.115));const angle=i*2.39996, d=out(pct)*(1.1+(i%9)*.29);
      o.visible=pct>0&&pct<1;if(!o.visible)return;
      o.position.set(Math.cos(angle)*d,1.43+out(pct)*(.85+(i%7)*.28)-pct*pct*.37,Math.sin(angle)*d*.51);
      o.material.opacity=Math.sin(pct*Math.PI)*.82;o.scale.setScalar((.044+(i%4)*.026)*(1-.54*pct));
    });
  }
  function draw(){
    animatePose(t);cameraPose();renderer.render(scene,camera);needsRender=false;
  }
  function frame(now){
    frameId=requestAnimationFrame(frame);
    if(!inView || motion.matches){
      lastFrame=null;
      if(needsRender)draw();
      return;
    }
    const dt=lastFrame===null?0:Math.min((now-lastFrame)/1000,.2);lastFrame=now;
    t=(t+dt)%duration;
    draw();
  }
  motion.addEventListener('change',()=>{t=motion.matches?heroTime:0;lastFrame=null;draw();});
  resize();draw();new ResizeObserver(resize).observe(canvas);
  status.hidden=true;frameId=requestAnimationFrame(frame);
  addEventListener('pagehide',()=>{cancelAnimationFrame(frameId);renderer.dispose();},{once:true});
}
