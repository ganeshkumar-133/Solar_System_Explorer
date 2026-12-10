(()=>{
const {planets:P,settings:S,title}=window.APP,$=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
$('#title').textContent=title;
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){$('#scene').innerHTML='<p style="margin:40vh 20px;text-align:center">WebGL is unavailable. Turn on hardware acceleration or try another browser.</p>';return}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;
$('#scene').appendChild(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,3000),ctl=new THREE.OrbitControls(cam,renderer.domElement);
ctl.enableDamping=true;ctl.minDistance=4;ctl.maxDistance=600;
scene.add(new THREE.AmbientLight(0x45557a,.38));
const light=new THREE.PointLight(0xfff0d8,1.7);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.002;scene.add(light);

// Procedural textures: 3D value noise sampled on a sphere, so there is no seam
const hash=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
const mix=(a,b,t)=>a+(b-a)*t;
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=v=>v*v*(3-2*v),u=f(x-X),v=f(y-Y),w=f(z-Z),h=(i,j,k)=>hash(X+i,Y+j,Z+k);
return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)}
const fbm=(x,y,z)=>noise(x,y,z)*.55+noise(x*2.3,y*2.3,z*2.3)*.3+noise(x*5,y*5,z*5)*.15;
function radial(stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const dot=radial([[0,'#fff'],[1,'#fff0']]);
function cloud(count,place,size,color,atten=true){const a=new Float32Array(count*3);for(let i=0;i<count;i++)a.set(place(),i*3);
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(a,3));
const o=new THREE.Points(geo,new THREE.PointsMaterial({map:dot,color,size,sizeAttenuation:atten,transparent:true,depthWrite:false}));scene.add(o);return o}
const rnd=(a,b)=>a+Math.random()*(b-a);
const shell=()=>new THREE.Vector3().randomDirection().multiplyScalar(rnd(400,900)).toArray();
const stars=[0,1,2].map(()=>cloud(Math.round(S.starCount/3),shell,1.8,0xdde6ff,false));
const D=S.distanceScale;
const dust=cloud(S.dustCount,()=>{const r=(Math.random()<.5?rnd(27,30):rnd(8,70))*D,a=rnd(0,6.283);return[Math.cos(a)*r,rnd(-.4,.4),Math.sin(a)*r]},.28,0xb7a68c);
const galaxy=cloud(9000,()=>{const t=rnd(-600,600),w=()=>(Math.random()+Math.random()+Math.random()-1.5)*45;return[t,t*.35+w(),-320+w()]},5,0x5b78ff);
galaxy.material.opacity=.45;galaxy.material.blending=THREE.AdditiveBlending;galaxy.visible=false;

scene.background=GFX.space(renderer);dust.add(GFX.asteroids(D));
[['#9db8ff',260],['#ffd7a8',180],['#ffffff',320]].forEach(([c,n])=>stars.push(cloud(n,shell,4.5,c,false)));
const paths=new THREE.Group();scene.add(paths);
const bodies=P.map((p,i)=>{const R=p.size*S.sizeScale,sun=i===0,moon=p.name==='Moon',map=sun?null:GFX.surface(renderer,p.name,p.color);
const mesh=new THREE.Mesh(new THREE.SphereGeometry(R,96,64),sun?GFX.sun():new THREE.MeshStandardMaterial({map,roughness:p.name==='Earth'?.7:.95,bumpMap:p.size<1.3&&p.name!=='Earth'&&p.name!=='Venus'?map:null,bumpScale:.04}));
mesh.castShadow=mesh.receiveShadow=!sun;
const group=new THREE.Group(),tilt=new THREE.Group();tilt.rotation.z=p.name==='Uranus'?1.7:p.name==='Saturn'?.45:.1;tilt.add(mesh);group.add(tilt);scene.add(group);mesh.userData.i=i;
const air={Venus:'#ffd9a0',Earth:'#4aa8ff',Mars:'#ff8a5c',Jupiter:'#e8c9a0',Saturn:'#f0dcae',Uranus:'#a5f3f5',Neptune:'#5c85ff'}[p.name];if(air)group.add(GFX.atmosphere(R,air));
let clouds=null;if(p.name==='Earth'){clouds=new THREE.Mesh(new THREE.SphereGeometry(R*1.018,96,64),new THREE.MeshStandardMaterial({map:GFX.surface(renderer,'Clouds','#fff'),transparent:true,depthWrite:false}));tilt.add(clouds)}
if(p.name==='Saturn'){const g=new THREE.RingGeometry(R*1.35,R*2.35,128,1),pos=g.attributes.position,uv=g.attributes.uv,c=document.createElement('canvas');c.width=256;c.height=1;const x=c.getContext('2d');
 for(let k=0;k<256;k++){x.fillStyle=`rgba(225,205,165,${k>160&&k<176?.08:.35+hash(k>>2,1,1)*.6})`;x.fillRect(k,0,1,1)}
 for(let k=0;k<pos.count;k++)uv.setXY(k,(Math.hypot(pos.getX(k),pos.getY(k))-R*1.35)/R,.5);
 const ring=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide,emissive:0x332b1c}));ring.rotation.x=-Math.PI/2;ring.receiveShadow=true;tilt.add(ring)}
