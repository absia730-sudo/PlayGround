import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090b1a);
scene.fog = new THREE.FogExp2(0x10142d, 0.012);
const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.1, 260);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;
scene.add(new THREE.HemisphereLight(0xb4dfff, 0x18142e, 1.65));
const keyLight = new THREE.DirectionalLight(0xffe4f5, 3.0); keyLight.position.set(-12,26,11); keyLight.castShadow = true; keyLight.shadow.mapSize.set(1024,1024); scene.add(keyLight);
const fill = new THREE.PointLight(0x42caff, 42, 115); fill.position.set(9,10,-26); scene.add(fill);
const pinkFill = new THREE.PointLight(0xff348e, 34, 95); pinkFill.position.set(-9,5,-48); scene.add(pinkFill);

const mat=(color,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,roughness:.43,metalness:.28,emissive,emissiveIntensity:intensity});
const platformMats=[mat(0x182840,0x06243a,.75),mat(0x201b3b,0x251052,.72),mat(0x18323a,0x07312e,.75),mat(0x30213b,0x3b1030,.74)];
const cyan=mat(0x3ff8eb,0x22eede,2.5), pink=mat(0xff4e9c,0xff187f,2.1), gold=mat(0xffcb75,0xff9d37,1.7), white=mat(0xd7faff,0x74f6ff,1.2);
const boxGeo=new THREE.BoxGeometry(1,1,1), sphereGeo=new THREE.SphereGeometry(1,16,12), torusGeo=new THREE.TorusGeometry(1,.045,8,40);
const platforms=[], targets=[], pickups=[], particles=[], bolts=[];
const tmpVec=new THREE.Vector3();
function cube(parent,geo,material,pos,scale,receive=false){const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=receive;parent.add(m);return m}
function addPlatform(i,x,z,y,w,d){
 const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
 cube(g,boxGeo,platformMats[i%platformMats.length],[0,-.28,0],[w,.56,d],true);
 const edgeMat=[cyan,pink,white,gold][i%4];
 cube(g,boxGeo,edgeMat,[0,.012,-d/2+.09],[w,.055,.11]);
 cube(g,boxGeo,edgeMat,[0,.012,d/2-.09],[w,.055,.11]);
 for(const side of [-1,1])cube(g,boxGeo,edgeMat,[side*(w/2-.07),-.02,0],[.10,.06,d],true);
 // luminous underside ribs and corner pylons
 for(let j=-1;j<=1;j++)cube(g,boxGeo,mat(0x263a53,0x153249,.7),[j*w*.27,-.65,0],[.11,.18,d*.82]);
 for(const side of [-1,1]){const p=cube(g,boxGeo,edgeMat,[side*(w/2-.3),.34,-d/2+.3],[.22,.68,.22]);p.material=white;}
 platforms.push({x,z,y,w,d,index:i,group:g});
 // gate arch at the rear edge of every second runway
 if(i>0&&i%2===0){const arch=new THREE.Group();arch.position.set(x,y+2.6,z+d*.28);scene.add(arch);const tor=cube(arch,torusGeo,edgeMat,[0,0,0],[2.2,2.55,1]);tor.rotation.y=0;tor.castShadow=false;cube(arch,boxGeo,edgeMat,[-2.18,-.9,0],[.1,3.3,.12]);cube(arch,boxGeo,edgeMat,[2.18,-.9,0],[.1,3.3,.12]);}
 if(i>0&&i%3===1){const target=new THREE.Group();target.position.set(x+(i%2?1.1:-1.1),y+2.5,z);scene.add(target);cube(target,sphereGeo,mat(0x141e35,0x501334,1.2),[0,0,0],[.58,.58,.58]);const core=cube(target,sphereGeo,pink,[0,0,0],[.24,.24,.24]);const ring=new THREE.Mesh(torusGeo,cyan);ring.scale.set(.82,.82,.82);target.add(ring);targets.push({group:target,base:target.position.clone(),phase:i,hit:0,core});}
 if(i>0){const orb=cube(scene,sphereGeo,gold,[x+(i%2?-.8:.8),y+1.15,z],[.22,.22,.22]);pickups.push({mesh:orb,baseY:y+1.15,got:false});}
}
const course=[
 [0,4,0,7.5,11],[-.5,-7,0,6.4,7],[1.6,-16,.4,6,7],[2,-25,0,6.5,7],[.1,-34,.7,6.2,7],[-1.7,-43,.2,6.4,7],[-.5,-52,0,6.1,7],[1.5,-61,.5,6.8,7],[.4,-70,0,8,9]
];
course.forEach((p,i)=>addPlatform(i,...p));
// A distant electric skyline, suspended in layered indigo haze.
const skylineMats=[mat(0x121a38,0x171945,.5),mat(0x182340,0x0b2744,.55),mat(0x251736,0x311139,.48)];
for(let i=0;i<90;i++){
 const side=i%2?1:-1, z=8-(i*5.1), x=side*(15+((i*17)%22)), h=3+((i*29)%18), w=1.8+((i*13)%4);
 const b=cube(scene,boxGeo,skylineMats[i%3],[x,h/2-1,z],[w,h,2+((i*7)%4)]);
 b.castShadow=false;b.receiveShadow=false;
 if(i%3===0){const strip=cube(scene,boxGeo,i%2?pink:cyan,[x,h*.35-1,z-1.02],[.045,h*.64,.03]);strip.castShadow=false;}
}
// sky flecks and a far, soft moon
const starGeo=new THREE.BufferGeometry(),starPositions=[];
for(let i=0;i<460;i++)starPositions.push((Math.random()-.5)*150,Math.random()*52+2,-Math.random()*155-12);
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xb9d7ff,size:.11,transparent:true,opacity:.8}));scene.add(stars);
const moon=cube(scene,sphereGeo,mat(0x829afc,0x354fa7,.8),[-28,31,-105],[8,8,8]);moon.material.transparent=true;moon.material.opacity=.78;moon.castShadow=false;

