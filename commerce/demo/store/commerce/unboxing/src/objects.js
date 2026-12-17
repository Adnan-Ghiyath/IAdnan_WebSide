import * as T from './vendor/three.module.min.js';

export const v = (x,y,z) => new T.Vector3(x,y,z);
export const mat = (color,roughness=.42,metalness=0,extra={}) => new T.MeshStandardMaterial({color,roughness,metalness,...extra});
export function mesh(parent,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m); o.position.set(x,y,z); parent.add(o); return o;
}
export const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
function cylinder(p,rt,rb,h,m,x=0,y=0,z=0){return mesh(p,new T.CylinderGeometry(rt,rb,h,40),m,x,y,z);}
function rounded(p,w,h,d,r,m){
  const s=new T.Shape(); const x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new T.ExtrudeGeometry(s,{depth:d-.04,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:10,steps:1});
  g.translate(0,0,-(d-.04)/2);g.computeVertexNormals();return mesh(p,g,m);
}
const gold=mat(0xdab082,.29,.62), charcoal=mat(0x241c24,.34,.24);
function graphic(p,w,h,x,y,z,paint){
  const c=document.createElement('canvas'); c.width=768;c.height=Math.round(768*h/w);
  const g=c.getContext('2d');g.scale(c.width/768,c.height/(768*h/w));paint(g,768,768*h/w);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),x,y,z);
}
const logos={};
export async function loadBrand(){
  await Promise.all(Object.entries({light:'logo-light.svg',dark:'logo-dark.svg'}).map(async ([key,file])=>{
    const image=new Image();image.src=new URL('./brand/'+file,import.meta.url).href;
    try{await image.decode();logos[key]=image;}catch(e){console.warn('Unable to load brand artwork:',file,e);}
  }));
}
function type(g,s,y,size,font='Georgia'){g.textAlign='center';g.font=size+'px '+font;g.fillText(s,384,y);}
function drawLogo(g,theme,x,y,w){
  const h=w*98/478;
  if(logos[theme])g.drawImage(logos[theme],x-w/2,y-h/2,w,h);
  else{g.fillStyle=theme==='dark'?'#f4f1e9':'#141922';g.font=(w*.09)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('IAdnan Commerce',x,y);g.textBaseline='alphabetic';}
}
function wordmark(p,w,h,x,y,z,theme){
  graphic(p,w,h,x,y,z,(g,W,H)=>drawLogo(g,theme,W/2,H/2,Math.min(W*.98,H*478/98*.94)));
}
function label(p,w,h,z,y,word,n,cream=true){
  graphic(p,w,h,0,y,z,(g,W,H)=>{
    g.fillStyle=cream?'#f3e7d5':'#331c31';g.fillRect(0,0,W,H);
    g.strokeStyle=cream?'#9f7371':'#d7aeca';g.lineWidth=4;g.strokeRect(22,22,W-44,H-44);
    drawLogo(g,cream?'light':'dark',W/2,H*.34,Math.min(W*.78,H*1.7));
    g.fillStyle=cream?'#3e2939':'#f6ddea';type(g,word,H*.67,58);type(g,n,H*.85,29,'monospace');
  });
}
export function caseObject(scene){
  const p=new T.Group();scene.add(p);
  const shell=mat(0x212130,.51,.16), inner=mat(0xa791a1,.72), insert=mat(0x393246,.94), rim=mat(0xd9b56d,.36,.39);
  box(p,3.12,.15,1.62,shell,0,.12);box(p,3,.052,1.49,insert,0,.228);
  for(const s of [-1,1]){
    box(p,.105,1.22,1.61,shell,s*1.508,.76);box(p,.024,1.19,1.49,inner,s*1.447,.76);
    box(p,.106,.024,1.622,rim,s*1.508,1.378);
    box(p,2.917,1.22,.11,shell,0,.76,s*.75);box(p,2.889,1.17,.025,inner,0,.75,s*.684);
    box(p,2.925,.024,.111,rim,0,1.378,s*.75);
  }
  box(p,2.94,.03,.02,rim,0,.235,.814);
  graphic(p,2.75,1.01,0,.794,.822,(g,W,H)=>{
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#f5d49c';g.direction='ltr';g.font='bold 62px Georgia, serif';
    g.fillText('Make It Yours in 3D',W/2,H*.20,W*.91);
    drawLogo(g,'dark',W/2,H*.52,W*.77);
    g.fillStyle='#f8efe3';g.direction='rtl';g.font='bold 43px Tahoma, Arial, sans-serif';
    g.fillText('حوّل منتجك إلى تجربة ثلاثية الأبعاد تلفت الأنظار.',W/2,H*.83,W*.94);
  });
  const lid=new T.Group();lid.position.set(0,1.403,-.805);p.add(lid);
  box(lid,3.18,.095,1.635,shell,0,.05,.805);box(lid,3.01,.022,1.47,inner,0,-.001,.80);
  for(const s of [-1,1])box(lid,.022,.012,1.46,rim,s*1.451,-.017,.80);
  for(const z of [.07,1.53])box(lid,2.925,.012,.02,rim,0,-.018,z);
  const imprint=new T.Group();imprint.position.set(0,-.02,.80);imprint.rotation.x=Math.PI/2;lid.add(imprint);
  wordmark(imprint,2.04,.47,0,0,.004,'light');
  const top=new T.Group();top.position.set(0,.099,.80);top.rotation.x=-Math.PI/2;lid.add(top);
  wordmark(top,2.16,.48,0,0,.003,'dark');
  for(const s of [-1,1]){const h=cylinder(p,.056,.056,.37,gold,s*1.02,1.378,-.835);h.rotation.z=Math.PI/2;}
  box(lid,.39,.12,.08,gold,0,0,1.61);
  return lid;
}
export const specs=[
  {name:'عطر غوتشي بلوم',desc:'Gucci Bloom — عطر زهري', photo:'perfume', photoHeight:1.34,word:'VELVET',code:'01 / FRAGRANCE',swatch:'#a64159',goal:[-3.09,2.19,.48],home:[-.83,.77,.24],yaw:-.22,tilt:.17,delay:.08,brief:true},
  {name:'فستان نسائي',desc:'Dress Pea — قطعة من الأزياء النسائية', photo:'dress', photoHeight:1.64,code:'02 / WOMEN’S FASHION',swatch:'#cf7796',goal:[-1.66,3.72,-.15],home:[-.52,.74,-.44],yaw:.19,tilt:.17,delay:.22},
  {name:'قميص رجالي',desc:'قميص رجالي كاروهات', photo:'shirt', photoHeight:1.49,code:'03 / MEN’S FASHION',swatch:'#77a4ce',goal:[1.66,3.72,-.16],home:[.52,.74,-.42],yaw:-.2,tilt:-.15,delay:.3},
  {name:'باليت مكياج',desc:'باليت ظلال عيون بمرآة', photo:'makeup', photoHeight:1.04,code:'04 / MAKEUP',swatch:'#dc9b6e',goal:[.06,2.6,1.21],home:[0,.61,.29],yaw:-.13,tilt:.13,delay:.41},
  {name:'سماعات AirPods',desc:'Apple AirPods — سماعات لاسلكية بعلبة شحن', photo:'earbuds', photoHeight:1.25,code:'05 / ELECTRONICS',swatch:'#89bdb5',goal:[3.10,2.31,.43],home:[.87,.7,.23],yaw:-.21,tilt:-.19,delay:0}
];
const photos={};
export async function loadProductPhotos(){
  const loader=new T.TextureLoader();
  await Promise.all(specs.map(async s=>{
    try{
      const texture=await loader.loadAsync(new URL('./products/'+s.photo+'.webp',import.meta.url).href);
      texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;photos[s.photo]=texture;
    }catch(e){console.warn('Product photo unavailable:',s.photo,e);}
  }));
}
function extruded(p,outline,depth,m){
  const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSize:.022,bevelThickness:.024,bevelSegments:3,steps:1,curveSegments:12});
  g.translate(0,0,-depth/2);return mesh(p,g,m);
}
function path(p,points,r,m){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>v(...a))),20,r,6,false),m);}
function dress(p){
  const satin=mat(0xae456d,.37,.17), trim=mat(0x69304b,.52,.06);
  const rows=[[-.81,.57,.24,.062],[-.46,.48,.22,.045],[-.14,.33,.18,.031],[.13,.225,.142,.007],[.36,.265,.16,.007],[.55,.301,.16,.012]];
  const a=[],idx=[],n=96;
  rows.forEach(([y,w,z,p],row)=>{
    for(let k=0;k<=n;k++){
      const t=k/n*Math.PI*2,f=Math.cos(t*13+(1-row)*.27)*p;
      a.push(Math.cos(t)*(w+f),y+(row===0?f*.47:row===5?-.095*Math.pow(Math.abs(Math.sin(t)),4):0),Math.sin(t)*(z+f*.75));
      if(row>0&&k<n){const b=row*(n+1)+k;idx.push(b-n-1,b,b-n,b-n,b,b+1);}
    }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();satin.side=T.DoubleSide;mesh(p,g,satin);
  for(const s of [-1,1])path(p,[[s*.215,.47,.113],[s*.206,.64,.103],[s*.193,.748,0],[s*.21,.65,-.11],[s*.229,.48,-.12]],.024,satin);
  const belt=cylinder(p,.234,.244,.055,trim,0,.11);belt.scale.z=.64;
  const clasp=rounded(p,.098,.066,.05,.018,gold);clasp.position.set(0,.11,.157);
}
function shirt(p){
  const cloth=mat(0x4a79a0,.67), seam=mat(0x36546c,.7), inside=mat(0x263a50,.77), collar=mat(0x80a4bf,.55), buttons=mat(0xf0dfc0,.38,.15);
  const s=new T.Shape();s.moveTo(-.16,.58);s.quadraticCurveTo(0,.50,.16,.58);s.lineTo(.39,.50);s.quadraticCurveTo(.48,.45,.50,.35);s.lineTo(.67,-.40);s.lineTo(.49,-.46);s.lineTo(.32,.13);s.lineTo(.34,-.52);s.quadraticCurveTo(0,-.62,-.34,-.52);s.lineTo(-.32,.13);s.lineTo(-.49,-.46);s.lineTo(-.67,-.40);s.lineTo(-.50,.35);s.quadraticCurveTo(-.48,.45,-.39,.50);s.closePath();extruded(p,s,.23,cloth);
  const neck=rounded(p,.33,.13,.055,.04,inside);neck.position.set(0,.514,.13);
  box(p,.052,.88,.026,collar,0,-.075,.133);
  for(const sign of [-1,1]){
    const flap=new T.Shape();flap.moveTo(sign*.135,.61);flap.lineTo(sign*.251,.51);flap.lineTo(sign*.12,.325);flap.lineTo(0,.455);flap.closePath();extruded(p,flap,.03,collar).position.z=.16;
    path(p,[[sign*.34,.47,.148],[sign*.326,.32,.145],[sign*.31,.13,.141]],.008,seam);
    path(p,[[sign*.496,-.365,.144],[sign*.64,-.326,.144]],.014,collar);
  }
  const pocket=rounded(p,.161,.171,.045,.026,collar);pocket.position.set(-.19,.135,.146);
  path(p,[[-.265,.185,.174],[-.19,.185,.175],[-.116,.185,.174]],.006,seam);
  for(let k=0;k<5;k++){const b=cylinder(p,.021,.021,.017,buttons,0,.31-k*.173,.158);b.rotation.x=Math.PI/2;}
}
function palette(p){
  const shell=mat(0x47303e,.34,.26), edge=mat(0xcd9a76,.31,.55), tray=mat(0xe5b8a6,.5);
  const base=new T.Group();p.add(base);base.rotation.x=-.83;base.position.set(0,-.12,.14);
  rounded(base,1.07,.55,.14,.072,shell);rounded(base,1.01,.49,.056,.054,tray).position.z=.064;
  const shades=[0xecc0a3,0xe29081,0xa65662,0xaf7860,0x9a5460,0x4d293e];
  for(let k=0;k<6;k++){
    const x=(k%3-1)*.298,y=k<3?.11:-.11;
    const rim=cylinder(base,.099,.099,.018,edge,x,y,.096);rim.rotation.x=Math.PI/2;
    const pan=cylinder(base,.084,.084,.022,mat(shades[k],.72),x,y,.108);pan.rotation.x=Math.PI/2;
  }
  const cover=new T.Group();p.add(cover);cover.position.set(0,.221,-.09);cover.rotation.x=-.09;
  rounded(cover,1.07,.43,.111,.068,shell);
  rounded(cover,.98,.352,.052,.054,edge).position.z=.052;
  graphic(cover,.9,.277,0,0,.083,(g,W,H)=>{
    const glow=g.createLinearGradient(0,H,W,0);glow.addColorStop(0,'#827989');glow.addColorStop(.44,'#cdbdc6');glow.addColorStop(.57,'#f4ebed');glow.addColorStop(1,'#928494');g.fillStyle=glow;g.fillRect(0,0,W,H);drawLogo(g,'light',W/2,H/2,W*.37);
  });
  for(const x of [-.35,.35]){const pin=cylinder(p,.035,.035,.17,edge,x,.066,.01);pin.rotation.z=Math.PI/2;}
}
function earbuds(p){
  const porcelain=mat(0xece8d8,.26,.1), socket=mat(0x2d5152,.38,.15), body=mat(0x6caaa4,.28,.22), dark=mat(0x243649,.50);
  rounded(p,1.02,.59,.48,.16,body).position.y=-.24;
  const inset=rounded(p,.91,.37,.055,.11,socket);inset.rotation.x=-Math.PI/2;inset.position.set(0,.061,0);
  const lid=rounded(p,1.01,.53,.105,.14,body);lid.position.set(0,.34,-.235);lid.rotation.x=-.19;
  const liner=rounded(p,.89,.41,.057,.10,socket);liner.position.set(0,.34,-.18);liner.rotation.x=-.19;
  for(const s of [-1,1]){
    const bud=new T.Group();p.add(bud);bud.position.set(s*.218,.235,.11);bud.rotation.z=-s*.24;
    const cap=mesh(bud,new T.SphereGeometry(.154,22,14),porcelain,0,.07,0);cap.scale.set(1,.88,.83);
    rounded(bud,.13,.26,.14,.044,porcelain).position.set(s*.043,-.069,.023);
    const vent=mesh(bud,new T.SphereGeometry(.049,18,12),dark,-s*.085,.091,.081);vent.scale.set(1,.56,.38);
    box(bud,.067,.019,.004,dark,s*.044,-.12,.095);
  }
  wordmark(p,.53,.16,0,-.26,.244,'light');
  mesh(p,new T.SphereGeometry(.016,12,8),new T.MeshBasicMaterial({color:0xc5f6b2}),0,-.157,.241);
}
export function product(scene,s,i){
  const p=new T.Group();scene.add(p);
  const photo=photos[s.photo];
  if(photo){
    const h=s.photoHeight,w=h*photo.image.width/photo.image.height;
    mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:photo,alphaTest:.33,toneMapped:false,side:T.DoubleSide}));
    return p;
  }
  const coat=(c,m=.31)=>mat(c,.24,m,{envMapIntensity:1.18});
  if(i===0){
    const a=rounded(p,.83,.94,.55,.14,coat(0x9e263e));a.position.y=-.13;
    const foot=rounded(p,.82,.075,.55,.025,coat(0x541e38));foot.position.y=-.565;
    cylinder(p,.15,.19,.13,gold,0,.39);const cap=rounded(p,.43,.29,.40,.06,charcoal);cap.position.y=.58;
    box(p,.35,.025,.39,gold,0,.452);label(p,.56,.56,.299,-.12,s.word,'01 / 50 ML');
  } else if(i===1)dress(p);
  else if(i===2)shirt(p);
  else if(i===3)palette(p);
  else earbuds(p);
  return p;
}
