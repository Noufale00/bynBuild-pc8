(()=>{
const $=id=>document.getElementById(id);
const EMOJI=["","🔹","🔷","💎","💠","👑","🌟","🔮","🌈"];
const defaultState={gold:250,crystals:30,energy:20,island:1,board:[1,0,1,0,2,0,1,0,0,0,0,2,0,0,0,0,0,0,1,0,0,0,0,0,0],heroes:["guardian"],quests:{merge:0,upgrade:0,expedition:0},claimed:{},lastDaily:"",selected:null,expReady:true,expStarted:0,language:"en"};
let s;
try{s={...defaultState,...JSON.parse(localStorage.getItem("gemEmpireSave")||"{}")}}catch{s={...defaultState}}
const translations={
en:{chapter:"CHAPTER 1 · THE FLOATING KINGDOM",title:"A WORLD WAITING TO RISE",subtitle:"Merge ancient gems. Restore lost islands. Build your empire.",daily:"Claim daily gift",kingdom:"Kingdom",heroes:"Heroes",quests:"Quests",expedition:"Expedition",mergeBoard:"MAGIC WORKSHOP",mergeGems:"Merge your gems",islandLevel:"Island level",boardHint:"Tap an empty tile to summon a gem",summon:"Summon",islandGrowth:"Island growth",growthText:"Upgrade your island to earn more gold from every merge.",income:"Merge income",strategyTip:"Strategist's tip",tipText:"Plan your merges near the corners to keep the center clear for new gems.",heroRoster:"Hero roster",heroNote:"Heroes boost expedition rewards. Collect fragments from quests and journeys.",questBoard:"Quest board",resets:"Resets daily",journeys:"Island expeditions",riskReward:"Risk & reward",emberIsle:"Ember Isle",emberDesc:"A volcanic island rich in ancient gold. Send a hero to explore it.",duration:"Duration",reward:"Possible reward",footer:"Small kingdom. Endless skies."},
ar:{chapter:"الفصل الأول · المملكة العائمة",title:"عالم ينتظر أن تنهض به",subtitle:"ادمج الجواهر القديمة، أعد الحياة للجزر، وابنِ إمبراطوريتك.",daily:"استلم الهدية اليومية",kingdom:"المملكة",heroes:"الأبطال",quests:"المهام",expedition:"الاستكشاف",mergeBoard:"ورشة السحر",mergeGems:"ادمج جواهرك",islandLevel:"مستوى الجزيرة",boardHint:"اضغط على خانة فارغة لاستدعاء جوهرة",summon:"استدعاء",islandGrowth:"تطوير الجزيرة",growthText:"طوّر جزيرتك لتحصل على ذهب أكثر من كل عملية دمج.",income:"دخل الدمج",strategyTip:"نصيحة استراتيجية",tipText:"خطط لعمليات الدمج قرب الزوايا واترك الوسط فارغاً للجواهر الجديدة.",heroRoster:"مجموعة الأبطال",heroNote:"الأبطال يزيدون مكافآت الاستكشاف. اجمع الشظايا من المهام والرحلات.",questBoard:"لوحة المهام",resets:"تتجدد يومياً",journeys:"رحلات الجزر",riskReward:"مخاطرة ومكافأة",emberIsle:"جزيرة الجمر",emberDesc:"جزيرة بركانية غنية بالذهب القديم. أرسل بطلاً لاستكشافها.",duration:"المدة",reward:"المكافأة المحتملة",footer:"مملكة صغيرة، وسماء بلا حدود."}
};
function save(){localStorage.setItem("gemEmpireSave",JSON.stringify(s))}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1900)}
function t(k){return (translations[s.language]||translations.en)[k]||k}
function day(){return new Date().toISOString().slice(0,10)}
function render(){
document.documentElement.dir=s.language==="ar"?"rtl":"ltr";document.documentElement.lang=s.language;
document.querySelectorAll("[data-i18n]").forEach(e=>e.textContent=t(e.dataset.i18n));
$("langBtn").textContent=s.language==="ar"?"English":"عربي";
$("gold").textContent=s.gold;$("crystals").textContent=s.crystals;$("energy").textContent=s.energy+"/20";$("islandLevel").textContent=s.island;
$("income").textContent="+"+(5*s.island)+" gold";$("upgrade").textContent=(s.language==="ar"?"تطوير · ":"Upgrade · ")+(100+s.island*20)+" 🪙";
$("dailyStatus").textContent=s.lastDaily===day()?(s.language==="ar"?"تم الاستلام اليوم":"Claimed today"):"";
$("dailyBtn").disabled=s.lastDaily===day();
$("board").innerHTML=s.board.map((v,i)=>`<button class="tile ${v?"filled":""} ${s.selected===i?"selected":""}" data-index="${i}" aria-label="Tile ${i+1}">${v?EMOJI[Math.min(v,8)]:""}${v?`<small>${v}</small>`:""}</button>`).join("");
$("heroCount").textContent=s.heroes.length+" / 4";
renderHeroes();renderQuests();
$("expeditionBtn").disabled=!s.expReady||s.energy<5;
$("expeditionBtn").textContent=s.expReady?(s.language==="ar"?"ابدأ الرحلة · 5 ⚡":"Start expedition · 5 ⚡"):(s.language==="ar"?"الرحلة جارية...":"Expedition underway...");
}
function renderHeroes(){
const all=[{id:"guardian",name:"Astra · Guardian",ar:"أسترا · الحارسة",icon:"🛡️",desc:"A steadfast defender. +10% expedition gold.",arDesc:"حارسة صلبة. +10٪ ذهب من الرحلات.",owned:true},{id:"mage",name:"Nyx · Gem Mage",ar:"نيكس · ساحرة الجواهر",icon:"🧙",desc:"Master of crystals. Unlock with 3 fragments.",arDesc:"سيدة البلورات. افتحها بـ3 شظايا.",cost:3},{id:"ranger",name:"Kael · Sky Ranger",ar:"كايل · كشاف السماء",icon:"🏹",desc:"Finds rare fragments on journeys.",arDesc:"يعثر على شظايا نادرة في الرحلات.",cost:5},{id:"dragon",name:"Sol · Young Dragon",ar:"سول · التنين الصغير",icon:"🐉",desc:"A legendary companion. Unlock with 8 fragments.",arDesc:"رفيق أسطوري. افتحه بـ8 شظايا.",cost:8}];
$("heroGrid").innerHTML=all.map(h=>{let owned=s.heroes.includes(h.id);return `<article class="hero-card"><div class="hero-avatar">${h.icon}</div><h3>${s.language==="ar"?h.ar:h.name}</h3><p>${s.language==="ar"?h.arDesc:h.desc}</p>${owned?`<b>✓ ${s.language==="ar"?"تم الفتح":"Unlocked"}</b>`:`<button class="small unlock" data-hero="${h.id}" ${s.crystals<h.cost*2?"disabled":""}>${s.language==="ar"?"فتح · ":"Unlock · "}${h.cost*2} 💠</button>`}</article>`}).join("");
}
function renderQuests(){
let defs=[["merge","💎",s.language==="ar"?"ادمج 3 جواهر":"Merge 3 gems",3,50],["upgrade","🏝️",s.language==="ar"?"طوّر الجزيرة مرة":"Upgrade the island once",1,70],["expedition","🧭",s.language==="ar"?"أكمل رحلة استكشاف":"Complete an expedition",1,40]];
$("questList").innerHTML=defs.map(([id,icon,name,target,reward])=>{let n=Math.min(s.quests[id]||0,target),claimed=!!s.claimed[id];return `<div class="quest"><div class="qicon">${icon}</div><div class="quest-info"><b>${name}</b><small>${n}/${target} · ${reward} 🪙</small><div class="progress"><i style="width:${n/target*100}%"></i></div></div><button data-claim="${id}" ${n<target||claimed?"disabled":""}>${claimed?(s.language==="ar"?"تم":"Done"):(s.language==="ar"?"استلام":"Claim")}</button></div>`}).join("");
}
function spendEnergy(n){if(s.energy<n){toast(s.language==="ar"?"لا توجد طاقة كافية":"Not enough energy");return false}s.energy-=n;return true}
function summon(){
if(s.gold<10){toast("Need 10 gold");return}let empty=s.board.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!empty.length){toast(s.language==="ar"?"اللوحة ممتلئة! ادمج الجواهر أولاً":"Board full! Merge gems first.");return}
s.gold-=10;let idx=empty[Math.floor(Math.random()*empty.length)];s.board[idx]=1;save();render();
}
function merge(a,b){
if(a===b||!s.board[a]||s.board[a]!==s.board[b])return false;
let level=s.board[a];s.board[a]=0;s.board[b]=Math.min(level+1,8);s.gold+=5*s.island*level;s.quests.merge=(s.quests.merge||0)+1;
if(level>=3&&Math.random()<.2)s.crystals+=1;
save();render();toast((s.language==="ar"?"دمج ناجح! +":"Merge! +")+(5*s.island*level)+" gold");return true;
}
$("board").addEventListener("click",e=>{let tile=e.target.closest(".tile");if(!tile)return;let i=+tile.dataset.index;if(!s.board[i]){if(s.selected!==null){let from=s.selected;if(s.board[from]){s.board[i]=s.board[from];s.board[from]=0;s.selected=null;save();render()}}else toast(s.language==="ar"?"استدعِ جوهرة أولاً":"Summon a gem first");return}
if(s.selected===null){s.selected=i;render();return}let first=s.selected;s.selected=null;if(!merge(first,i)){s.selected=i;render();}});
$("summon").onclick=summon;
$("upgrade").onclick=()=>{let cost=100+s.island*20;if(s.gold<cost){toast("Not enough gold");return}s.gold-=cost;s.island++;s.quests.upgrade=1;save();render();toast("Island upgraded! Income increased.");};
$("dailyBtn").onclick=()=>{if(s.lastDaily===day())return;s.lastDaily=day();s.gold+=100;s.energy=Math.min(20,s.energy+5);s.crystals+=3;save();render();toast("Daily reward: 100 gold, 3 crystals!");};
$("heroGrid").addEventListener("click",e=>{let b=e.target.closest("[data-hero]");if(!b)return;let h=b.dataset.hero,cost={mage:6,ranger:10,dragon:16}[h];if(s.crystals<cost||s.heroes.includes(h))return;s.crystals-=cost;s.heroes.push(h);save();render();toast("New hero unlocked!");});
$("questList").addEventListener("click",e=>{let b=e.target.closest("[data-claim]");if(!b)return;let id=b.dataset.claim;if(s.claimed[id])return;let target={merge:3,upgrade:1,expedition:1}[id];if((s.quests[id]||0)<target)return;let reward={merge:50,upgrade:70,expedition:40}[id];s.gold+=reward;s.claimed[id]=true;save();render();toast("Quest reward: "+reward+" gold!");});
$("expeditionBtn").onclick=()=>{if(!s.expReady||!spendEnergy(5))return;s.expReady=false;s.expStarted=Date.now();save();render();$("expStatus").textContent=s.language==="ar"?"يستكشف بطلك الجزيرة...":"Your hero is exploring...";setTimeout(()=>{let bonus=s.heroes.length>1?15:0;let reward=80+Math.floor(Math.random()*61)+bonus;s.gold+=reward;s.crystals+=1;s.quests.expedition=1;s.expReady=true;save();render();$("expStatus").textContent="+"+reward+" gold · +1 crystal";toast("Expedition complete!");},30000);};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id===b.dataset.tab));});
$("langBtn").onclick=()=>{s.language=s.language==="en"?"ar":"en";save();render()};
$("reset").onclick=()=>{if(confirm("Reset all game progress?")){localStorage.removeItem("gemEmpireSave");location.reload()}};
render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();