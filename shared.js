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

async function catalogLogin(user,pass){
  let email=user;
  if(!user.includes('@')){
    const {data,error}=await catalogSb.rpc('admin_login_email',{p_username:user});
    if(error||!data)throw new Error('bad');
    email=data;
  }
  const {error}=await catalogSb.auth.signInWithPassword({email,password:pass});
  if(error)throw error;
}

// same steps and storage format as the orders panel's own login (orders/index.html)
async function ordersLogin(login,pass,remember){
  const isEmail=login.includes('@');let data;
  if(isEmail){
    const r=await fetch(ORDERS_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:login.toLowerCase(),password:pass})});
    data=await r.json().catch(()=>({}));if(!r.ok)throw new Error('bad');
  }else{
    const r=await fetch(ORDERS_URL+'/functions/v1/username-login',{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json'},body:JSON.stringify({username:login.toLowerCase(),password:pass})});
    data=await r.json().catch(()=>({}));if(!r.ok||!data.access_token)throw new Error('bad');
  }
  const user=await fetch(ORDERS_URL+'/auth/v1/user',{headers:{apikey:ORDERS_KEY,Authorization:'Bearer '+data.access_token}}).then(r=>r.json());
  const adm=await fetch(ORDERS_URL+'/rest/v1/customer_admins?user_id=eq.'+encodeURIComponent(user.id)+'&select=user_id',{headers:{apikey:ORDERS_KEY,Authorization:'Bearer '+data.access_token}}).then(r=>r.ok?r.json():[]);
  if(!adm.length)throw new Error('not admin');
  const session={access_token:data.access_token,refresh_token:data.refresh_token,user_id:user.id,username:isEmail?(user.user_metadata?.username||login.split('@')[0]):login.toLowerCase()};
  localStorage.removeItem('alalmie_admin_session');sessionStorage.removeItem('alalmie_admin_session');
  localStorage.setItem(REMEMBER_KEY,remember?'1':'0');
  (remember?localStorage:sessionStorage).setItem('alalmie_admin_session',JSON.stringify(session));
  return session;
}
function ordersSession(){
  try{const rem=localStorage.getItem(REMEMBER_KEY)==='1';const raw=(rem?localStorage:sessionStorage).getItem('alalmie_admin_session');const s=JSON.parse(raw||'null');return s&&s.access_token?s:null;}catch(e){return null;}
}
async function signOutEverything(){
  const os=ordersSession();
  if(os)fetch(ORDERS_URL+'/auth/v1/logout',{method:'POST',headers:{apikey:ORDERS_KEY,Authorization:'Bearer '+os.access_token}}).catch(()=>{});
  localStorage.removeItem('alalmie_admin_session');sessionStorage.removeItem('alalmie_admin_session');
  try{await catalogSb.auth.signOut();}catch(e){}
}