if(!sun&&!moon){const pts=[];for(let k=0;k<=180;k++){const a=k/180*6.283;pts.push(new THREE.Vector3(Math.cos(a)*p.orbit*D,0,Math.sin(a)*p.orbit*D))}
 paths.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x8296c8,transparent:true,opacity:.28})))}
const label=document.createElement('div');label.className='label';label.textContent=p.name;$('#labels').appendChild(label);
return{p,R,group,mesh,label,clouds,angle:i*2.4}});
const glows=[[17,.9],[28,.4]].map(([s,o])=>{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:radial([[0,'#ffdd88'],[.35,'#ff8a1e99'],[1,'#ff550000']]),blending:THREE.AdditiveBlending,transparent:true,opacity:o,depthWrite:false}));g.scale.setScalar(s*S.sizeScale);g.userData.s=s*S.sizeScale;scene.add(g);return g});
const marker=new THREE.Sprite(new THREE.SpriteMaterial({map:radial([[.9,'#0000'],[.93,'#8fb4ffaa'],[.96,'#0000']]),depthTest:false,transparent:true}));marker.visible=false;scene.add(marker);

let playing=true,speed=S.defaultSpeed,orbitMul=1,layout='orbit',selected=null,follow=null,fly=null,labels=true;
const lineX=i=>i?(8+bodies.slice(1,i).reduce((s,b)=>s+b.R*2+3,0)+bodies[i].R):0;
const mid=lineX(8)/2;
function view(kind='angle'){follow=null;const line=layout==='line',t=new THREE.Vector3(line?mid:0,0,0),fit=Math.max(1,1.4/cam.aspect),d=(line?70:115*D)*fit;
const dir=new THREE.Vector3(...(kind==='top'?[0,1,.001]:kind==='side'||line?[0,.08,1]:[0,.55,.85])).normalize();
fly={pos:dir.multiplyScalar(d).add(t),target:t}}
function focus(i){follow=i;const b=bodies[i];fly={offset:new THREE.Vector3(b.R*3,b.R*2,b.R*5)}}
function select(i){selected=i;$('#about').hidden=true;const el=$('#info');el.hidden=i===null;marker.visible=i!==null;
$$('#chips button').forEach((c,k)=>c.classList.toggle('on',+c.dataset.i===i));if(i===null)return;const p=bodies[i].p;
el.innerHTML=`<h2>${p.name}</h2><p>${p.about}</p><dl>${[[p.name==='Moon'?'Distance':'Distance from the Sun',p.distance],['Diameter',p.diameter],['Orbital period',p.year],['Rotation period',p.day],['Average temperature',p.temp]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><button id="focus" class="on">Focus camera</button> <button id="back">Full system</button>`;
$('#focus').onclick=()=>focus(i);$('#back').onclick=home}
function home(){select(null);$('#about').hidden=true;view()}
P.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`<i style="background:${p.color}"></i>${p.name}`;b.onclick=()=>{select(i);focus(i)};b.dataset.i=i;if(p.name==='Moon')b.style.order=1;else b.style.order=i>3?2:0;$('#chips').appendChild(b)});
const only=(attr,el)=>$$(`[${attr}]`).forEach(b=>b.classList.toggle('on',b===el));
$$('[data-mode]').forEach(b=>b.onclick=()=>{only('data-mode',b);galaxy.visible=b.dataset.mode==='galaxy';dust.visible=!galaxy.visible});
$$('[data-layout]').forEach(b=>b.onclick=()=>{only('data-layout',b);layout=b.dataset.layout;select(null);view()});
$$('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
$$('[data-show]').forEach(b=>b.onclick=()=>{const on=b.classList.toggle('on'),k=b.dataset.show;if(k==='labels')labels=on;if(k==='stars')stars.forEach(s=>s.visible=on)});
$('#play').onclick=e=>{playing=!playing;e.target.textContent=playing?'Pause':'Play'};
$('#speed').value=speed;$('#speed').oninput=e=>speed=+e.target.value;$('#orbit').oninput=e=>orbitMul=+e.target.value;
const zoom=f=>{follow=null;fly={pos:cam.position.clone().sub(ctl.target).multiplyScalar(f).add(ctl.target),target:ctl.target.clone()}};
$('#in').onclick=()=>zoom(.75);$('#out').onclick=()=>zoom(1.33);$('#reset').onclick=home;$('#home').onclick=home;
$('#explore').onclick=()=>{const i=selected===null?3:(selected+1)%P.length;select(i);focus(i)};
$('#aboutBtn').onclick=()=>{const a=$('#about').hidden;select(null);$('#about').hidden=!a};
$('#cinema').onclick=()=>{ctl.autoRotate=document.body.classList.toggle('cinema');ctl.autoRotateSpeed=.5};
$('#full').onclick=e=>{const r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();if(r)r.catch(()=>e.target.textContent='Press F11');else e.target.textContent='Press F11'};
ctl.addEventListener('start',()=>{fly=null});
const ray=new THREE.Raycaster();let down;
renderer.domElement.onpointerdown=e=>down=[e.clientX,e.clientY];
renderer.domElement.onpointerup=e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);const h=ray.intersectObjects(bodies.map(b=>b.mesh))[0];if(h)select(h.object.userData.i)};

