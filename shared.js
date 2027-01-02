// Shared sign-in for the admin app (hub + "الإدارة" + "الطلبات").
// Two Supabase projects, one login screen:
//  - catalog (tools/prices/logos): lbqg…  — Supabase Auth + authenticator code (aal2)
//  - orders/customers:              qlcy… — the orders panel's own account
// "Remember me" (on by default) keeps both sessions on this device: localStorage, survives
// closing the app and every site update. Off = sessionStorage (until the app is closed).

const CATALOG_URL='https://lbqgugoogcokmokdbyqx.supabase.co';
const CATALOG_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxicWd1Z29vZ2Nva21va2RieXF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTY4MzEsImV4cCI6MjExMTgzMjgzMX0.-nrfx9d1TfE791si4eEamNhMmemyd1t6DRVM65723Hc';
const ORDERS_URL='https://qlcywjjelhjykidecsbo.supabase.co';
const ORDERS_KEY='sb_publishable_VgARueC39cf49KljvmP0GA_IvJpy46x';
const STORE_URL='https://youssefalalmie5.github.io/-Alalmie-Store/';

const REMEMBER_KEY='alalmie_admin_remember';            // '1' / '0' (also read by the orders panel)
const rememberOn=()=>localStorage.getItem(REMEMBER_KEY)!=='0';
const authStore={
  getItem:k=>localStorage.getItem(k)??sessionStorage.getItem(k),
  setItem:(k,v)=>{const keep=rememberOn();(keep?localStorage:sessionStorage).setItem(k,v);(keep?sessionStorage:localStorage).removeItem(k);},
  removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k);}
};
const catalogSb=supabase.createClient(CATALOG_URL,CATALOG_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'alalmie_catalog_admin',storage:authStore}});

// A username goes to the server together with the password, and the server answers with the session, so the admin's
// email is never handed out. The older way (ask for the email first) is kept below only until the new one is proven.
async function catalogLogin(user,pass){
  let email=user;
  if(!user.includes('@')){
    let d={};
    try{
      const r=await fetch(CATALOG_URL+'/functions/v1/username-login',{method:'POST',headers:{apikey:CATALOG_KEY,'Content-Type':'application/json'},body:JSON.stringify({username:user.toLowerCase(),password:pass})});
      if(r.ok)d=await r.json();
    }catch(e){}
    if(d.access_token&&d.refresh_token){
      const {error}=await catalogSb.auth.setSession({access_token:d.access_token,refresh_token:d.refresh_token});
      if(error)throw error;
      return;
    }
  }
  if(!user.includes('@')){
    const {data,error}=await catalogSb.rpc('admin_login_email',{p_username:user});
    if(error||!data)throw new Error('bad');
    email=data;
  }
  const {error}=await catalogSb.auth.signInWithPassword({email,password:pass});
  if(error)throw error;
}