// First-person repulsor, built as a compact, glowing hard-surface arm cannon.
const gun=new THREE.Group();camera.add(gun);scene.add(camera);
cube(gun,boxGeo,mat(0x111827,0x071622,.7),[.38,-.34,-.72],[.28,.25,.62]);
cube(gun,boxGeo,mat(0x29394b,0x122c39,.8),[.39,-.28,-.93],[.39,.23,.48]);
cube(gun,boxGeo,cyan,[.39,-.24,-1.18],[.27,.08,.09]);
cube(gun,boxGeo,mat(0x182538),[.43,-.48,-.64],[.19,.27,.2]);
cube(gun,boxGeo,pink,[.35,-.22,-.92],[.055,.09,.35]);
const gunRing=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,8,24),cyan);gunRing.position.set(.39,-.31,-1.22);gun.add(gunRing);
const muzzleLight=new THREE.PointLight(0x4bfff0,0,5);muzzleLight.position.set(.39,-.3,-1.2);gun.add(muzzleLight);

const player={x:0,y:0,z:4.5,vx:0,vy:0,vz:0,yaw:0,pitch:-.04,onGround:true,jumps:0,dash:0,dashCooldown:0,landed:0};
let active=false,finished=false,elapsed=0,last=performance.now(),shotCooldown=0,fireHeld=false,jumpQueued=false,dashQueued=false,charge=1,kills=0,runStart=0,checkpointIndex=0,respawnAt=0;
const input={forward:false,back:false,left:false,right:false};
const ui={start:document.querySelector('#startScreen'),finish:document.querySelector('#finishScreen'),distance:document.querySelector('#distance'),progress:document.querySelector('#progress'),checkpoint:document.querySelector('#checkpoint'),speed:document.querySelector('#speed'),charge:document.querySelector('#charge'),time:document.querySelector('#time'),message:document.querySelector('#message'),mobile:document.querySelector('#mobileControls')};
function startGame(){if(finished){resetRun();}active=true;runStart=performance.now();ui.start.classList.add('hidden');ui.finish.classList.add('hidden');ui.mobile.style.display='block';showMessage('MAKE THE LEAP');setTimeout(()=>ui.mobile.style.display='',700);}
function resetRun(){player.x=0;player.y=0;player.z=4.5;player.vx=player.vy=player.vz=0;player.yaw=0;player.pitch=-.04;player.onGround=true;player.jumps=0;player.dashCooldown=0;checkpointIndex=0;elapsed=0;kills=0;finished=false;targets.forEach(t=>{t.group.visible=true;t.hit=0});pickups.forEach(p=>{p.got=false;p.mesh.visible=true});}
function showMessage(text){ui.message.textContent=text;ui.message.classList.add('show');clearTimeout(showMessage.t);showMessage.t=setTimeout(()=>ui.message.classList.remove('show'),1050);}
document.querySelector('#startBtn').addEventListener('click',startGame);document.querySelector('#againBtn').addEventListener('click',startGame);