const clock=new THREE.Clock(),v=new THREE.Vector3(),last=new THREE.Vector3();let time=0;
cam.position.set(0,150,230);view();
renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05),sim=playing?dt*speed:0,ease=1-Math.exp(-dt*5);time+=sim;
bodies.forEach((b,i)=>{const p=b.p;if(b.clouds)b.clouds.rotation.y+=sim*.75;
 if(p.name==='Moon'){b.angle+=sim*orbitMul*.8;const e=bodies[3].group.position,r=3*S.sizeScale;
  b.group.position.set(e.x+Math.cos(b.angle)*r,e.y+(layout==='line'?r:Math.sin(b.angle)*.3),e.z-(layout==='line'?0:Math.sin(b.angle)*r));b.mesh.rotation.y=b.angle;return}
 if(i){b.angle+=sim*orbitMul*.35*Math.sqrt(88/p.days);
 v.set(layout==='line'?lineX(i):Math.cos(b.angle)*p.orbit*D,0,layout==='line'?0:-Math.sin(b.angle)*p.orbit*D);b.group.position.lerp(v,ease)}
 b.mesh.rotation.y+=sim*Math.sign(p.spin)*.6/Math.sqrt(Math.abs(p.spin))});
bodies[0].mesh.material.uniforms.t.value=time;
glows.forEach((g,i)=>g.scale.setScalar(g.userData.s*(1+Math.sin(time*(2-i*.7))*.05)));
stars.forEach((s,i)=>s.material.opacity=.7+Math.sin(performance.now()*.0012+i*2)*.3);
dust.rotation.y+=sim*.02;paths.visible=$('[data-show=orbits]').classList.contains('on')&&layout==='orbit';
if(layout==='line')dust.visible=false;else dust.visible=!galaxy.visible;
if(follow!==null){const t=bodies[follow].group.position;
 if(fly){ctl.target.lerp(t,ease);cam.position.lerp(v.copy(t).add(fly.offset),ease);if(cam.position.distanceTo(v)<.3){fly=null;ctl.target.copy(t)}}
 else{v.copy(t).sub(last);cam.position.add(v);ctl.target.add(v)}last.copy(t)}
else if(fly){cam.position.lerp(fly.pos,ease);ctl.target.lerp(fly.target,ease);if(cam.position.distanceTo(fly.pos)<.2)fly=null}
ctl.update();renderer.render(scene,cam);
if(selected!==null){marker.position.copy(bodies[selected].group.position);marker.scale.setScalar(bodies[selected].R*(selected===6?5.5:3))}
bodies.forEach(b=>{v.copy(b.group.position);v.y+=b.R*1.3;v.project(cam);const show=labels&&v.z<1;b.label.style.display=show?'':'none';
 if(show){b.label.style.left=(v.x+1)/2*innerWidth+'px';b.label.style.top=(1-v.y)/2*innerHeight+'px'}})});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});ctl.dispose();renderer.dispose()});
window.__test={state:()=>({selected,playing,speed,layout,cam:cam.position.toArray(),a:bodies[3].angle,orbits:paths.visible})};
})();