// same steps and storage format as the orders panel's own login (orders/index.html)
// Errors carry a readable Arabic reason (err.reason) so the main screen can say exactly why.
function _ordersErr(reason,detail){const e=new Error(reason);e.reason=reason;e.detail=detail||'';return e;}
async function _ordersFetch(url,opt){
  let r;
  try{r=await fetch(url,opt);}catch(e){throw _ordersErr('مشكلة في الاتصال بسيرفر الطلبات',String(e&&e.message||e));}
  const txt=await r.text();let data={};try{data=JSON.parse(txt);}catch(e){data={raw:txt.slice(0,120)};}
  return {r,data};
}
async function ordersLogin(login,pass,remember){
  const isEmail=login.includes('@');let data;
  if(isEmail){
    const x=await _ordersFetch(ORDERS_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:login.toLowerCase(),password:pass})});
    data=x.data;
    if(!x.r.ok)throw _ordersErr(/invalid/i.test(JSON.stringify(data))?'الإيميل أو الباسورد مش مطابقين لحساب الطلبات':'سيرفر الطلبات رفض الدخول ('+x.r.status+')',JSON.stringify(data).slice(0,160));
  }else{
    const x=await _ordersFetch(ORDERS_URL+'/functions/v1/username-login',{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json'},body:JSON.stringify({username:login.toLowerCase(),password:pass})});
    data=x.data;
    if(!x.r.ok||!data.access_token){
      const d=JSON.stringify(data).slice(0,160);
      throw _ordersErr(/invalid_credentials/.test(d)?'اليوزر نيم أو الباسورد مش مطابقين لحساب الطلبات':(/rate|too many/i.test(d)?'محاولات كتير — استنى دقيقة وجرّب':'سيرفر الطلبات رفض الدخول ('+x.r.status+')'),d);
    }
  }
  const u=await _ordersFetch(ORDERS_URL+'/auth/v1/user',{headers:{apikey:ORDERS_KEY,Authorization:'Bearer '+data.access_token}});
  if(!u.r.ok||!u.data.id)throw _ordersErr('تعذّر قراءة حساب الطلبات ('+u.r.status+')',JSON.stringify(u.data).slice(0,160));
  const user=u.data;
  const a=await _ordersFetch(ORDERS_URL+'/rest/v1/customer_admins?user_id=eq.'+encodeURIComponent(user.id)+'&select=user_id',{headers:{apikey:ORDERS_KEY,Authorization:'Bearer '+data.access_token}});
  if(!a.r.ok)throw _ordersErr('تعذّر التحقق من صلاحية الأدمن ('+a.r.status+')',JSON.stringify(a.data).slice(0,160));
  if(!Array.isArray(a.data)||!a.data.length)throw _ordersErr('الحساب ده مش أدمن في لوحة الطلبات');
  const session={access_token:data.access_token,refresh_token:data.refresh_token,user_id:user.id,username:isEmail?(user.user_metadata?.username||login.split('@')[0]):login.toLowerCase()};
  localStorage.removeItem('alalmie_admin_session');sessionStorage.removeItem('alalmie_admin_session');
  localStorage.setItem(REMEMBER_KEY,remember?'1':'0');
  (remember?localStorage:sessionStorage).setItem('alalmie_admin_session',JSON.stringify(session));
  localStorage.removeItem('alalmie_orders_fail');
  return session;
}
// tries twice (a slow/failed first request is retried) and remembers why it failed
async function ordersLoginWithRetry(login,pass,remember){
  try{return await ordersLogin(login,pass,remember);}
  catch(e1){
    if(/مطابقين|مش أدمن/.test(e1.reason||'')){_saveOrdersFail(e1);throw e1;}
    await new Promise(r=>setTimeout(r,1200));
    try{return await ordersLogin(login,pass,remember);}catch(e2){_saveOrdersFail(e2);throw e2;}
  }
}
function _saveOrdersFail(e){try{localStorage.setItem('alalmie_orders_fail',JSON.stringify({reason:e.reason||e.message||'خطأ غير معروف',detail:e.detail||'',at:Date.now()}));}catch(x){}}
function ordersFailInfo(){try{return JSON.parse(localStorage.getItem('alalmie_orders_fail')||'null');}catch(e){return null;}}
function ordersSession(){
  try{const rem=localStorage.getItem(REMEMBER_KEY)==='1';const raw=(rem?localStorage:sessionStorage).getItem('alalmie_admin_session');const s=JSON.parse(raw||'null');return s&&s.access_token?s:null;}catch(e){return null;}
}
// ---------- one authenticator code for both servers ----------
// The code is entered once, for the catalog project. The orders server does not take the page's word for it: its
// admin-code function asks the catalog server whether this sign-in really carries the code, then opens the orders
// admin for this one session. Password alone opens nothing.
function _claims(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))||{};}catch(e){return {};}}
function ordersUnlocked(s){return !!(s&&s.coded)&&s.coded===_claims(s.access_token).session_id;}
function saveOrdersSession(s){
  localStorage.removeItem('alalmie_admin_session');sessionStorage.removeItem('alalmie_admin_session');
  // same rule as ordersSession(): '1' = this device is remembered
  (localStorage.getItem(REMEMBER_KEY)==='1'?localStorage:sessionStorage).setItem('alalmie_admin_session',JSON.stringify(s));
}
// -> the opened session, or null when the code was not entered on this device yet (the main screen asks for it)
async function ordersUnlock(s){
  const {data:{session:cs}}=await catalogSb.auth.getSession();
  if(!cs||_claims(cs.access_token).aal!=='aal2')return null;
  s=await ordersFresh(s);
  const x=await _ordersFetch(ORDERS_URL+'/functions/v1/admin-code',{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json',Authorization:'Bearer '+s.access_token},body:JSON.stringify({catalog_token:cs.access_token})});
  if(!x.r.ok||!x.data.ok)throw _ordersErr(x.data.error==='forbidden'?'الحساب ده مش أدمن في لوحة الطلبات':'سيرفر الطلبات ما قبلش الكود ('+x.r.status+')',JSON.stringify(x.data).slice(0,160));
  s={...s,coded:_claims(s.access_token).session_id};saveOrdersSession(s);
  return s;
}
// the session with a token that is good for at least another minute
let _freshing=null;
function ordersFresh(s){
  if((_claims(s.access_token).exp||0)*1000-Date.now()>=60e3)return Promise.resolve(s);
  if(!_freshing)_freshing=(async()=>{
    const f=await _ordersFetch(ORDERS_URL+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});
    if(!f.r.ok||!f.data.access_token){
      if(f.r.status<500){localStorage.removeItem('alalmie_admin_session');sessionStorage.removeItem('alalmie_admin_session');}
      throw _ordersErr('جلسة الطلبات انتهت، ادخل تاني',JSON.stringify(f.data).slice(0,160));
    }
    s={...s,access_token:f.data.access_token,refresh_token:f.data.refresh_token||s.refresh_token};saveOrdersSession(s);
    return s;
  })().finally(()=>{_freshing=null;});
  return _freshing;
}
// tables of the orders server, from any admin page (same calls as catalogSb)
let _ordersSb=null;
function ordersSb(){
  if(!_ordersSb)_ordersSb=supabase.createClient(ORDERS_URL,ORDERS_KEY,{accessToken:async()=>{
    let s=ordersSession();if(!s)throw _ordersErr('الطلبات محتاجة دخول، ارجع للرئيسية وادخل تاني');
    if(!ordersUnlocked(s))s=await ordersUnlock(s);
    if(!s)throw _ordersErr('الطلبات محتاجة كود جوجل، ارجع للرئيسية');
    return (await ordersFresh(s)).access_token;
  }});
  return _ordersSb;
}
async function signOutEverything(){
  const os=ordersSession();
  if(os)fetch(ORDERS_URL+'/auth/v1/logout',{method:'POST',headers:{apikey:ORDERS_KEY,Authorization:'Bearer '+os.access_token}}).catch(()=>{});
  localStorage.removeItem('alalmie_admin_session');sessionStorage.removeItem('alalmie_admin_session');localStorage.removeItem('alalmie_orders_fail');
  try{await catalogSb.auth.signOut();}catch(e){}
}

// service worker (sw.js next to this file): faster reopening; pages still load fresh from the network
(function(){
  try{
    if(!('serviceWorker' in navigator))return;
    const base=new URL('./',document.currentScript.src);
    addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',base).href,{scope:base.pathname}).catch(()=>{}));
  }catch(e){}
})();