const audioCtx=window.AudioContext?new AudioContext():null;let soundOn=true;
function tone(freq,duration,type='sine',vol=.035){if(!soundOn||!audioCtx)return;if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.48),audioCtx.currentTime+duration);g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}
document.querySelector('#soundBtn').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.style.opacity=soundOn?'1':'.45';if(soundOn)tone(480,.09)});

function makeBurst(pos,color,count=12){for(let i=0;i<count;i++){const mesh=new THREE.Mesh(sphereGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));mesh.scale.setScalar(.035+Math.random()*.07);mesh.position.copy(pos);scene.add(mesh);particles.push({mesh,vel:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*5),life:.45+Math.random()*.4});}}
function shoot(){if(!active||shotCooldown>0)return;shotCooldown=.19;charge=Math.max(0,charge-.16);muzzleLight.intensity=9;gun.position.z=.09;gunRing.scale.setScalar(1.18);tone(190,.16,'sawtooth',.023);
 const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion).normalize();const start=camera.position.clone().addScaledVector(dir,.8).add(new THREE.Vector3(.12,-.12,0));
 const mesh=new THREE.Mesh(sphereGeo,new THREE.MeshBasicMaterial({color:0x6ffff5}));mesh.scale.setScalar(.105);mesh.position.copy(start);scene.add(mesh);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.14,.018,6,18),pink);halo.position.copy(start);halo.quaternion.copy(camera.quaternion);scene.add(halo);bolts.push({mesh,halo,vel:dir.multiplyScalar(48),life:1.6});
 // direct-fire hit check keeps the repulsor satisfying at mobile frame rates
 let nearest=null,dist=3.1;for(const t of targets){if(!t.group.visible)continue;const to=t.group.position.clone().sub(camera.position),along=to.dot(dir);if(along>0&&along<36){const d=to.addScaledVector(dir,-along).length();if(d<dist){dist=d;nearest=t;}}}
 if(nearest){nearest.hit++;makeBurst(nearest.group.position,0xff55ae,18);tone(620,.22,'triangle',.045);if(nearest.hit>=2){nearest.group.visible=false;kills++;showMessage('DRONE DISABLED +100');}}
}
function jump(){if(!active)return;if(player.onGround||player.jumps<2){player.vy=player.onGround?8.9:7.25;player.onGround=false;player.jumps++;tone(player.jumps===1?330:520,.13,'triangle',.035);if(player.jumps===2)showMessage('DOUBLE JUMP');jumpQueued=false;}}
function dash(){if(!active||player.dashCooldown>0)return;player.dash=.24;player.dashCooldown=1.35;charge=Math.max(0,charge-.08);const f=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw)),r=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));let dx=(input.right?1:0)-(input.left?1:0),dz=(input.back?1:0)-(input.forward?1:0);if(stick.active){dx=stick.x;dz=-stick.y;}let direction=f.multiplyScalar(1-dz).add(r.multiplyScalar(dx));if(direction.length()<.2)direction=f;direction.normalize();player.vx=direction.x*18;player.vz=direction.z*18;player.vy=Math.max(player.vy,1.4);tone(115,.24,'sawtooth',.045);showMessage('REPULSOR DASH');dashQueued=false;}

addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyW'||e.code==='ArrowUp')input.forward=true;if(e.code==='KeyS'||e.code==='ArrowDown')input.back=true;if(e.code==='KeyA'||e.code==='ArrowLeft')input.left=true;if(e.code==='KeyD'||e.code==='ArrowRight')input.right=true;if(e.code==='Space'&&!e.repeat)jumpQueued=true;if(e.code==='ShiftLeft'||e.code==='ShiftRight')dashQueued=true;if(e.code==='KeyE')fireHeld=true;});
addEventListener('keyup',e=>{if(e.code==='KeyW'||e.code==='ArrowUp')input.forward=false;if(e.code==='KeyS'||e.code==='ArrowDown')input.back=false;if(e.code==='KeyA'||e.code==='ArrowLeft')input.left=false;if(e.code==='KeyD'||e.code==='ArrowRight')input.right=false;if(e.code==='KeyE')fireHeld=false;});
canvas.addEventListener('click',()=>{if(active&&matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&active){player.yaw-=e.movementX*.0022;player.pitch=THREE.MathUtils.clamp(player.pitch-e.movementY*.0018,-1.15,.72);}});
canvas.addEventListener('mousedown',e=>{if(e.button===0&&active)fireHeld=true});addEventListener('mouseup',()=>fireHeld=false);
const stick={active:false,id:null,x:0,y:0};const stickZone=document.querySelector('#stickZone'),knob=document.querySelector('#stickKnob');
stickZone.addEventListener('pointerdown',e=>{stick.active=true;stick.id=e.pointerId;stickZone.setPointerCapture(e.pointerId);moveStick(e);});
stickZone.addEventListener('pointermove',e=>{if(stick.active&&e.pointerId===stick.id)moveStick(e)});
function moveStick(e){const r=stickZone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=31,l=Math.hypot(dx,dy);if(l>max){dx*=max/l;dy*=max/l;}stick.x=dx/max;stick.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;}
function releaseStick(){stick.active=false;stick.x=stick.y=0;knob.style.transform='translate(0,0)';}
stickZone.addEventListener('pointerup',releaseStick);stickZone.addEventListener('pointercancel',releaseStick);
let lookPointer=null,lookX=0,lookY=0;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.clientX>innerWidth*.38){lookPointer=e.pointerId;lookX=e.clientX;lookY=e.clientY;canvas.setPointerCapture(e.pointerId);}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===lookPointer){player.yaw-=(e.clientX-lookX)*.004;player.pitch=THREE.MathUtils.clamp(player.pitch-(e.clientY-lookY)*.003,-1.15,.72);lookX=e.clientX;lookY=e.clientY;}});
canvas.addEventListener('pointerup',e=>{if(e.pointerId===lookPointer)lookPointer=null});
function bindHold(id,down,up){const el=document.querySelector(id);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);down()});el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
bindHold('#fireBtn',()=>fireHeld=true,()=>fireHeld=false);bindHold('#jumpBtn',()=>jumpQueued=true,()=>{});bindHold('#dashBtn',()=>dashQueued=true,()=>{});

