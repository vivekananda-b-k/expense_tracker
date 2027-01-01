const SYNC_URL="https://script.google.com/macros/s/AKfycbzXjCAXz9L_bvTVGhBe2towFXvVMIH8VAUpWWTbUfX1eHHaU2WVY52w53Yw6OCd71ODiQ/exec",TEST_MODE=new URLSearchParams(location.search).get("test")==="1";const IDLE_MS=5*60*1000,WARN_MS=30*1000;let lastAct=Date.now(),idleLocked=false,actW=0,AUTH_USER=null,AUDIT_SNAPSHOT=null;
let KEY=(()=>{if(TEST_MODE)return"";try{localStorage.removeItem("mt_k");const k=sessionStorage.getItem("mt_k")||"",la=+sessionStorage.getItem("mt_act")||0;if(k&&la&&Date.now()-la>IDLE_MS){sessionStorage.removeItem("mt_k");return""}return k}catch(e){return""}})();
const keepKey=()=>{try{sessionStorage.setItem("mt_k",KEY)}catch(e){}lastAct=Date.now()},clearKey=()=>{try{sessionStorage.removeItem("mt_k");localStorage.removeItem("mt_k")}catch(e){}};
let pushing=false,again=false,rev=0;const syncCfg=()=>({url:TEST_MODE?"":SYNC_URL,key:KEY});
function ask(msg,opaque){return new Promise(res=>{const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;background:"+(opaque?"var(--bg)":"rgba(0,0,0,.55)")+";display:flex;align-items:center;justify-content:center;z-index:99;padding:16px";
d.innerHTML=`<div class="c" style="max-width:360px;width:100%"><h2>${opaque?"Signed out":"Sign in to sync"}</h2><p class="mu">${esc(msg||"Enter your secret key. You are signed out automatically after 5 minutes without activity.")}</p><input id="pw" type="password" autocomplete="off" placeholder="Secret key"><p><button class="b" id="pu">${opaque?"Sign in":"Unlock"}</button> ${opaque?"":'<button class="x" style="font-size:14px;color:var(--mu)" id="ps">Skip sync</button>'}</p></div>`;
document.body.appendChild(d);const i=d.querySelector("#pw");i.focus();const done=x=>{d.remove();res(x)};
const go=()=>done({k:i.value,rem:false});d.querySelector("#pu").onclick=go;const ps=d.querySelector("#ps");if(ps)ps.onclick=()=>done(null);i.onkeydown=e=>{if(e.key=="Enter")go()}})}
async function unlock(msg){try{localStorage.removeItem("mt_sync")}catch(e){}const a=await ask(msg);if(!a||!a.k.trim()){KEY="";sm="Sync skipped. Changes stay on this device.";return}KEY=a.k.trim();await pull();if(sm.includes("wrong key")){KEY="";clearKey();await unlock("That key was not accepted. Try again.")}else keepKey()}
async function login(){if(TEST_MODE){KEY="";sm="Local test mode. Sheet sync is disabled.";return}if(KEY){await pull();if(sm.includes("wrong key")){KEY="";clearKey();await unlock("Your saved key was not accepted. Enter it again.")}}else await unlock()}
const AUTH_SESSION_KEY=TEST_MODE?"mt_test_user":"mt_user";
const AUTH_ITERATIONS=310000,hexBytes=a=>Array.from(a,b=>b.toString(16).padStart(2,"0")).join(""),fromHex=s=>Uint8Array.from(String(s).match(/.{2}/g)||[],x=>parseInt(x,16));
function rememberAuth(){try{if(AUTH_USER)sessionStorage.setItem(AUTH_SESSION_KEY,AUTH_USER.id);else sessionStorage.removeItem(AUTH_SESSION_KEY)}catch(e){}}
function forgetAuth(){AUTH_USER=null;try{sessionStorage.removeItem(AUTH_SESSION_KEY)}catch(e){}}
async function passwordHash(password,salt,iterations=AUTH_ITERATIONS){if(!crypto.subtle||!crypto.getRandomValues)throw new Error("Secure password hashing is unavailable in this browser.");const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]),bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:fromHex(salt),iterations,hash:"SHA-256"},key,256);return hexBytes(new Uint8Array(bits))}
function sameHash(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0}
function authPrompt(create,error,add){return new Promise(resolve=>{const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;background:var(--bg);display:flex;align-items:center;justify-content:center;z-index:120;padding:16px";const title=create?(add?"Add user":"Create your account"):"Sign in";d.innerHTML=`<form class="c" style="max-width:380px;width:100%;margin:0"><h2>${title}</h2><p class="mu">${create?"Your password is stored as a salted PBKDF2 hash, never as plain text. Use exactly 6 digits.":"Enter your account details to continue."}</p>${error?`<p class="neg">${esc(error)}</p>`:""}<label>User ID</label><input id="auid" autocomplete="username" required maxlength="80"><label style="margin-top:10px">6-digit password</label><input id="apw" type="password" inputmode="numeric" pattern="[0-9]{6}" autocomplete="${create?"new-password":"current-password"}" required minlength="6" maxlength="6"><label id="acfl" style="margin-top:10px;${create?"":"display:none"}">Confirm 6-digit password</label><input id="acpw" type="password" inputmode="numeric" pattern="[0-9]{6}" autocomplete="new-password" minlength="6" maxlength="6" style="${create?"":"display:none"}"><p><button class="b" type="submit">${create?"Create account":"Sign in"}</button></p></form>`;document.body.appendChild(d);const form=d.querySelector("form"),u=d.querySelector("#auid"),p=d.querySelector("#apw"),cp=d.querySelector("#acpw");u.focus();form.onsubmit=e=>{e.preventDefault();const result={userId:u.value.trim(),password:p.value,confirm:cp.value};p.value="";cp.value="";d.remove();resolve(result)}})}
function auditData(){const d=cleanOf(S);["accounts","auditLog","history","invHistory","invEntryHistory","invManualHistory"].forEach(k=>delete d[k]);return d}
const hasIds=a=>Array.isArray(a)&&a.length>0&&a.every(x=>x&&typeof x==="object"&&x.id);
function collectAuditChanges(before,after,path,out,parentId){if(eq(before,after))return;
if(Array.isArray(before)||Array.isArray(after)){const a=Array.isArray(before)?before:[],b=Array.isArray(after)?after:[];if((!a.length||hasIds(a))&&(!b.length||hasIds(b))&&(a.length||b.length)){const am=new Map(a.map(x=>[x.id,x])),bm=new Map(b.map(x=>[x.id,x]));for(const id of new Set([...am.keys(),...bm.keys()])){const p=`${path}[${id}]`;if(!am.has(id))out.push({path:p,recordId:id,action:"create"});else if(!bm.has(id))out.push({path:p,recordId:id,action:"delete"});else collectAuditChanges(am.get(id),bm.get(id),p,out,id)}return}
for(let i=0;i<Math.max(a.length,b.length);i++)collectAuditChanges(a[i],b[i],`${path}[${i}]`,out,parentId);return}
if(before&&after&&typeof before==="object"&&typeof after==="object"){for(const k of new Set([...Object.keys(before),...Object.keys(after)]))collectAuditChanges(before[k],after[k],path?`${path}.${k}`:k,out,parentId);return}
out.push({path,recordId:parentId||"",action:before===undefined?"create":after===undefined?"delete":"update"})}
function auditChanges(){if(!AUTH_USER)return;const next=auditData();if(!AUDIT_SNAPSHOT){AUDIT_SNAPSHOT=next;return}const changes=[];collectAuditChanges(AUDIT_SNAPSHOT,next,"",changes,"");AUDIT_SNAPSHOT=next;if(!changes.length)return;const now=new Date().toISOString(),log=S.auditLog??=[],last=log[log.length-1];if(last&&last.userId===AUTH_USER.id&&Date.now()-Date.parse(last.at)<1500){const seen=new Set((last.changes||[]).map(c=>c.path+"|"+c.action));changes.forEach(c=>{if(!seen.has(c.path+"|"+c.action)){last.changes.push(c);seen.add(c.path+"|"+c.action)}});last.at=now}else log.push({id:uid(),at:now,userId:AUTH_USER.id,userName:AUTH_USER.userName,changes});S.auditLog=log}
async function createAccountFlow(add){let error="";for(;;){const a=await authPrompt(true,error,add);if(!a.userId||!a.password){error="Enter a user ID and password.";continue}if(!/^\d{6}$/.test(a.password)){error="Password must be exactly 6 digits.";continue}if(a.password!==a.confirm){error="The passwords do not match.";continue}if((S.accounts||[]).some(x=>x.id===a.userId.toLowerCase())){error="That user ID already exists.";continue}try{const salt=hexBytes(crypto.getRandomValues(new Uint8Array(16))),hash=await passwordHash(a.password,salt),user={id:a.userId.toLowerCase(),userName:a.userId,salt,passwordHash:hash,iterations:AUTH_ITERATIONS,createdAt:new Date().toISOString()};(S.accounts??=[]).push(user);if(!add){AUTH_USER={id:user.id,userName:user.userName};rememberAuth()}S._dirty=true;S._t=Date.now();persistLocal();AUDIT_SNAPSHOT=auditData();if(KEY&&!TEST_MODE)await pushQ();else sm=TEST_MODE?"Local test mode. Account is isolated on this device.":"Account saved on this device only; sync it to the Sheet after unlocking sync.";return}catch(e){error=e.message||"Could not create account."}}}
async function authenticate(){let error="";try{const id=sessionStorage.getItem(AUTH_SESSION_KEY),user=(S.accounts||[]).find(x=>x.id===id);if(user){AUTH_USER={id:user.id,userName:user.userName};AUDIT_SNAPSHOT=auditData();return}sessionStorage.removeItem(AUTH_SESSION_KEY)}catch(e){}for(;;){if(!(S.accounts||[]).length){await createAccountFlow(false);return}const a=await authPrompt(false,error,false);if(!/^\d{6}$/.test(a.password)){error="Password must be exactly 6 digits.";continue}const user=(S.accounts||[]).find(x=>x.id===a.userId.toLowerCase());if(!user){error="User ID or password is incorrect.";continue}try{const hash=await passwordHash(a.password,user.salt,user.iterations||AUTH_ITERATIONS);if(!sameHash(hash,user.passwordHash)){error="User ID or password is incorrect.";continue}AUTH_USER={id:user.id,userName:user.userName};rememberAuth();AUDIT_SNAPSHOT=auditData();return}catch(e){error=e.message||"Could not verify this password."}}}
async function addAccount(){if(!AUTH_USER)return;menu(false);await createAccountFlow(true);render()}
async function switchUser(){menu(false);if(S._dirty&&!TEST_MODE)await pushQ();forgetAuth();await authenticate();render()}
async function unlockNow(){await unlock();render()}
function lockNow(){KEY="";clearKey();sm="Locked. Changes stay on this device until you sign in.";render()}
async function pullNow(){sm="Connecting…";render();await pull();render()}
async function pushNow(){await saveNow()}
async function pushQ(){if(pushing){again=true;return}pushing=true;try{do{again=false;await push()}while(again)}finally{pushing=false}}
function bar(){return`<div class="c" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px"><button class="b" onclick="saveNow()">💾 Save</button><button class="b" style="background:var(--mu)" onclick="refreshNow()">🔄 Refresh</button><small class="${KEY?"mu":"wn"}" id="tbs">${TEST_MODE?"Local test mode · Sheet sync disabled":KEY?esc(sm||"Sync is on"):"Not signed in. Tap Save to sign in."}</small></div>`}
async function verify(){if(!KEY||TEST_MODE||sm.startsWith("Sync failed"))return;try{const g=await(await fetch(SYNC_URL+"?token="+encodeURIComponent(KEY))).json();if(!g.ok||!g.data)return;const d=JSON.parse(g.data),n=x=>(x.events||[]).length,it=x=>(x.events||[]).reduce((a,e)=>a+(e.items||[]).length,0);
sm=(n(d)==n(S)&&it(d)==it(S))?"Saved and checked at "+new Date().toLocaleTimeString("en-IN")+". The Sheet has "+n(d)+" event(s) and "+it(d)+" expense(s).":"Warning: the Sheet has "+n(d)+" event(s) and "+it(d)+" expense(s), but this device has "+n(S)+" and "+it(S)+". Tap Save again."}catch(e){}}
async function saveNow(){if(TEST_MODE){sm="Local test mode. Sheet sync is disabled.";render();return}setTb("Saving…");if(!KEY){await unlock("Enter your secret key to save to the Sheet.");if(!KEY){render();return}}S._dirty=true;await pushQ();await verify();render()}
let BASE=(()=>{try{return JSON.parse(localStorage.getItem(TEST_MODE?"mt_test_base":"mt_base")||"null")}catch(e){return null}})(),arBusy=false;
let BOOTED=false;const persistLocal=()=>{if(!BOOTED)return;try{localStorage.setItem(TEST_MODE?"mt_test":"mt",JSON.stringify(S))}catch(e){}};
const cleanOf=o=>{const c=JSON.parse(JSON.stringify(o));delete c.ui;delete c.dl;for(const k of Object.keys(c))if(k[0]=="_")delete c[k];return c};
const canon=v=>Array.isArray(v)?"["+v.map(canon).join(",")+"]":(v&&typeof v=="object")?"{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canon(v[k])).join(",")+"}":JSON.stringify(v===undefined?null:v);
const eq=(a,b)=>canon(a)===canon(b),idArr=a=>Array.isArray(a)&&a.length>0&&a.every(x=>x&&typeof x=="object"&&x.id);
function m3arr(b,l,r){const mp=a=>new Map((a||[]).map(x=>[x.id,x])),B=mp(b),R=mp(r),out=[],seen=new Set();
l.forEach(x=>{seen.add(x.id);if(!R.has(x.id)){if(B.has(x.id)&&eq(B.get(x.id),x))return;out.push(x)}else out.push(m3(B.get(x.id),x,R.get(x.id)))});
r.forEach(x=>{if(seen.has(x.id))return;if(B.has(x.id)&&eq(B.get(x.id),x))return;out.push(x)});return out}
function m3(b,l,r){if(eq(l,r))return l;if(eq(b,l))return r;if(eq(b,r))return l;
if(l&&r&&typeof l=="object"&&typeof r=="object"){
if(Array.isArray(l)&&Array.isArray(r))return(idArr(l)||idArr(r))?m3arr(Array.isArray(b)?b:[],l,r):l;
if(!Array.isArray(l)&&!Array.isArray(r)){const o={},bb=(b&&typeof b=="object"&&!Array.isArray(b))?b:{};
for(const k of new Set(Object.keys(l).concat(Object.keys(r)))){const inL=k in l,inR=k in r;
if(inL&&inR)o[k]=m3(bb[k],l[k],r[k]);else if(inL){if(!(k in bb)||!eq(bb[k],l[k]))o[k]=l[k]}else{if(!(k in bb)||!eq(bb[k],r[k]))o[k]=r[k]}}return o}}
return l}
function setBase(o){BASE=cleanOf(o);try{localStorage.setItem(TEST_MODE?"mt_test_base":"mt_base",JSON.stringify(BASE))}catch(e){}}
function takeRemote(d){LSIG="";const ui=S.ui;Object.assign(S,d);S.ui=ui;delete S.dl;S._base=num(d._v);S._v=num(d._v);S._dirty=false;setBase(d);AUDIT_SNAPSHOT=auditData();persistLocal()}
function mergeRemote(d){LSIG="";if(!BASE){mergeIn(d);AUDIT_SNAPSHOT=auditData();return}const M=m3(BASE,cleanOf(S),cleanOf(d)),ui=S.ui;for(const k of Object.keys(S))if(k[0]!="_"&&k!="ui"&&k!="dl"&&!(k in M))delete S[k];Object.assign(S,M);S.ui=ui;AUDIT_SNAPSHOT=auditData()}
function captureMonthlyHistory(){
  const k=cur, snap={date:new Date().toISOString(),investments:{},banks:{},loans:{},assets:{}};
  (S.inv||[]).forEach(x=>{snap.investments[x.id]={name:x.name||x.t||"Investment",type:x.t||"Other",value:Math.round(curVal(x)),invested:Math.round(costOf(x))}});
  (S.banks||[]).forEach(b=>{const q=brow(b,k);if(q)snap.banks[b.id]={name:b.name||"Bank",value:Math.round(q.act!==null?q.act:q.exp)}});
  (S.loans||[]).forEach(l=>{const q=lrow(l,k);if(q)snap.loans[l.id]={name:l.name||"Loan",balance:Math.max(0,Math.round(q.bal))}});
  const bank=bankTot(k), investments=(S.inv||[]).reduce((a,x)=>a+curVal(x),0), gold=goldVal(), property=(S.prop||[]).reduce((a,x)=>a+num(x.val),0), loans=Object.values(snap.loans).reduce((a,x)=>a+x.balance,0);
  snap.assets={investments:Math.round(investments),gold:Math.round(gold),silver:Math.round(metalStats().sv),property:Math.round(property),banks:Math.round(bank),total:Math.round(investments+gold+property+bank)};snap.totalLoanBalance=loans;
  (S.history??={})[k]=snap;
  // Keep an explicit, separate month-end record for every investment.
  // A record is keyed by month and investment ID so holdings never get merged.
  const ih=(S.invHistory??={});
  (ih[k]??={});
  Object.keys(snap.investments).forEach(id=>{ih[k][id]={month:k,investmentId:id,...snap.investments[id]}});
}
function captureInvestmentEntryHistory(){
 const hist=(S.invEntryHistory??={});
 (S.inv||[]).forEach(x=>{
  if(!x.id||x.closed)return;
  const snap={type:x.t||"Other",name:x.name||"Investment",value:Number(curVal(x)||0),invested:Number(costOf(x)||0),fields:{t:x.t||"Other",name:x.name||"",inv:x.inv??"",val:x.val??"",mode:x.mode||"One-time",sip:x.sip??"",st:x.st??"",mat:x.mat??"",r:x.r??"",units:x.units??"",nav:x.nav??"",navd:x.navd??"",acct:x.acct??"",sipAccounts:JSON.parse(JSON.stringify(x.sipAccounts||[]))}};
  const arr=(hist[x.id]??=[]),last=arr[arr.length-1];
  const signature=o=>JSON.stringify({type:o.type,name:o.name,value:o.value,invested:o.invested,fields:o.fields});
  if(!last||signature(last)!==signature(snap))arr.push({...snap,at:new Date().toISOString()});
 });
}
function save(){captureMonthlyHistory();captureInvestmentEntryHistory();rev++;ledgerEnsure();auditChanges();S._dirty=true;S._t=Date.now();persistLocal();clearTimeout(tm);$("#st").textContent="Saving…";tm=setTimeout(async()=>{$("#st").textContent=KEY&&!TEST_MODE?"Saved on this device. Syncing…":"Saved on this device only";if(KEY&&!TEST_MODE)await pushQ()},400)}
async function pull(){const c=syncCfg();if(!c.url||!c.key)return"";try{const g=await(await fetch(c.url+"?token="+encodeURIComponent(c.key))).json();if(!g.ok)throw new Error(g.error);
if(!g.data){if(hasData())await pushQ();else sm="Connected. Nothing saved in the Sheet yet.";return"nodata"}
const d=JSON.parse(g.data);
if(!hasData()){takeRemote(d);sm="Loaded the latest data from your Google Sheet.";return"replaced"}
if(num(d._v)>num(S._base)){if(!S._dirty){takeRemote(d);sm="Updated from another device."}else{mergeRemote(d);S._base=num(d._v);setBase(d);persistLocal();sm="Merged changes from another device.";await pushQ()}return"updated"}
sm="Connected. This device already has the latest data.";if(S._dirty)await pushQ();return"same"}catch(e){sm="Could not reach the Google Sheet ("+e.message+"). Using the data on this device.";return"error"}}
async function push(){const c=syncCfg();if(!c.url||!c.key)return;try{const g=await(await fetch(c.url+"?token="+encodeURIComponent(c.key))).json();if(!g.ok)throw new Error(g.error);let nv=num(S._base);
if(g.data){const d=JSON.parse(g.data);nv=Math.max(nv,num(d._v));if(num(d._v)>num(S._base)){mergeRemote(d);setBase(d);S._base=num(d._v);render()}}
const r0=rev;S._v=nv+1;S._t=Date.now();const o=Object.assign({},S);delete o.ui;delete o._dirty;delete o.dl;
const r=await fetch(c.url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:c.key,data:JSON.stringify(o),sheets:sheetsOut()})}),j=await r.json();if(!j.ok)throw new Error(j.error);
S._base=S._v;setBase(o);if(rev===r0)S._dirty=false;persistLocal();sm="Saved to your Google Sheet at "+new Date().toLocaleTimeString("en-IN");$("#st").textContent="Saved to your Google Sheet"}catch(e){sm="Sync failed ("+e.message+"). Your data is safe on this device and will be retried.";$("#st").textContent="Saved on this device only (sync failed, will retry)"}}
async function refreshNow(){if(TEST_MODE){sm="Local test mode. Sheet sync is disabled.";render();return}setTb("Refreshing…");if(!KEY){await unlock("Enter your secret key to refresh from the Sheet.");if(!KEY){render();return}}
if(S._dirty)await pushQ();const before=canon(cleanOf(S)),res=await pull(),changed=canon(cleanOf(S))!==before;render();if(res!=="error"){sm=(changed?"Updated from another device":"Already up to date")+" · checked "+new Date().toLocaleTimeString("en-IN")}setTb(sm)}
async function autoRefresh(){if(TEST_MODE||!KEY||arBusy||pushing||document.hidden)return;if(S._dirty){pushQ();return}
const ae=document.activeElement;if(pg||(ae&&["INPUT","SELECT","TEXTAREA"].includes(ae.tagName)))return;
arBusy=true;try{const before=canon(cleanOf(S));await pull();if(canon(cleanOf(S))!==before){render();$("#st").textContent="Updated from another device · "+new Date().toLocaleTimeString("en-IN")}}finally{arBusy=false}}
setInterval(()=>autoRefresh(),25000);
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(S._dirty&&KEY)pushQ()}else autoRefresh()});
if(window.addEventListener){window.addEventListener("focus",()=>autoRefresh());window.addEventListener("online",()=>autoRefresh())}
function actNow(){lastAct=Date.now();if(Date.now()-actW>5000){actW=Date.now();try{sessionStorage.setItem("mt_act",String(lastAct))}catch(e){}}idleBanner(false)}
["pointerdown","keydown","touchstart","scroll","wheel","mousemove"].forEach(ev=>document.addEventListener(ev,()=>{if(!idleLocked&&KEY)actNow()},{passive:true,capture:true}));
function idleBanner(show,secs){try{let w=document.querySelector("#idlew");if(!w&&!show)return;if(!w){w=document.createElement("div");w.id="idlew";w.style.cssText="position:fixed;left:12px;right:12px;bottom:76px;z-index:60;background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px 14px;box-shadow:var(--sh);display:flex;gap:10px;align-items:center;justify-content:space-between";w.innerHTML='<span id="idlet"></span><button class="b sm" id="idleb">Stay signed in</button>';document.body.appendChild(w);const b=w.querySelector("#idleb");if(b)b.onclick=actNow}
w.style.display=show?"flex":"none";const t=w.querySelector("#idlet");if(show&&t)t.textContent="Signing out in "+secs+"s because of inactivity."}catch(e){}}
async function relogin(msg){for(;;){const a=await ask(msg,true);if(a&&a.k.trim()){KEY=a.k.trim();const before=canon(cleanOf(S));await pull();if(sm.includes("wrong key")){KEY="";clearKey();msg="That key was not accepted. Try again.";continue}keepKey();if(canon(cleanOf(S))!==before)render();break}msg="Enter your secret key to continue."}idleLocked=false;lastAct=Date.now();$("#st").textContent=sm||"Signed in"}
async function idleLogout(){if(idleLocked)return;idleLocked=true;idleBanner(false);try{if(S._dirty)await pushQ()}catch(e){}KEY="";clearKey();sm="Signed out after 5 minutes of inactivity.";$("#st").textContent=sm;await relogin("You were signed out after 5 minutes of inactivity. Enter your secret key to continue.")}
async function idleTick(){if(!KEY||idleLocked)return;const idle=Date.now()-lastAct;if(idle>=IDLE_MS){await idleLogout();return}if(idle>=IDLE_MS-WARN_MS)idleBanner(true,Math.max(0,Math.ceil((IDLE_MS-idle)/1000)));else idleBanner(false)}
setInterval(idleTick,5000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)idleTick()});
