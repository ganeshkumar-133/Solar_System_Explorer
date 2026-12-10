// GPU-generated graphics: surfaces, Sun, atmospheres, deep space, asteroids.
window.GFX=(()=>{
const N=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}`;
const VS=`varying vec2 vUv;varying vec3 vP,vN,vV;void main(){vUv=uv;vP=normalize(position);vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`;
const shader=(body,uniforms={},extra={})=>new THREE.ShaderMaterial({vertexShader:VS,uniforms,fragmentShader:'varying vec2 vUv;varying vec3 vP,vN,vV;uniform vec3 col;uniform float t,type,k;'+N+'void main(){'+body+'}',...extra});
function surface(renderer,name,color){
 const type={Earth:1,Clouds:2,Jupiter:3,Saturn:3,Uranus:4,Neptune:4,Venus:5}[name]||0;
 const mat=shader(`float lat=(vUv.y-.5)*3.14159,lon=vUv.x*6.28318;vec3 p=vec3(-cos(lon)*cos(lat),sin(lat),sin(lon)*cos(lat)),c;float a=1.,f=fbm(p*3.);
 if(type<.5){c=col*(.45+f*.9+(fbm(p*14.)-.5)*.5);for(float s=5.;s<30.;s*=2.2){float d=n(p*s+7.);c*=1.-.3*smoothstep(.72,.8,d);c+=.18*smoothstep(.69,.72,d)*(1.-smoothstep(.72,.74,d));}}
 else if(type<1.5){float e=fbm(p*2.2+fbm(p*4.)*.8);vec3 sea=mix(vec3(.01,.07,.22),vec3(.03,.3,.5),smoothstep(.4,.52,e));
  vec3 land=mix(vec3(.07,.28,.08),vec3(.55,.43,.22),smoothstep(.45,.65,fbm(p*5.+3.)));land=mix(land,vec3(.4,.34,.28),smoothstep(.62,.72,e));
  c=mix(sea,land,smoothstep(.515,.525,e));c=mix(c,vec3(.93,.96,1.),smoothstep(.86,.92,abs(p.y)+f*.08));}
 else if(type<2.5){c=vec3(1);a=smoothstep(.48,.72,fbm(p*vec3(3,7,3)+fbm(p*5.)*1.6))*.85;}
 else if(type<3.5){float w=p.y+(fbm(p*vec3(4,12,4))-.5)*.16;float b=sin(w*22.)*.5+sin(w*47.)*.25;c=col*(.9+b*.35);c=mix(c,vec3(.95,.9,.8),smoothstep(.2,.7,b)*.4);
  if(k>.5){float d=length((p-normalize(vec3(.9,-.36,.2)))*vec3(1,2.2,1));c=mix(vec3(.7,.25,.12)*(.8+fbm(p*30.)*.5),c,smoothstep(.18,.34,d));}}
 else if(type<4.5){c=col*(.92+.1*sin(p.y*11.+f*3.))+smoothstep(.62,.8,fbm(p*vec3(3,14,3)))*.18;}
 else{c=col*(.7+fbm(p*vec3(2,6,2)+fbm(p*4.)*2.)*.6);}
 gl_FragColor=vec4(c,a);`,{col:{value:new THREE.Color(color)},type:{value:type},k:{value:name==='Jupiter'?1:0}});
 const rt=new THREE.WebGLRenderTarget(2048,1024,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 const s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;
 mat.vertexShader='varying vec2 vUv;varying vec3 vP,vN,vV;void main(){vUv=uv;gl_Position=vec4(position,1.);}';
 s.add(q);renderer.setRenderTarget(rt);renderer.render(s,new THREE.Camera());renderer.setRenderTarget(null);q.geometry.dispose();mat.dispose();
 rt.texture.anisotropy=4;return rt.texture}
const sun=()=>shader(`vec3 p=vP*4.;float a=fbm(p+t*.12),b=fbm(p*4.-t*.25+a*2.);float v=a*.6+b*.7;
 vec3 c=mix(vec3(.75,.12,0),vec3(1,.55,.05),smoothstep(.35,.65,v));c=mix(c,vec3(1,.95,.7),smoothstep(.65,.95,v));
 float r=1.-abs(dot(normalize(vN),normalize(vV)));c+=vec3(1,.45,.1)*pow(r,2.);gl_FragColor=vec4(c,1);`,{t:{value:0}});
// Rim glow that is brightest on the side facing the Sun (world origin)
function atmosphere(R,color){const m=shader(`float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.);vec3 s=normalize((viewMatrix*vec4(0,0,0,1)).xyz+vV);
 gl_FragColor=vec4(col,f*(.2+.8*smoothstep(-.3,.6,dot(normalize(vN),s))));`,{col:{value:new THREE.Color(color)}},{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 return new THREE.Mesh(new THREE.SphereGeometry(R*1.07,48,32),m)}
// Nebulae and Milky Way, rendered once into a cube map so it costs nothing per frame
function space(renderer){const rt=new THREE.WebGLCubeRenderTarget(1024),s=new THREE.Scene();
 const m=shader(`vec3 d=normalize(vP);float band=exp(-pow(dot(d,normalize(vec3(.3,1,.45)))*3.5,2.));float a=fbm(d*3.+fbm(d*6.)),b=fbm(d*5.+11.);
 vec3 c=vec3(.004,.006,.018);c+=vec3(.13,.15,.27)*band*smoothstep(.25,.8,a);c+=vec3(.2,.12,.09)*pow(band,3.)*smoothstep(.4,.75,b);
 c*=1.-.6*band*smoothstep(.5,.7,fbm(d*9.+4.));c+=vec3(.12,.02,.14)*smoothstep(.55,.85,fbm(d*2.+5.))*.7;c+=vec3(0,.07,.12)*smoothstep(.58,.85,fbm(d*2.5+20.));
 c+=step(.994-band*.012,h(floor(d*420.)))*h(floor(d*420.)+3.)*.7;gl_FragColor=vec4(c,1);`,{},{side:THREE.BackSide});
 s.add(new THREE.Mesh(new THREE.SphereGeometry(10,64,32),m));new THREE.CubeCamera(.1,100,rt).update(renderer,s);return rt.texture}
function asteroids(D){const g=new THREE.IcosahedronGeometry(1,0),m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0x8d8174,flatShading:true}),1400),o=new THREE.Object3D();
 for(let i=0;i<m.count;i++){const a=Math.random()*6.283,r=(26.5+Math.random()*4)*D;o.position.set(Math.cos(a)*r,(Math.random()-.5)*.9,Math.sin(a)*r);o.rotation.set(a,r,i);o.scale.setScalar(.04+Math.random()**4*.22);o.updateMatrix();m.setMatrixAt(i,o.matrix)}return m}
return{surface,sun,atmosphere,space,asteroids}})();