function respawn(){const p=platforms[checkpointIndex];player.x=p.x;player.z=p.z+p.d*.22;player.y=p.y;player.vx=player.vy=player.vz=0;player.onGround=true;player.jumps=0;player.yaw=0;showMessage('CHECKPOINT RESTORED');}
function finishRun(){active=false;finished=true;ui.mobile.style.display='none';ui.finish.classList.remove('hidden');document.querySelector('#finishStats').textContent=`${ui.time.textContent}  /  ${kills} DRONES DISABLED  /  RUN COMPLETE`;tone(660,.5,'triangle',.05);setTimeout(()=>tone(880,.7,'triangle',.05),180);}
function update(dt,now){
 elapsed=active?(now-runStart)/1000:elapsed;
 const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw)),right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
 let f=(input.forward?1:0)-(input.back?1:0),s=(input.right?1:0)-(input.left?1:0);if(stick.active){s=stick.x;f=-stick.y;}
 const len=Math.hypot(f,s);if(len>1){f/=len;s/=len;}
 const speed=player.dash>0?18:(player.onGround?8.3:7.5),wantX=(forward.x*f+right.x*s)*speed,wantZ=(forward.z*f+right.z*s)*speed;
 if(player.dash<=0){player.vx=THREE.MathUtils.damp(player.vx,wantX,player.onGround?12:3.6,dt);player.vz=THREE.MathUtils.damp(player.vz,wantZ,player.onGround?12:3.6,dt);} else player.dash=Math.max(0,player.dash-dt);
 if(jumpQueued)jump();if(dashQueued)dash();
 player.dashCooldown=Math.max(0,player.dashCooldown-dt);shotCooldown=Math.max(0,shotCooldown-dt);charge=Math.min(1,charge+dt*.045);muzzleLight.intensity=Math.max(0,muzzleLight.intensity-dt*36);gun.position.z=THREE.MathUtils.damp(gun.position.z,0,17,dt);gunRing.scale.lerp(new THREE.Vector3(1,1,1),Math.min(1,dt*12));
 const oldY=player.y;player.vy-=22*dt;player.x+=player.vx*dt;player.z+=player.vz*dt;player.y+=player.vy*dt;player.onGround=false;
 for(const p of platforms){if(player.vy<=0&&oldY>=p.y-.03&&player.y<=p.y+.04&&Math.abs(player.x-p.x)<p.w/2-.27&&player.z<p.z+p.d/2-.1&&player.z>p.z-p.d/2+.1){player.y=p.y;player.vy=0;player.onGround=true;player.jumps=0;if(player.landed!==p.index){player.landed=p.index;tone(115,.08,'triangle',.018);if(p.index%2===0&&p.index>0){checkpointIndex=p.index;showMessage('CHECKPOINT // '+String(p.index+1).padStart(2,'0'));}}}}
 if(player.y < -12){respawn();}
 // Avoid wandering forever; the course is a forward-flowing race.
 player.x=THREE.MathUtils.clamp(player.x,-12,12);
 const playerPos=new THREE.Vector3(player.x,player.y+1.58,player.z);camera.position.copy(playerPos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
 gun.position.y=-.02+Math.sin(now*.003)*.006;gun.position.x=Math.sin(now*.0012)*.006;
 if(fireHeld)shoot();
 for(const t of targets){if(t.group.visible){t.group.position.y=t.base.y+Math.sin(now*.002+t.phase)*.34;t.group.position.x=t.base.x+Math.sin(now*.0014+t.phase)*.3;t.group.rotation.y=now*.0007;}}
 for(const p of pickups){if(!p.got){p.mesh.rotation.y+=dt*1.7;p.mesh.position.y=p.baseY+Math.sin(now*.002+p.baseY)*.13;if(p.mesh.position.distanceTo(playerPos)<1.3){p.got=true;p.mesh.visible=false;charge=Math.min(1,charge+.35);tone(760,.18,'sine',.035);showMessage('CHARGE +35%');}}}
 for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.mesh.position.addScaledVector(b.vel,dt);b.halo.position.copy(b.mesh.position);b.life-=dt;if(b.life<=0){scene.remove(b.mesh,b.halo);bolts.splice(i,1);}}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.mesh.position.addScaledVector(p.vel,dt);p.vel.y-=5*dt;p.life-=dt;p.mesh.material.opacity=Math.max(0,p.life*1.4);if(p.life<=0){scene.remove(p.mesh);p.mesh.material.dispose();particles.splice(i,1);}}
 const distance=Math.max(0,Math.floor(4.5-player.z));ui.distance.textContent=String(distance).padStart(3,'0');ui.progress.style.width=Math.min(100,distance/75*100)+'%';ui.checkpoint.textContent=String(checkpointIndex+1).padStart(2,'0')+' / 08';ui.speed.textContent=Math.round(Math.hypot(player.vx,player.vz)*3.6);ui.charge.style.width=Math.round(charge*100)+'%';ui.time.textContent=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;
 if(active&&player.z< -75)finishRun();
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(active)update(dt,now);else if(!finished){camera.position.set(Math.sin(now*.0002)*.2,2.4+Math.sin(now*.0007)*.09,9.5);camera.rotation.set(-.12,Math.sin(now*.0002)*-.045,0,'YXZ');gun.visible=false;}if(active)gun.visible=true;stars.rotation.y=Math.sin(now*.00004)*.03;renderer.render(scene,camera);}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);});
