import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $=id=>document.getElementById(id);
const state={gold:500,crystals:50,energy:20,level:1,xp:0,island:1,score:0,selected:[],gems:[1,0,1,0,2,0,1,0,0,0,2,0,0,1,0,0],heroes:['Astra'],questClaimed:false,world:0,lang:'en'};
const saveKey='gem-empire-true3d-v1';
try{const s=JSON.parse(localStorage.getItem(saveKey)||'null');if(s)Object.assign(state,s)}catch{}
const translations={
en:{realm:'YOUR REALM',lordLevel:'LORD LEVEL',islandLevel:'ISLAND LEVEL',power:'EMPIRE POWER',upgrade:'UPGRADE ISLAND',worlds:'EXPLORE WORLDS',forge:'THE GEM FORGE',mergeGems:'Merge Gems',mergeHelp:'Select two gems of the same tier to fuse them into a stronger gem.',spawn:'SPAWN GEM',sell:'SELL SELECTED',heroes:'HEROES',champions:'Your Champions',unlockHero:'UNLOCK HERO',dailyQuest:'DAILY QUEST',quest:'Forge a Tier 3 gem',claim:'CLAIM 100 🪙',dragHint:'Drag to rotate the realm • Scroll to zoom',empty:'EMPTY',needEnergy:'Not enough energy',full:'Board is full',match:'Choose two gems of the same tier',merged:'Fusion complete!',upgraded:'Island upgraded!',unlocked:'Hero recruited!',needGold:'Not enough gold',needCrystal:'Not enough crystals',claimed:'Quest reward claimed',world:'World',worldNames:['Emerald Haven','Frostfall Reach','Ember Crown'],nextWorld:'World unlocked!'},
ar:{realm:'مملكتك',lordLevel:'مستوى الحاكم',islandLevel:'مستوى الجزيرة',power:'قوة الإمبراطورية',upgrade:'تطوير الجزيرة',worlds:'استكشاف العوالم',forge:'مسبك الجواهر',mergeGems:'دمج الجواهر',mergeHelp:'اختر جوهرتين من المستوى نفسه لدمجهما في جوهرة أقوى.',spawn:'استدعاء جوهرة',sell:'بيع المحدد',heroes:'الأبطال',champions:'أبطالك',unlockHero:'فتح بطل',dailyQuest:'المهمة اليومية',quest:'اصنع جوهرة من المستوى 3',claim:'استلم 100 ذهب',dragHint:'اسحب لتدوير المملكة • مرر للتقريب',empty:'فارغ',needEnergy:'الطاقة غير كافية',full:'اللوحة ممتلئة',match:'اختر جوهرتين من المستوى نفسه',merged:'اكتمل الدمج!',upgraded:'تم تطوير الجزيرة!',unlocked:'تم تجنيد البطل!',needGold:'الذهب غير كافٍ',needCrystal:'البلورات غير كافية',claimed:'تم استلام مكافأة المهمة',world:'العالم',worldNames:['ملاذ الزمرد','مملكة الصقيع','تاج الجمر'],nextWorld:'تم فتح عالم جديد!'}
};
const t=k=>translations[state.lang][k]??k;
let scene,camera,renderer,controls,clock,worldGroup,gemMeshes=[],islandMat;
const gemColors=[0x55e8ff,0x4387ff,0xa46bff,0xff5ea9,0xffa34d,0x68f29c,0xffe36b,0xffffff];
function init3D(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x071329);scene.fog=new THREE.FogExp2(0x071329,.025);
 camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(10,12,16);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('game').appendChild(renderer.domElement);
 controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.4,0);controls.enableDamping=true;controls.minDistance=9;controls.maxDistance=27;controls.maxPolarAngle=Math.PI*.48;
 clock=new THREE.Clock();scene.add(new THREE.HemisphereLight(0x9bcaff,0x1b2840,2.1));
 const sun=new THREE.DirectionalLight(0xffe5c0,3.2);sun.position.set(8,15,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
 worldGroup=new THREE.Group();scene.add(worldGroup);buildIsland();buildBoard();buildHeroModels();animate();window.addEventListener('resize',onResize);
}
function mat(color,rough=.65,metal=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal})}
function addMesh(parent,geo,material,pos,scale){const m=new THREE.Mesh(geo,material);m.position.set(...pos);if(scale)m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function buildIsland(){
 const ocean=addMesh(worldGroup,new THREE.CylinderGeometry(11,12,1.4,64),mat(0x123f68,.32,.2),[0,-1.4,0]);ocean.scale.z=.78;
 const land=addMesh(worldGroup,new THREE.CylinderGeometry(7.3,8.1,1.25,64),mat(state.world===1?0x9bb7d0:state.world===2?0x9d4c32:0x3e9c62),[0,-.35,0]);land.scale.z=.75;
 const grass=addMesh(worldGroup,new THREE.CylinderGeometry(6.8,7.2,.28,64),mat(state.world===1?0xc7e9f2:state.world===2?0xd87942:0x78c86c),[0,.36,0]);grass.scale.z=.75;
 const mountain=addMesh(worldGroup,new THREE.ConeGeometry(2.5,4.8,7),mat(state.world===1?0xe3f6ff:state.world===2?0x6b3329:0x427c65),[-3,2.4,-2.6]);mountain.rotation.z=.08;
 for(let i=0;i<9;i++){let a=i*Math.PI*2/9;let x=Math.cos(a)*5.5,z=Math.sin(a)*4.1;const crystal=addMesh(worldGroup,new THREE.OctahedronGeometry(.55+i%3*.13),new THREE.MeshStandardMaterial({color:gemColors[i%8],emissive:gemColors[i%8],emissiveIntensity:.35,metalness:.35,roughness:.2}),[x,1,z]);crystal.rotation.y=a}
 const ring=addMesh(worldGroup,new THREE.TorusGeometry(7.9,.08,8,90),mat(0x6feaff,.25,.7),[0,.48,0]);ring.rotation.x=Math.PI/2;
}
function buildBoard(){
 const board=new THREE.Group();board.position.set(0,.65,1.2);worldGroup.add(board);
 const base=addMesh(board,new THREE.BoxGeometry(7.8,.35,5.3),mat(0x152d4b,.35,.25),[0,0,0]);base.material=mat(0x152d4b,.35,.25);
 const edge=addMesh(board,new THREE.BoxGeometry(8,.12,5.5),mat(0x4ec9ef,.3,.5),[0,-.19,0]);edge.material=mat(0x4ec9ef,.3,.5);
 worldGroup.userData.board=board;
 for(let i=0;i<16;i++){let x=(i%4-1.5)*1.75,z=(Math.floor(i/4)-1.5)*1.18;addMesh(board,new THREE.BoxGeometry(1.58,.12,1.03),mat(0x244564,.55),[x,.24,z])}
}
function buildHeroModels(){
 const group=new THREE.Group();group.position.set(-4.4,.55,1.2);worldGroup.add(group);
 const body=addMesh(group,new THREE.CapsuleGeometry(.36,.85,5,10),mat(0xe4ad55,.4,.25),[0,.8,0]);
 addMesh(group,new THREE.SphereGeometry(.27,20,16),mat(0xf4d3a4),[0,1.52,0]);
 addMesh(group,new THREE.ConeGeometry(.18,.55,8),mat(0x53d7ef,.25,.3),[.0,2.03,0]);
 addMesh(group,new THREE.BoxGeometry(.95,.12,.18),mat(0x8feaff,.2,.5),[.62,1.05,0]);
 group.userData.body=body;worldGroup.userData.hero=group;
}
function createGem(level,index){
 const board=worldGroup.userData.board;const x=(index%4-1.5)*1.75,z=(Math.floor(index/4)-1.5)*1.18;
 const group=new THREE.Group();group.position.set(x,.52,z);board.add(group);
 const color=gemColors[Math.min(level-1,7)];const crystal=addMesh(group,new THREE.IcosahedronGeometry(.38+level*.035,1),new THREE.MeshPhysicalMaterial({color,emissive:color,emissiveIntensity:.22,metalness:.42,roughness:.12,clearcoat:1,clearcoatRoughness:.08}),[0,.45,0]);crystal.rotation.y=.3;
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.48+level*.025,.025,8,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.7}));halo.rotation.x=Math.PI/2;halo.position.y=.12;group.add(halo);
 group.userData={index,level,crystal,halo};gemMeshes.push(group);
}
function renderGems(){for(const m of gemMeshes)m.parent?.remove(m);gemMeshes=[];state.gems.forEach((lv,i)=>{if(lv>0)createGem(lv,i)});renderGrid()}
function renderGrid(){const grid=$('gemGrid');grid.innerHTML='';state.gems.forEach((lv,i)=>{const b=document.createElement('button');b.className='gem-cell'+(state.selected.includes(i)?' selected':'');b.innerHTML=lv?`<span class="diamond" style="color:#${gemColors[Math.min(lv-1,7)].toString(16).padStart(6,'0')}">◆</span><b>T${lv}</b>`:`<small>${t('empty')}</small>`;b.addEventListener('click',()=>selectGem(i));grid.appendChild(b)})}
function selectGem(i){if(!state.gems[i])return;if(state.selected.includes(i)){state.selected=state.selected.filter(x=>x!==i)}else if(state.selected.length<2)state.selected.push(i);if(state.selected.length===2){const [a,b]=state.selected;if(state.gems[a]===state.gems[b]){let level=Math.min(8,state.gems[a]+1);state.gems[a]=level;state.gems[b]=0;let reward=15*level*state.island;state.gold+=reward;state.xp+=25*level;state.score+=reward;toast(`${t('merged')} +${reward} 🪙`);if(level>=3)updateQuest()}else toast(t('match'));state.selected=[];levelUp();save();renderGems();updateUI()}else renderGrid()}
function spawnGem(){if(state.energy<1){toast(t('needEnergy'));return}let i=state.gems.indexOf(0);if(i<0){toast(t('full'));return}state.energy--;state.gems[i]=Math.random()<.12?2:1;renderGems();updateUI();save()}
function upgrade(){let cost=200*state.island;if(state.gold<cost){toast(t('needGold'));return}state.gold-=cost;state.island++;toast(t('upgraded'));updateUI();save()}
function unlockHero(){const list=[['Bram','🛡️'],['Lyra','🏹'],['Orion','⚔️'],['Nyx','🔮']];let next=list.find(h=>!state.heroes.includes(h[0]));if(!next)return toast('All champions recruited');if(state.crystals<20){toast(t('needCrystal'));return}state.crystals-=20;state.heroes.push(next[0]);toast(`${t('unlocked')} ${next[0]}`);updateHeroes();updateUI();save()}
function sellSelected(){if(!state.selected.length)return;let total=0;state.selected.forEach(i=>{total+=state.gems[i]*8;state.gems[i]=0});state.gold+=total;state.selected=[];renderGems();updateUI();save();toast(`+${total} 🪙`)}
function updateQuest(){ $('questBar').style.width='100%';$('questProgress').textContent='1 / 1'}
function claimQuest(){if(state.questClaimed)return toast(t('claimed'));if(!state.gems.some(v=>v>=3))return toast(t('quest'));state.questClaimed=true;state.gold+=100;toast(t('claimed'));updateUI();save()}
function levelUp(){while(state.xp>=state.level*100){state.xp-=state.level*100;state.level++;state.crystals+=5}}
function upgradeWorld(){state.world=(state.world+1)%3;worldGroup.clear();gemMeshes=[];buildIsland();buildBoard();buildHeroModels();renderGems();$('worldName').textContent=translations[state.lang].worldNames[state.world];toast(t('nextWorld'));save()}
function updateHeroes(){const list=$('heroList');list.innerHTML='';const icons={Astra:'🧙',Bram:'🛡️',Lyra:'🏹',Orion:'⚔️',Nyx:'🔮'};state.heroes.forEach((name,i)=>{let d=document.createElement('div');d.className='hero';d.innerHTML=`<div class="avatar">${icons[name]||'🧝'}</div><b>${name}</b><small>${i===0?'ARCHMAGE':'CHAMPION'}</small>`;list.appendChild(d)})}
function updateUI(){ $('gold').textContent=state.gold;$('crystals').textContent=state.crystals;$('energy').textContent=state.energy+'/20';$('playerLevel').textContent=state.level;$('islandLevel').textContent=state.island;$('power').textContent=120+state.score+state.heroes.length*75;$('upgradeCost').textContent=200*state.island+' 🪙';$('xpBar').style.width=Math.min(100,state.xp/(state.level*100)*100)+'%';$('questText').textContent=t('quest');$('claim').textContent=state.questClaimed?t('claimed'):t('claim');$('claim').disabled=state.questClaimed;updateHeroes();applyLanguage()}
function applyLanguage(){document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';document.querySelectorAll('[data-i18n]').forEach(el=>{let k=el.dataset.i18n;el.textContent=t(k)});$('lang').textContent=state.lang==='en'?'عربي':'English';$('worldName').textContent=translations[state.lang].worldNames[state.world]}
function save(){localStorage.setItem(saveKey,JSON.stringify(state))}
function toast(msg){$('toast').textContent=msg}
function onResize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
function animate(){requestAnimationFrame(animate);let dt=clock.getDelta();controls.update();gemMeshes.forEach((m,i)=>{m.position.y=.52+Math.sin(clock.elapsedTime*2+i)*.045;m.rotation.y+=dt*.45;m.userData.crystal.rotation.y+=dt*.7});if(worldGroup.userData.hero)worldGroup.userData.hero.rotation.y=Math.sin(clock.elapsedTime*.5)*.12;renderer.render(scene,camera)}
$('spawn').addEventListener('click',spawnGem);$('upgrade').addEventListener('click',upgrade);$('heroUnlock').addEventListener('click',unlockHero);$('sell').addEventListener('click',sellSelected);$('claim').addEventListener('click',claimQuest);$('worlds').addEventListener('click',upgradeWorld);$('lang').addEventListener('click',()=>{state.lang=state.lang==='en'?'ar':'en';applyLanguage();save()});
init3D();renderGems();updateUI();if(state.gems.every(v=>!v)){state.gems=[1,0,1,0,2,0,1,0,0,0,2,0,0,1,0,0];renderGems()}
