// One admin for everything: home, orders, tools, customers, settings.
// Orders server (orders, customers, transfers, stock, codes, automation) through ordersSb(); catalog (tools, plans, offers)
// through catalogSb. Both come from ../shared.js and need the password + the authenticator code.
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const egp=n=>'<span class="num">'+fmt(n)+'</span> ج';
const bd=v=>'<bdi>'+esc(v)+'</bdi>';
const latin=v=>String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/[٬,\s]/g,'');
const js=v=>esc(JSON.stringify(String(v??'')));
const norm=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
const toLocalInput=iso=>{if(!iso)return '';const d=new Date(iso);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);};
const fdate=t=>new Date(t).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const fday=t=>new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});
const cnt=(n,one,two,few,many)=>n===1?one:n===2?two:n+' '+(n>=3&&n<=10?few:many);
function ago(t){const m=Math.max(0,Math.round((Date.now()-t)/6e4));if(m<1)return 'دلوقتي';if(m<60)return 'من '+m+' د';const h=Math.floor(m/60);if(h<24)return 'من '+cnt(h,'ساعة','ساعتين','ساعات','ساعة');return 'من '+cnt(Math.floor(h/24),'يوم','يومين','أيام','يوم');}
function until(t){const h=Math.round((t-Date.now())/36e5);if(h<0)return 'خلص '+ago(t);if(h<24)return 'بعد '+cnt(Math.max(1,h),'ساعة','ساعتين','ساعات','ساعة');return 'بعد '+cnt(Math.round(h/24),'يوم','يومين','أيام','يوم');}

const I={truck:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',ord:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',tool:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7V20h3.3l5.2-5.2a4 4 0 0 0 5-5.3L15 12l-3-3z"/>',ppl:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3.5 3.5 0 0 1 0 6.500M18 20a6 6 0 0 0-2-4.500"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',plus:'<path d="M12 5v14M5 12h14"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.2"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',chat:'<path d="M4 20l1.3-4A8 8 0 1 1 8.5 18.7z"/>',go:'<path d="M14 6l-6 6 6 6"/>',phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',paint:'<path d="M4 20c3 0 4-1 4-3a2.5 2.500 0 0 1 5 0c0 3-4 4-9 3zM12 14l8-10"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',warn:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',out:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',sync:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 5v4h4M4 13a8 8 0 0 0 14 4l2-2M20 19v-4h-4"/>'};
const ic=n=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>';

// ---------- state ----------
const S={orders:[],custs:[],pays:[],tops:[],phones:[],stock:[],codes:[],set:null,mnt:null,sup:null,cats:[],tools:[],plans:[],offers:[]};
let RAW=new Map(),maxUp='',byId={},cur='home',oseg='new',tseg='price',pseg='all',oq='',tq='',pq='',oLim=30,online=true,ready=false,tg=null,push=null;
const RATE_KEY='alalmie_usd_rate';
const rate=()=>Number(localStorage.getItem(RATE_KEY))||56;
// EGP -> USD: up to the next half dollar; small per-unit prices keep their cents
const usdOf=p=>{const v=Number(p)/rate();return !(v>0)?null:v<0.5?Math.ceil(v*100)/100:Math.ceil(v*2-0.02)/2;};
const ST={pending:['جديد','wn'],paid:['مدفوع','ac'],processing:['بيتنفذ','ac'],completed:['اتسلّم','ok'],cancelled:['ملغي','bad'],refunded:['مسترد','bad']};
const SEG={new:['pending'],work:['paid','processing'],done:['completed'],off:['cancelled','refunded']};
const SOLD=['paid','processing','completed'];

// ---------- server ----------
const E={forbidden:'الحساب ده مش أدمن',code_required:'ادخل بكود جوجل الأول',no_stock:'مفيش بيانات جاهزة للباقة دي في المخزون',invalid_state:'حالة الطلب اتغيّرت، حدّث الصفحة',payment_handled:'التحويل ده اتأكد أو اتشال قبل كده',order_not_pending:'الطلب مبقاش مستني دفع',order_not_found:'الطلب مش موجود',balance_insufficient:'الرصيد مش مكفي للخصم ده',customer_not_found:'العميل مش موجود',update_failed:'السيرفر ما حفظش، جرّب تاني',telegram_not_linked:'اربط تليجرام الأول',supplier_down:'موقع المورد مش بيرد دلوقتي، جرّب بعد شوية',supplier_no_ref:'الطلب ده مالوش رقم عند المورد نسأل عنه',topup_done:'الشحن ده خلص قبل كده، حدّث الصفحة',invalid_amount:'المبلغ مش صحيح'};
function why(e){const m=String(e&&(e.reason||e.message)||e);for(const k in E)if(m.includes(k))return E[k];if(/duplicate|23505/i.test(m))return 'موجود قبل كده';if(/fetch|network|Failed to/i.test(m))return 'مفيش اتصال بالنت';if(/row-level|permission|JWT|42501/i.test(m))return 'الجلسة انتهت، ادخل تاني';return m;}
const q=async p=>{const {data,error}=await p;if(error)throw error;return data;};
const odb=t=>ordersSb().from(t),rpc=(f,a)=>q(ordersSb().rpc(f,a||{}));
async function fn(name,body){
  let s=ordersSession();if(!s)throw new Error('code_required');s=await ordersFresh(s);
  const r=await fetch(ORDERS_URL+'/functions/v1/'+name,{method:'POST',headers:{apikey:ORDERS_KEY,'Content-Type':'application/json',Authorization:'Bearer '+s.access_token},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(d.error==='code_required'){delete s.coded;saveOrdersSession(s);location.replace('../');}
  if(!r.ok)throw new Error(d.error||'خطأ '+r.status);return d;
}
const CUST='user_id,username,whatsapp,email,balance,telegram_chat_id,created_at';
async function loadOrders(all){
  if(all||!maxUp){const [o,c]=await Promise.all([q(odb('orders').select('*').order('created_at',{ascending:false}).limit(1000)),q(odb('customer_profiles').select(CUST).limit(1000))]);RAW=new Map();maxUp='';S.custs=c;merge(o);return o.length;}
  const o=await q(odb('orders').select('*').gte('updated_at',maxUp).order('updated_at').limit(300));
  const fresh=o.filter(r=>!RAW.has(r.order_id)),changed=o.some(r=>{const x=RAW.get(r.order_id);return !x||x.updated_at!==r.updated_at;});
  if(o.some(r=>r.customer_id&&!S.custs.some(c=>c.user_id===r.customer_id)))S.custs=await q(odb('customer_profiles').select(CUST).limit(1000));
  if(changed)merge(o);if(fresh.length)ring(fresh);return changed?o.length:0;
}
function merge(rows){rows.forEach(r=>{RAW.set(r.order_id,r);const u=r.updated_at||r.created_at;if(!maxUp||Date.parse(u)>Date.parse(maxUp))maxUp=u;});}
async function loadMoney(){
  const since=new Date(Date.now()-14*864e5).toISOString();
  const [a,b,c,d,e]=await Promise.all([q(odb('payment_inbox').select('id,wallet,kind,source,raw,amount,sender,ref,received_at,status,order_id,auto').gte('received_at',since).order('received_at',{ascending:false}).limit(300)),
    q(odb('payment_devices').select('id,name,created_at,last_seen_at,revoked_at').order('created_at',{ascending:false})),q(odb('store_settings').select('*').eq('id',1).single()),q(odb('site_status').select('maintenance,updated_at').eq('id',1).single()),q(odb('balance_topups').select('*').order('created_at',{ascending:false}).limit(300))]);
  S.tops=e;S.pays=a;S.phones=b.filter(x=>!x.revoked_at);S.set=c;S.mnt=d;
}
const loadCat=async()=>{S.cat=(await rpc('admin_supplier_catalog',{})).map(([id,tool,sec,ar,cost,price,own,hide,show,ok,linked,many,min,name])=>({id,tool,sec,ar,cost,price,own,hide,show,ok,linked,many,min,name,q:norm(tool+' '+ar+' '+name+' '+id)}));};
async function loadSup(){
  try{const [set,svc,ops]=await Promise.all([q(odb('supplier_settings').select('*').eq('id',1).single()),q(odb('supplier_services').select('*').order('sort')),q(odb('supplier_orders').select('*').order('created_at',{ascending:false}).limit(1000))]);S.sup={set,svc,ops,by:Object.fromEntries(ops.map(x=>[x.order_id,x]))};}
  catch(e){}   // keeps the last good copy; the page says so when there never was one
}
const loadStock=async()=>{S.stock=await q(odb('delivery_stock').select('*').neq('status','disabled').order('created_at').limit(2000));};
const loadCodes=async()=>{S.codes=await q(odb('discount_codes').select('*').order('created_at',{ascending:false}));};
async function loadCatalog(){
  const [a,b,c,d]=await Promise.all([q(catalogSb.from('catalog_categories').select('*').order('sort_order')),q(catalogSb.from('catalog_tools').select('*').order('sort_order')),q(catalogSb.from('catalog_plans').select('*').order('sort_order')),q(catalogSb.from('catalog_offers').select('*').order('created_at',{ascending:false}))]);
  S.cats=a;S.tools=b;S.plans=c;S.offers=d;
}
const plansOf=id=>S.plans.filter(p=>p.tool_id===id);
const planName=p=>p.short_ar||p.duration_ar||'';
const logoUrl=u=>!u?'':/^(https?:|data:|blob:)/.test(u)?u:STORE_URL+u.replace(/^\//,'');
const logo=(t,name)=>'<span class="ic">'+(t&&t.logo_url?'<img src="'+esc(logoUrl(t.logo_url))+'" alt="" loading="lazy">':'<b>'+esc(String(t&&t.logo_text||name||'?').slice(0,2))+'</b>')+'</span>';

// ---------- orders model: customer, tool, possible duplicates, matching transfer ----------
const digits10=v=>latin(v).replace(/\D/g,'').slice(-10);
const waNum=p=>{let d=latin(p).replace(/[^\d+]/g,'');if(!d)return '';if(d.startsWith('+'))d=d.slice(1);else if(d.startsWith('00'))d=d.slice(2);else if(/^01\d{9}$/.test(d))d='2'+d;return /^\d{10,15}$/.test(d)?d:'';};
function build(){
  const cm=Object.fromEntries(S.custs.map(c=>[c.user_id,c])),tm=Object.fromEntries(S.tools.map(t=>[norm(t.name),t]));byId={};
  S.orders=[...RAW.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).map(r=>{
    const c=r.customer_id?cm[r.customer_id]:null,phone=/^\+?[\d\s-]{10,16}$/.test(latin(r.sender))?r.sender:'';
    const o={id:r.order_id,r,tool:r.tool,t:tm[norm(r.tool)]||null,plan:r.plan||r.duration||'',price:Number(r.price)||0,bal:Number(r.balance_used)||0,status:r.status,at:Date.parse(r.created_at),up:Date.parse(r.updated_at||r.created_at),
      cust:c?c.username:'ضيف',c,phone:waNum(c&&c.whatsapp)||waNum(phone),tgl:!!(c&&c.telegram_chat_id),dup:null,pic:null,pm:null};
    byId[o.id]=o;return o;});
  marks();match();topMatch();
}
function marks(){
  const key=v=>{const d=digits10(v);return d.length===10?d:norm(v);},seen={};
  [...S.orders].sort((a,b)=>a.at-b.at).forEach(o=>{const h=o.r.proof_hash;if(h){if(seen[h])o.pic=seen[h];else seen[h]=o.id;}});
  const live=S.orders.filter(o=>!SEG.off.includes(o.status)&&o.r.sender);
  live.forEach((a,i)=>live.slice(i+1).forEach(b=>{if(Math.abs(a.at-b.at)<=36e5&&norm(a.tool)===norm(b.tool)&&key(a.r.sender)===key(b.r.sender)&&(a.r.sender!=='رصيد الحساب'||a.cust===b.cust)){a.dup=a.dup||b.id;b.dup=b.dup||a.id;}}));
}
const isApp=p=>/^[a-z][\w]*(\.[\w]+){1,}$/i.test(String(p.source||''));
const wname={vodafone_cash:'فودافون كاش',instapay:'إنستاباي',unknown:'غير معروف'};
function sameSender(p,o){
  const f=x=>{const a=norm(x.sender),b=norm(o.r.sender);if(!a||!b)return false;const da=digits10(a),dbb=digits10(b);if(da.length===10&&dbb.length===10)return da===dbb;
    if(a.split('@')[0]===b.split('@')[0])return true;const w=s=>s.split(/[\s@._-]+/).filter(z=>z.length>=3);return w(a).some(z=>w(b).includes(z));};
  return f(p)||!!(p.twin&&f(p.twin));
}
// one transfer often arrives twice (the wallet app and the SMS): keep one, hang the other on it
function match(){
  S.pays.forEach(p=>{p.twin=p.dupOf=null;});S.orders.forEach(o=>{o.pm=null;});
  const inc=S.pays.filter(p=>p.kind==='in'&&Number(p.amount)>0),c=[];
  inc.filter(isApp).forEach(a=>inc.filter(b=>!isApp(b)).forEach(b=>{const dt=Math.abs(Date.parse(a.received_at)-Date.parse(b.received_at)),x=digits10(a.sender),y=digits10(b.sender);
    if(dt<=6e5&&Math.abs(a.amount-b.amount)<.01&&(a.wallet===b.wallet||b.wallet==='unknown')&&(x.length<10||y.length<10||x===y))c.push([dt,a,b]);}));
  c.sort((x,y)=>x[0]-y[0]).forEach(([,a,b])=>{if(a.twin||b.twin)return;const keep=a.status!=='new'?a:b.status!=='new'?b:b.ref||!a.ref?b:a,drop=keep===a?b:a;keep.twin=drop;drop.twin=keep;drop.dupOf=keep;});
  const pairs=[];
  inc.filter(p=>p.status==='new'&&!p.dupOf&&!(p.twin&&p.twin.status!=='new')).forEach(p=>S.orders.filter(o=>o.status==='pending'&&o.price>0).forEach(o=>{const at=Date.parse(p.received_at);
    if(Math.abs(Math.max(0,o.price-o.bal)-p.amount)>.5||at<o.at-216e5||at>o.at+1728e5)return;const sm=sameSender(p,o),w=/instapay|انستا|إنستا/i.test(o.r.payment_method)?'instapay':/vodafone|فودافون|cash/i.test(o.r.payment_method)?'vodafone_cash':'';
    pairs.push([(sm?10:0)+(w===p.wallet?2:0)-Math.abs(at-o.at)/36e7,p,o,sm]);}));
  const up=new Set();pairs.sort((x,y)=>y[0]-x[0]).forEach(([,p,o,sm])=>{if(up.has(p.id)||o.pm)return;up.add(p.id);o.pm={p,strong:sm};});
}
// a top-up and the transfer that looks like it. "ok" = same sender, same amount, and nothing else could own that transfer.
function topMatch(){
  const cm=Object.fromEntries(S.custs.map(c=>[c.user_id,c])),near=(p,at)=>{const d=Date.parse(p.received_at);return d>=at-216e5&&d<=at+1728e5;},own={};
  S.orders.forEach(o=>{if(o.pm&&o.pm.strong)own[o.pm.p.id]=o;});
  S.tops.forEach(t=>{t.c=cm[t.customer_id]||{username:'؟',user_id:t.customer_id,balance:0};t.at=Date.parse(t.created_at);t.pm=null;
    if(t.status==='paid')return;
    const L=newPays().filter(p=>near(p,t.at)&&(p.wallet===t.method||p.wallet==='unknown')).map(p=>({p,same:sameSender(p,{r:{sender:t.sender}}),eq:Math.abs(p.amount-t.amount)<.01})).filter(x=>x.same||x.eq);
    t.pm=L.sort((a,b)=>(b.same*2+b.eq)-(a.same*2+a.eq)||Math.abs(Date.parse(a.p.received_at)-t.at)-Math.abs(Date.parse(b.p.received_at)-t.at))[0]||null;});
  S.tops.forEach(t=>{if(t.pm){t.pm.clash=own[t.pm.p.id]||S.tops.find(x=>x!==t&&x.status==='pending'&&x.pm&&x.pm.p===t.pm.p&&x.pm.same&&x.pm.eq)||null;t.ok=t.pm.same&&t.pm.eq&&!t.pm.clash;}else t.ok=false;});
}
const topOpen=()=>S.tops.filter(t=>t.status==='pending');
const newPays=()=>S.pays.filter(p=>p.status==='new'&&p.kind==='in'&&!p.dupOf&&!(p.twin&&p.twin.status!=='new'));
const stockFor=(tool,...pl)=>{const w=pl.map(norm);return S.stock.filter(s=>s.status==='available'&&norm(s.tool)===norm(tool)&&w.includes(norm(s.plan)));};
const stockOf=o=>stockFor(o.tool,o.plan,o.r.duration);
function stockGroups(){const g={};S.stock.forEach(s=>{const k=norm(s.tool)+'|'+norm(s.plan);(g[k]=g[k]||{tool:s.tool,plan:s.plan,left:0,used:0})[s.status==='available'?'left':'used']++;});return Object.values(g).sort((a,b)=>a.left-b.left||a.tool.localeCompare(b.tool));}
const offerLive=o=>o.active&&(!o.expires_at||new Date(o.expires_at)>new Date());
const renewals=()=>S.orders.filter(o=>o.status==='completed'&&o.r.expires_at&&Date.parse(o.r.expires_at)-Date.parse(o.r.delivered_at||o.r.updated_at)>=20*864e5&&Date.parse(o.r.expires_at)>Date.now()-7*864e5&&Date.parse(o.r.expires_at)<Date.now()+30*864e5).sort((a,b)=>Date.parse(a.r.expires_at)-Date.parse(b.r.expires_at));

// ---------- small ui ----------
function toast(m,bad){const t=$('toast');t.textContent=m;t.className='toast on'+(bad?' bad':'');clearTimeout(t._t);t._t=setTimeout(()=>t.className='toast',bad?4200:2400);}
let sheetOn=false;
function sheet(h){
  $('sheet').innerHTML='<button class="x" onclick="shut()" aria-label="قفل">×</button>'+h;$('sheet').scrollTop=0;
  if(!sheetOn){sheetOn=true;$('ov').classList.add('on');document.body.style.overflow='hidden';try{history.pushState({sheet:1},'');}catch(e){}}
}
function hide(){sheetOn=false;$('ov').classList.remove('on');$('sheet').innerHTML='';document.body.style.overflow='';draw();}
function shut(){if(!sheetOn)return;if(history.state&&history.state.sheet)history.back();else hide();}
addEventListener('popstate',()=>{if(sheetOn)hide();else{const h=location.hash.slice(1);if(V[h]&&h!==cur){cur=h;draw();}}});
addEventListener('keydown',e=>{if(e.key==='Escape')shut();});
// one action at a time: a second tap on the same button does nothing until the server answered
async function run(btn,f){
  if(btn&&btn.disabled)return;if(btn){btn.disabled=true;btn.classList.add('wait');}
  try{return await f();}catch(e){toast(why(e),true);}finally{if(btn&&btn.isConnected){btn.disabled=false;btn.classList.remove('wait');}}
}
function ask(t,p,label,f,danger){sheet('<h3>'+t+'</h3><p class="dim" style="margin:6px 0 16px;white-space:pre-line">'+p+'</p><div class="g2"><button class="btn '+(danger?'d':'p')+'" id="askY">'+label+'</button><button class="btn" onclick="shut()">رجوع</button></div>');$('askY').onclick=e=>run(e.currentTarget,f);}
const row=(i,c,t,s,end,click)=>'<'+(click?'button':'div')+' class="row"'+(click?' onclick="'+click+'"':'')+'><span class="ic '+c+'">'+ic(i)+'</span><span class="m"><b>'+t+'</b><small>'+s+'</small></span>'+(end||'')+'</'+(click?'button':'div')+'>';
const sw=(on,call,label)=>'<button class="sw" role="switch" aria-checked="'+!!on+'" aria-label="'+esc(label||'تشغيل أو إيقاف')+'" onclick="event.stopPropagation();'+call+'"></button>';
const seg=(cur_,list,v)=>'<div class="seg">'+list.map(([k,l,n])=>'<button aria-pressed="'+(cur_===k)+'" onclick="'+v+'=\''+k+'\';oLim=30;draw()">'+l+(n!=null?' <span class="num">'+n+'</span>':'')+'</button>').join('')+'</div>';
const field=(id,l,v,o='')=>'<label class="fl"><span>'+l+'</span><input class="inp" id="'+id+'" value="'+esc(v??'')+'" '+o+'></label>';
const empty=(t,s)=>'<div class="card empty"><b>'+t+'</b>'+(s?'<span class="dim">'+s+'</span>':'')+'</div>';
function find(id,ph,val,v){return '<label class="find">'+ic('find')+'<input id="'+id+'" placeholder="'+ph+'" aria-label="'+ph+'" value="'+esc(val)+'" oninput="'+v+'=this.value;list()" autocomplete="off"></label>';}
function copy(t){navigator.clipboard.writeText(t).then(()=>toast('اتنسخ'),()=>toast('ما اتنسخش، علّم عليه وانسخه',true));}

// ---------- shell ----------
const NAV=[['home','الرئيسية'],['ord','الطلبات'],['tool','الأدوات'],['ppl','العملاء'],['sup','المورد'],['set','الإعدادات']];   // المورد sits in the side bar of wide screens only; on a phone it opens from the home page
function nav(){
  const n=S.orders.filter(o=>o.status==='pending').length,off=S.mnt&&S.mnt.maintenance;
  $('nav').innerHTML='<div class="brand"><img src="../icon-192.png" alt="">إدارة العالمي</div>'+NAV.map(([k,l])=>'<button'+(k==='sup'?' class="wide"':'')+' onclick="go(\''+k+'\')"'+(cur===k?' aria-current="page"':'')+'>'+ic(k==='sup'?'truck':k)+'<span>'+l+'</span>'+(k==='ord'&&n?'<span class="cnt">'+n+'</span>':'')+'</button>').join('')+'<div class="foot"><span class="pill '+(!online||off?'bad':'ok')+'">'+(!online?'مفيش اتصال':off?'المتجر واقف':'المتجر شغال')+'</span></div>';
}
const head=t=>'<header class="top"><h1>'+t+'</h1><button class="ib" onclick="refresh(true,this)" aria-label="تحديث">'+ic('sync')+'</button><button class="ib" onclick="theme()" aria-label="فاتح أو داكن">'+ic('moon')+'</button><button class="ib" onclick="plus()" aria-label="إضافة جديدة">'+ic('plus')+'</button></header>'+(online?'':'<div class="note bad">مفيش اتصال بالسيرفر. اللي قدامك آخر نسخة، وبنجرّب تاني لوحدنا.</div>');
function theme(){const l=document.documentElement.classList.toggle('light');localStorage.setItem('alalmie_app_theme',l?'light':'dark');}
function go(k,s){if(s&&k==='tool')tseg=s;if(s&&k==='ord')oseg=s;if(s&&k==='ppl')pseg=s;cur=k;try{history.pushState({v:k},'','#'+k);}catch(e){}draw();scrollTo(0,0);}
function draw(){if(!ready)return;const a=document.activeElement,id=a&&a.closest&&a.closest('#view')&&a.id,p=id&&a.selectionStart;$('view').dataset.v=cur;$('view').innerHTML=V[cur]();nav();if(id&&$(id)){$(id).focus({preventScroll:true});try{$(id).setSelectionRange(p,p);}catch(e){}}}
function list(){const b=$('body');if(b)b.innerHTML={ord:ordList,tool:toolList,ppl:pplList}[cur]();}

// ---------- home ----------
const dayKey=t=>new Date(t).toDateString();
function home(){
  const sum=l=>l.reduce((a,o)=>a+o.price,0),sold=S.orders.filter(o=>SOLD.includes(o.status)),days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d.toDateString();});
  const per=days.map(d=>sum(sold.filter(o=>dayKey(o.at)===d))),mx=Math.max(...per,1),today=per[6],yes=per[5],now=new Date();
  const month=sum(sold.filter(o=>{const d=new Date(o.at);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();}));
  const pend=S.orders.filter(o=>o.status==='pending'),work=S.orders.filter(o=>SEG.work.includes(o.status)),hand=work.filter(o=>!supOf(o)),Q=[];
  const nm=o=>bd(o.tool)+' · '+esc(o.plan);
  pend.filter(o=>o.pm&&o.pm.strong).forEach(o=>Q.push(['ok','cash','وصل تحويل '+egp(o.pm.p.amount)+' من '+bd(o.cust),nm(o)+' · نفس الرقم والمبلغ','أكّد الدفع','pay(\''+o.id+'\',this)',1,'det(\''+o.id+'\')']));
  topOpen().filter(t=>t.pm||Date.now()-t.at>6e5).slice(0,5).forEach(t=>Q.push([t.ok?'ok':'wn','cash','شحن رصيد '+egp(t.amount)+' من '+bd(t.c.username),topWhy(t),t.ok?'أضفه':'راجعه','topS(\''+t.id+'\')',t.ok?1:0,'topS(\''+t.id+'\')']));
  const rest=pend.filter(o=>!(o.pm&&o.pm.strong));
  rest.slice(0,4).forEach(o=>Q.push(['wn','ord','طلب '+(o.r.remote?'خدمة عن بُعد':'جديد')+' من '+bd(o.cust),nm(o)+(o.price?' · '+egp(o.price):'')+(o.pm?' · وصل تحويل بنفس المبلغ':o.r.proof_url?' · معاه صورة تحويل':''),'راجعه','det(\''+o.id+'\')',0,'det(\''+o.id+'\')']));
  if(rest.length>4)Q.push(['wn','ord','كمان '+cnt(rest.length-4,'طلب جديد','طلبين جداد','طلبات جديدة','طلب جديد'),'مستنيين مراجعة','شوفهم','go(\'ord\',\'new\')']);
  supWait().slice(0,4).forEach(x=>{const o=byId[x.order_id],st=supState(x);Q.push([st[1],'truck',nm(o),st[0]+' · '+supWhy(x),'شوفه','supOp(\''+x.id+'\')',1,'supOp(\''+x.id+'\')']);});
  if(supLow())Q.push(['wn','truck','رصيدك عند المورد '+egp(S.sup.set.balance),'قرّب يخلص، والطلبات هتقف لو ما كفّاش','اشحن','topup()']);
  hand.slice(0,5).forEach(o=>{const n=stockOf(o).length;Q.push(['ac','key','سلّم '+bd(o.tool),bd(o.cust)+' · '+esc(o.plan)+(n?' · عندك '+n+' في المخزون':'')+(Date.now()-o.up>72e5?' · متأخر '+ago(o.up):''),'سلّم','dlv(\''+o.id+'\')',1,'det(\''+o.id+'\')']);});
  if(hand.length>5)Q.push(['ac','key','كمان '+cnt(hand.length-5,'طلب','طلبين','طلبات','طلب')+' للتسليم','','شوفهم','go(\'ord\',\'work\')']);
  stockGroups().filter(g=>g.left<=(S.set?S.set.low_stock:2)).slice(0,3).forEach(g=>Q.push(['bad','box','مخزون '+bd(g.tool)+' '+esc(g.plan)+(g.left?' قرّب يخلص':' خلص'),g.left?'باقي '+g.left:'التسليم التلقائي واقف للباقة دي','زوّد','stk('+js(g.tool)+','+js(g.plan)+')']));
  const loss=(S.sup&&S.sup.svc)?supMine().filter(x=>x.s&&x.s.available!==false&&x.price!=null&&x.w!=null&&x.w<=0):[];
  if(loss.length)Q.push(['bad','truck',cnt(loss.length,'باقة بقت خسارة','باقتين بقوا خسارة','باقات بقت خسارة','باقة بقت خسارة'),'المورد غلّى وسعرك ثابت — ظبّط السعر أو وقّف البيع','ظبّطها','lossGo()']);
  const dead=S.offers.filter(o=>o.active&&!offerLive(o)).length,ren=renewals().filter(o=>Date.parse(o.r.expires_at)<Date.now()+3*864e5&&!o.r.renew_notified_at).length;
  if(dead)Q.push(['wn','tag',cnt(dead,'عرض انتهى','عرضين انتهوا','عروض انتهت','عرض انتهى'),S.offers.some(offerLive)?'مش ظاهرين للزباين':'صفحة العروض فاضية عند الزباين','شوفهم','go(\'tool\',\'offers\')']);
  if(ren)Q.push(['ac','bell',cnt(ren,'اشتراك هيخلص','اشتراكين هيخلصوا','اشتراكات هتخلص','اشتراك هيخلص'),'خلال 3 أيام','فكّرهم','go(\'ppl\',\'ren\')']);
  const seen=Math.max(0,...S.phones.map(p=>p.last_seen_at?Date.parse(p.last_seen_at):0));
  if(S.phones.length&&seen&&Date.now()-seen>6*36e5)Q.push(['bad','phone','موبايل التحويلات مش متصل','آخر اتصال '+ago(seen),'شوفه','phones()']);
  const pct=yes?Math.round((today-yes)/yes*100):0;
  const A=[['auto_confirm','تأكيد الدفع'],['auto_deliver','تسليم البيانات'],['renew_reminders','تذكير التجديد'],['daily_report','تقرير كل يوم']];
  return head('أهلاً')+'<div class="two"><div><div class="card kp"><div><span class="dim sm">مبيعات النهارده</span><div class="big">'+egp(today)+'</div><span class="sm">'+(yes?'<bdi dir="ltr" class="'+(pct<0?'dn':'up')+'">'+(pct>0?'+':'')+pct+'%</bdi> <span class="dim">عن امبارح</span>':'<span class="dim">امبارح مكانش فيه مبيعات</span>')+'</span><div class="bars" role="img" aria-label="مبيعات آخر 7 أيام">'+per.map((v,i)=>'<i class="'+(i===6?'t':'')+'" style="height:'+Math.round(v/mx*100)+'%" title="'+fmt(v)+' ج"></i>').join('')+'</div></div><div><div class="pair"><span class="dim">طلبات</span><b class="num">'+S.orders.filter(o=>dayKey(o.at)===days[6]).length+'</b></div><div class="pair"><span class="dim">مستنية</span><b class="num">'+(pend.length+work.length)+'</b></div><div class="pair"><span class="dim">الشهر</span><b class="num">'+fmt(month)+'</b></div></div></div>'+
   '<section class="sec"><div class="h"><h2>مستنيك دلوقتي</h2>'+(Q.length?'<span class="pill">'+Q.length+'</span>':'')+'</div>'+(Q.length?'<div class="card">'+Q.map(r=>'<div class="row"><span class="ic '+r[0]+'">'+ic(r[1])+'</span><span class="m"'+(r[7]?' onclick="'+r[7]+'"':'')+'><b>'+r[2]+'</b><small>'+r[3]+'</small></span><button class="btn '+(r[6]?'p':'')+'" onclick="'+r[5]+'">'+r[4]+'</button></div>').join('')+'</div>':empty('مفيش حاجة مستنياك','أول ما ييجي طلب هيظهر هنا'))+'</section></div>'+
   '<div><section class="sec first"><div class="h"><h2>شغال لوحده</h2><button class="lnk" onclick="go(\'set\')">تعديل</button></div><div class="card">'+A.map(([k,l])=>'<div class="row"><span class="m"><b>'+l+'</b></span>'+sw(S.set&&S.set[k],'auto(\''+k+'\')',l)+'</div>').join('')+'</div></section>'+(S.sup?'<section class="sec"><div class="h"><h2>المورد</h2></div><div class="card">'+row('truck',S.sup.set.enabled?'ok':'','رصيدك عنده '+(S.sup.set.balance==null?'مش معروف':egp(S.sup.set.balance)),'الشراء التلقائي '+(S.sup.set.enabled?'شغال':'مقفول'),'<span class="pill">افتح</span>','go(\'sup\')')+'</div></section>':'')+'<section class="sec"><div class="h"><h2>المتجر</h2></div>'+storeCard()+'</section></div></div>';
}
function storeCard(){const off=S.mnt&&S.mnt.maintenance;return '<div class="card"><div class="row"><span class="ic '+(off?'bad':'ok')+'">'+ic('home')+'</span><span class="m"><b>المتجر '+(off?'واقف':'شغال')+'</b><small>'+(off?'الزباين شايفين «جاري تحديث البيانات»':'بيستقبل طلبات')+'</small></span>'+sw(!off,'store_('+!!off+')','المتجر')+'</div></div>';}
function store_(on){const f=async()=>{S.mnt=await rpc('admin_set_maintenance',{p_on:!on});toast(on?'المتجر رجع شغال':'المتجر واقف للزباين');sheetOn?shut():draw();};if(on)run(null,f);else ask('توقف المتجر؟','الزباين هيشوفوا «جاري تحديث البيانات» ومحدش هيقدر يطلب، لحد ما تشغّله تاني.','وقّفه',f,1);}

// ---------- orders ----------
function orders(){return head('الطلبات')+find('oq','رقم طلب، عميل، أداة، أو رقم تحويل',oq,'oq')+seg(oseg,[['new','جديدة'],['work','للتسليم'],['done','اتسلّمت'],['off','ملغية']].map(([k,l])=>[k,l,S.orders.filter(o=>SEG[k].includes(o.status)).length]),'oseg')+'<div id="body">'+ordList()+'</div>';}
function ordList(){
  const s=norm(latin(oq)),L=S.orders.filter(o=>s?[o.id,o.tool,o.plan,o.cust,o.r.sender,o.phone].some(v=>norm(latin(v)).includes(s)):SEG[oseg].includes(o.status));
  if(!L.length)return empty(s?'مفيش طلب بالكلام ده':{new:'مفيش طلبات جديدة',work:'مفيش حاجة للتسليم',done:'لسه مفيش طلبات اتسلّمت',off:'مفيش طلبات ملغية'}[oseg],s?'جرّب رقم الطلب أو اسم العميل':'');
  return '<div class="card">'+L.slice(0,oLim).map(o=>{const st=ST[o.status],tags=[(s||o.status==='refunded'||o.status==='processing')&&'<span class="pill '+st[1]+'">'+st[0]+'</span>',o.pic&&'<span class="pill bad">نفس صورة طلب تاني</span>',o.dup&&!SEG.off.includes(o.status)&&'<span class="pill wn">ممكن يكون مكرر</span>',o.r.auto_delivered&&'<span class="pill ok">اتسلّم لوحده</span>',supOf(o)&&SEG.work.includes(o.status)&&'<span class="pill '+supState(supOf(o))[1]+'">المورد: '+supState(supOf(o))[0]+'</span>',o.status==='pending'&&o.pm&&!o.pm.strong&&'<span class="pill wn">وصل تحويل بنفس المبلغ</span>'].filter(Boolean).join(' ');
    return '<div class="ord"><button class="row" onclick="det('+js(o.id)+')">'+logo(o.t,o.tool)+'<span class="m"><b>'+bd(o.tool)+' · '+esc(o.plan)+'</b><small>'+bd(o.cust)+' · '+ago(o.at)+(o.r.close_reason?' · '+esc(o.r.close_reason):'')+'</small>'+(tags?'<span class="tags">'+tags+'</span>':'')+'</span><b>'+(o.price?egp(o.price):'بالاتفاق')+'</b></button>'+
     (o.status==='pending'?'<div class="r2"><button class="btn p" onclick="pay(\''+o.id+'\',this)">'+(o.r.remote?'اقبل الطلب':o.pm&&o.pm.strong?'التحويل وصل، أكّد':'أكّد الدفع')+'</button><button class="btn d" onclick="rej(\''+o.id+'\')">رفض</button></div>':SEG.work.includes(o.status)&&supOf(o)?'<div class="r2"><button class="btn '+(supBusy(supOf(o))?'':'p')+'" onclick="supOp(\''+supOf(o).id+'\')">تفاصيل الشراء</button></div>':SEG.work.includes(o.status)?'<div class="r2"><button class="btn p" onclick="dlv(\''+o.id+'\')">'+(o.r.remote?'خلّصته':'سلّم البيانات')+'</button></div>':'')+'</div>';}).join('')+'</div>'+(L.length>oLim?'<button class="btn w sec" onclick="oLim+=30;list()">عرض المزيد</button>':'');
}
// what the customer wrote for the plan, each with a tap to copy; older orders have only the two account columns
const DATAK={user:'يوزر الأداة',email:'إيميل الأداة',semail:'الإيميل / السيريال',pass:'باسورد الأداة',serial:'السيريال',imei:'IMEI / سيريال',uvid:'UltraViewer ID',uvpass:'باسورد UltraViewer',phone:'واتساب التفعيل',login:'اليوزر أو الإيميل',lock:'كود القفل',player:'ID اللاعب',link:'اللينك',tg:'تليجرام',country:'البلد',domain:'الدومين',qty:'الكمية',imei1:'IMEI 1',imei2:'IMEI 2',note:'ملاحظات'};
const dataOf=r=>r.tool_data||{...(r.tool_account_username?{user:r.tool_account_username}:{}),...(r.tool_account_email?{email:r.tool_account_email}:{})};
const dataKv=r=>{const d=dataOf(r);return [...Object.keys(DATAK),...Object.keys(d).filter(k=>k!=='missing'&&!DATAK[k])].filter(k=>d[k]).map(k=>kv(DATAK[k]||bd(k),'<button class="lnk" dir="ltr" data-v="'+esc(d[k])+'" onclick="copy(this.dataset.v)">'+esc(d[k])+'</button>')).join('')+((d.missing||[]).length?'<div class="note">العميل ما كتبش: '+d.missing.map(k=>DATAK[k]||esc(k)).join('، ')+'. اطلبها منه قبل التنفيذ.</div>':'');};
const okProof=u=>[CATALOG_URL,ORDERS_URL].some(b=>String(u||'').startsWith(b+'/storage/v1/object/')); // the customer sends this link: only our own storage is opened
const kv=(l,v)=>'<div class="kv"><span>'+l+'</span><b>'+v+'</b></div>';
function det(id){
  const o=byId[id];if(!o)return;const r=o.r,p=o.pm&&o.pm.p,n={pending:0,paid:2,processing:2,completed:4}[o.status],m=r.remote,d=r.delivery;
  sheet('<h3>'+bd(o.tool)+' · '+esc(o.plan)+'</h3><span class="pill '+ST[o.status][1]+'">'+ST[o.status][0]+'</span> <button class="lnk num" dir="ltr" onclick="copy('+js(o.id)+')">#'+esc(o.id)+'</button>'+
   (n==null?'':'<div class="steps">'+['وصل','الدفع','التنفيذ','التسليم'].map((s,i)=>'<div class="'+(i<n?'dn':i===n?'nw':'')+'">'+s+'</div>').join('')+'</div>')+
   (o.pic?'<div class="note bad">نفس صورة التحويل اتبعتت في طلب <bdi dir="ltr">#'+esc(o.pic)+'</bdi></div>':'')+(o.dup&&!SEG.off.includes(o.status)?'<div class="note">ممكن يكون مكرر مع طلب <button class="lnk" dir="ltr" onclick="det('+js(o.dup)+')">#'+esc(o.dup)+'</button></div>':'')+
   kv('العميل',bd(o.cust)+(o.tgl?' <span class="pill ok">تليجرام</span>':''))+kv('المبلغ',o.price?egp(o.price)+(o.bal?' · من رصيده '+egp(o.bal):''):'بالاتفاق')+(m?'':kv('الدفع',bd(r.payment_method)))+
   (m?kv('الجهاز',bd(m.device))+kv(m.program==='ultraviewer'?'UltraViewer':'AnyDesk','<button class="lnk" dir="ltr" onclick="copy('+js(m.id)+')">'+esc(m.id)+'</button>')+(m.pass?kv('باسورد الاتصال',bd(m.pass)):''):kv('المحوّل منه','<bdi dir="ltr">'+esc(r.sender)+'</bdi>'))+
   (r.tool_account_type?kv('حساب الأداة',r.tool_account_type==='new'?'حساب جديد':'تجديد'):'')+dataKv(r)+
   (p?kv('التحويل اللي وصل',egp(p.amount)+' من '+bd(p.sender||'مش مكتوب')+' · '+ago(Date.parse(p.received_at)))+(o.pm.strong?'':'<div class="note">المبلغ مطابق بس الرقم مختلف أو مش واضح. راجعه قبل ما تأكّد.</div>'):'')+
   kv('وقت الطلب',fdate(o.at))+(r.expires_at?kv('بيخلص',fdate(r.expires_at)):'')+(r.close_reason?kv('السبب',esc(r.close_reason)):'')+(r.auto_paid?kv('الدفع','اتأكد لوحده'):'')+(supOp_(o)?kv('المورد','<button class="lnk" onclick="supOp(\''+supOp_(o).id+'\')">'+supState(supOp_(o))[0]+'</button>'):'')+
   (r.proof_url&&!okProof(r.proof_url)?'<div class="note bad">رابط صورة التحويل من مكان مش معروف، فما عرضناهوش. راجع التحويل بنفسك.</div>':'')+(okProof(r.proof_url)?'<a class="proof" href="'+esc(r.proof_url)+'" target="_blank" rel="noopener"><img src="'+esc(r.proof_url)+'" alt="صورة التحويل"></a>':'')+
   (d?'<div class="msg"><b>بيانات التفعيل</b>'+(d.user?'\nاليوزر: '+esc(d.user):'')+(d.pass?'\nالباسورد: '+esc(d.pass):'')+(d.note?'\n'+esc(d.note):'')+'</div>':'')+
   (o.status==='pending'?'<button class="btn p w mt" onclick="pay(\''+o.id+'\',this)">'+(m?'اقبل الطلب':'أكّد الدفع')+'</button>':SEG.work.includes(o.status)&&supOf(o)&&supBusy(supOf(o))?'<div class="note">بيتشري من المورد دلوقتي وهيتسلّم لوحده. ما تشتريهوش بإيدك.</div>':SEG.work.includes(o.status)?'<button class="btn p w mt" onclick="dlv(\''+o.id+'\')">'+(m?'خلّصته':'سلّم البيانات')+'</button>':o.status==='completed'&&!m?'<button class="btn w mt" onclick="dlv(\''+o.id+'\')">عدّل بيانات التفعيل</button>':'')+
   '<div class="g2">'+(o.phone?'<a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+o.phone+'">'+ic('chat')+'كلّمه</a>':'<button class="btn" disabled>مفيش رقم</button>')+(SEG.new.concat(SEG.work).includes(o.status)?'<button class="btn d" onclick="rej(\''+o.id+'\')">'+(o.status==='pending'?'رفض':'استرداد')+'</button>':'<button class="btn" onclick="shut()">قفل</button>')+'</div>');
}
// WhatsApp texts; customers linked to Telegram already got the message from the bot
function waText(o,k){
  if(o.msg)return o.msg;
  const hi='أهلاً'+(o.c?' '+o.cust:'')+' 👋\n',t='🛠️ '+o.tool+' — '+o.plan,d=o.r.delivery;
  if(k==='paid')return hi+'تم تأكيد الدفع لطلبك رقم '+o.id+' ✅\n'+t+(o.price?'\n💰 '+fmt(o.price)+' ج.م':'')+'\nجاري التنفيذ دلوقتي، وهنبلغك أول ما يخلص.\nالعالمي Store';
  if(k==='closed')return hi+'طلبك رقم '+o.id+(o.status==='refunded'?' اترد':' اتلغى')+'\n'+t+(o.r.close_reason?'\nالسبب: '+o.r.close_reason:'')+'\nلو فيه غلط ابعتلنا وهنراجعه.\nالعالمي Store';
  if(k==='renew')return hi+'اشتراكك في '+o.tool+' ('+o.plan+') بيخلص يوم '+fday(o.r.expires_at)+' ⏰\nتحب نجددهولك؟\nالعالمي Store';
  return hi+'طلبك رقم '+o.id+' اتسلّم ✅\n'+t+(d?(o.c?'\n🔑 بيانات التفعيل في حسابك على الموقع (حسابي ← الطلبات).':'\n🔑 بيانات التفعيل:'+(d.user?'\nاليوزر: '+d.user:'')+(d.pass?'\nالباسورد: '+d.pass:'')+(d.note?'\n'+d.note:'')):'')+'\nشكراً لثقتك، ولو احتجت أي حاجة إحنا موجودين.\nالعالمي Store';
}
function tell(o,k,title){
  if(o.tgl||!o.phone){toast(title+(o.tgl?'، والعميل وصلته رسالة على تليجرام':''));if(sheetOn)shut();else draw();return;}
  const m=waText(o,k);sheet('<h3>'+title+'</h3><p class="dim sm">العميل مش مربوط بتليجرام. الرسالة جاهزة للواتساب:</p><div class="msg" dir="auto">'+esc(m)+'</div><div class="g2"><a class="btn p" target="_blank" rel="noopener" href="https://wa.me/'+o.phone+'?text='+encodeURIComponent(m)+'" onclick="setTimeout(shut,300)">'+ic('chat')+'ابعتها</a><button class="btn" onclick="shut()">بعدين</button></div>');
}
function local(o,x){Object.assign(o.r,x,{updated_at:new Date().toISOString()});build();return byId[o.id];}
function pay(id,btn){const o=byId[id];if(!o||o.status!=='pending')return;
  const f=async()=>{
    const p=o.pm&&o.pm.p;
    if(p){await rpc('admin_confirm_payment',{p_inbox:p.id,p_order:o.id});p.status='confirmed';p.order_id=o.id;if(p.twin&&p.twin.status==='new'){p.twin.status='ignored';rpc('admin_set_payment_status',{p_inbox:p.twin.id,p_status:'ignored'}).catch(()=>{});}}
    else await fn('storefront-api',{action:'admin_update_order',order_id:o.id,status:'paid'});
    tell(local(o,{status:'paid'}),'paid',o.r.remote?'الطلب اتقبل':'الدفع اتأكد');};
  // no transfer seen, or one from another number: make sure before saying "paid"
  if(!o.r.remote&&o.price>0&&!(o.pm&&o.pm.strong)&&o.bal<o.price)return ask('الفلوس وصلت فعلاً؟',(o.pm?'وصل تحويل بنفس المبلغ بس من رقم مختلف أو مش واضح.':'مفيش تحويل وصل بالمبلغ ده على موبايل التحويلات.')+'\nراجع محفظتك الأول، المطلوب '+fmt(o.price-o.bal)+' ج.','أيوه، أكّد',f);
  run(btn,f);
}
const WHY=['التحويل ما وصلش','المبلغ ناقص','الأداة مش متاحة دلوقتي','طلب مكرر'];
function rej(id){const o=byId[id],back=o.status!=='pending';
  sheet('<h3>'+(back?'ليه هترد الطلب؟':'ليه بترفض الطلب؟')+'</h3><p class="dim sm">السبب هيوصل للعميل</p><div class="why">'+WHY.map(w=>'<button aria-pressed="false" onclick="pick(this)">'+w+'</button>').join('')+'</div><input class="inp" id="rw" maxlength="300" placeholder="أو اكتب سبب تاني" oninput="document.querySelectorAll(\'.why button\').forEach(b=>b.setAttribute(\'aria-pressed\',b.textContent===this.value));$(\'rj\').disabled=!this.value.trim()">'+(back&&o.bal?'<div class="note">رصيد '+egp(o.bal)+' هيرجع لحساب العميل لوحده.</div>':back?'<div class="note">رجّع الفلوس للعميل بنفسك من المحفظة.</div>':'')+'<div class="g2"><button class="btn d" id="rj" disabled>'+(back?'رد الطلب':'ارفض الطلب')+'</button><button class="btn" onclick="shut()">رجوع</button></div>');
  $('rj').onclick=e=>run(e.currentTarget,async()=>{const w=$('rw').value.trim(),st=await rpc('admin_close_order',{p_order_id:o.id,p_reason:w});tell(local(o,{status:st,close_reason:w}),'closed',st==='refunded'?'الطلب اترد':'الطلب اترفض');});
}
function pick(b){b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('rw').value=b.textContent;$('rj').disabled=false;}
function dlv(id,manual){const o=byId[id],d=o.r.delivery||{},done=o.status==='completed',st=done?[]:stockOf(o),s=st[0];
  if(o.r.remote)return ask('الخدمة خلصت؟','هيوصل للعميل إن طلبه خلص.','أيوه، خلصت',async()=>{await rpc('admin_deliver_order',{p_order_id:o.id,p_delivery:null});tell(local(o,{status:'completed'}),'completed','الطلب خلص');});
  const T='<h3>'+(done?'تعديل بيانات ':'تسليم ')+bd(o.tool)+'</h3><p class="dim sm">'+bd(o.cust)+' · '+esc(o.plan)+(o.r.tool_account_type==='renew'?' · تجديد':'')+'</p>'+dataKv(o.r);
  if(s&&!manual){sheet(T+'<div class="msg" style="margin:12px 0"><b>من المخزون (باقي '+st.length+')</b>'+(s.username?'\nاليوزر: '+esc(s.username):'')+(s.password?'\nالباسورد: '+esc(s.password):'')+(s.note?'\n'+esc(s.note):'')+'</div><button class="btn p w" id="ds">سلّم دي دلوقتي</button><button class="btn w mt" onclick="dlv(\''+o.id+'\',1)">أكتب بيانات تانية</button>');
    $('ds').onclick=e=>run(e.currentTarget,async()=>{const x=await rpc('admin_deliver_from_stock',{p_order_id:o.id});await loadStock();tell(local(o,{status:'completed',delivery:x}),'completed','اتسلّم');});return;}
  sheet(T+'<div class="stack">'+field('du','اليوزر',d.user,'dir="ltr" autocomplete="off" maxlength="200"')+field('dp','الباسورد',d.pass,'dir="ltr" autocomplete="off" maxlength="200"')+'<label class="fl"><span>ملاحظة (اختياري)</span><textarea id="dn" rows="2" maxlength="1000">'+esc(d.note||'')+'</textarea></label></div><button class="btn p w" id="ds">'+(done?'احفظ وابعت للعميل':'سلّم وابعت للعميل')+'</button>');
  $('ds').onclick=e=>run(e.currentTarget,async()=>{const x={user:$('du').value.trim(),pass:$('dp').value.trim(),note:$('dn').value.trim()};
    if(!x.user&&!x.pass&&!x.note)return toast('اكتب اليوزر أو الباسورد أو ملاحظة',true);
    const r=await rpc(done?'admin_set_order_delivery':'admin_deliver_order',{p_order_id:o.id,p_delivery:x});tell(local(o,{status:'completed',delivery:r||x}),'completed',done?'البيانات اتحدّثت':'اتسلّم');});
}

// ---------- tools ----------
function tools(){return head('الأدوات')+seg(tseg,[['price','الأسعار'],['offers','العروض'],['codes','أكواد الخصم'],['stock','المخزون']],'tseg')+'<div id="body">'+toolList()+'</div>';}
function toolList(){return {price:priceTab,offers:offerTab,codes:codeTab,stock:stockTab}[tseg]();}
function priceTab(){
  const s=norm(tq),L=S.tools.filter(t=>!s||norm(t.name).includes(s));
  return '<div class="card rate"><span class="m"><b>سعر الدولار</b><small class="dim">يحسب سعر الدولار لكل الباقات مرة واحدة</small></span><input id="rt" inputmode="decimal" value="'+rate()+'" aria-label="سعر الدولار بالجنيه"><button class="btn p" onclick="usd()">احسب الكل</button></div><div class="sec">'+find('tq','اسم الأداة',tq,'tq')+'<div class="card">'+(L.map(t=>{const p=plansOf(t.id).filter(x=>x.active&&x.price!=null),m=p.filter(x=>!x.usd_unit),v=(m.length?m:p).map(x=>Number(x.price));return '<div class="row">'+logo(t)+'<button class="m" onclick="tool_(\''+t.id+'\')"><b>'+bd(t.name)+'</b><small>'+(v.length?'من '+egp(Math.min(...v)):'السعر بالواتساب')+' · '+cnt(plansOf(t.id).filter(x=>x.active).length,'باقة','باقتين','باقات','باقة')+'</small></button>'+sw(t.active,'togTool(\''+t.id+'\',this)',t.name)+'</div>';}).join('')||'<div class="row dim">مفيش أداة بالاسم ده</div>')+'</div></div><button class="btn p w sec" onclick="tool_()">أداة جديدة</button><a class="btn w mt" href="../tools/">ترتيب الأدوات والأجهزة المدعومة</a>';
}
function togTool(id,b){run(b,async()=>{const t=S.tools.find(x=>x.id===id),v=!t.active;if(v&&!plansOf(id).some(p=>p.active))return toast('ضيف باقة ظاهرة الأول',true);await q(catalogSb.from('catalog_tools').update({active:v}).eq('id',id).select('id'));t.active=v;toast(v?'الأداة ظهرت في المتجر':'الأداة اختفت من المتجر');list();});}
function usd(){
  const v=Number(latin($('rt').value));if(!(v>=1&&v<=1000))return toast('اكتب سعر الدولار بالجنيه، مثلاً 56',true);localStorage.setItem(RATE_KEY,v);
  const ch=S.plans.filter(p=>Number(p.price)>0).map(p=>({p,n:usdOf(p.price),t:S.tools.find(t=>t.id===p.tool_id)})).filter(x=>x.t&&(Number(x.p.usd)!==x.n||x.p.usd_unit));
  const of=S.offers.filter(o=>Number(o.offer_price)>0&&Number(o.offer_usd)!==usdOf(o.offer_price));
  if(!ch.length&&!of.length)return toast('كل الأسعار محسوبة صح على '+v+' ج');
  sheet('<h3>'+cnt(ch.length,'سعر هيتغيّر','سعرين هيتغيّروا','أسعار هتتغيّر','سعر هيتغيّر')+'</h3><p class="dim sm">الدولار بـ '+fmt(v)+' ج، والتقريب لأقرب نص دولار لفوق</p><div class="chg">'+ch.map(x=>'<div class="kv"><span>'+bd(x.t.name)+' · '+esc(planName(x.p))+'</span><b dir="ltr"><s class="dim">'+(x.p.usd==null?'—':esc(x.p.usd)+(x.p.usd_unit?' '+esc(x.p.usd_unit):'$'))+'</s> → '+x.n+'$</b></div>').join('')+'</div><button class="btn p w mt" id="us">احفظ الأسعار الجديدة</button>');
  $('us').onclick=e=>run(e.currentTarget,async()=>{
    const jobs=[...ch.map(x=>()=>q(catalogSb.from('catalog_plans').update({usd:x.n,usd_unit:null}).eq('id',x.p.id).select('id')).then(()=>{x.p.usd=x.n;x.p.usd_unit=null;})),...of.map(o=>()=>q(catalogSb.from('catalog_offers').update({offer_usd:usdOf(o.offer_price)}).eq('id',o.id).select('id')).then(()=>{o.offer_usd=usdOf(o.offer_price);}))];
    let bad=0;for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(j=>j().catch(()=>{bad++;})));
    if(bad)return toast(bad+' سعر ما اتحفظش، دوس تاني تكمّل الباقي',true);toast('أسعار الدولار اتحدّثت');shut();});
}
// tool editor
let ed=null,edP=[],edF=null;
function tool_(id){const t=id?S.tools.find(x=>x.id===id):{name:'',category_key:(S.cats[0]||{}).key,active:true};ed={...t};edF=null;edP=id?plansOf(id).map(p=>({...p})):[];if(!edP.length)edP.push(blank());edDraw();}
const blank=()=>({_new:1,active:true,duration_ar:'',duration_en:'',sort_order:edP.length?Math.max(...edP.map(p=>p.sort_order||0))+1:0});
function edDraw(){
  sheet('<h3>'+(ed.id?'تعديل '+bd(ed.name):'أداة جديدة')+'</h3><div class="logoe">'+logo(edF?{logo_url:edF.url}:ed,ed.name)+'<label class="btn">غيّر اللوجو<input type="file" accept="image/png,image/jpeg,image/webp" hidden onchange="logoPick(this)"></label></div><div class="stack">'+field('en','اسم الأداة',ed.name,'maxlength="80" dir="auto"')+'<label class="fl"><span>القسم</span><select class="inp" id="ec">'+S.cats.map(c=>'<option value="'+esc(c.key)+'"'+(c.key===ed.category_key?' selected':'')+'>'+esc(c.name_ar)+'</option>').join('')+'</select></label></div><div class="h2r"><h2>الباقات</h2><button class="lnk" onclick="edRead();edP.push(blank());edDraw()">+ باقة</button></div>'+
   edP.map((p,i)=>p._del?'':'<div class="plan'+(p.active?'':' offp')+'" data-i="'+i+'"><div class="g2">'+'<label class="fl"><span>المدة</span><input class="inp" data-k="duration_ar" value="'+esc(p.duration_ar)+'" placeholder="شهر" maxlength="80"></label><label class="fl"><span>بالإنجليزي</span><input class="inp" dir="ltr" data-k="duration_en" value="'+esc(p.duration_en)+'" placeholder="1 month" maxlength="80"></label><label class="fl"><span>السعر بالجنيه</span><input class="inp" inputmode="decimal" data-k="price" value="'+esc(p.price??'')+'" placeholder="فاضي = واتساب"></label><label class="fl"><span>بالدولار</span><input class="inp" inputmode="decimal" data-k="usd" value="'+esc(p.usd??'')+'" placeholder="يتحسب لوحده"></label></div><label class="fl"><span>ملاحظة للزبون (اختياري)</span><input class="inp" data-k="note_ar" value="'+esc(p.note_ar||'')+'" maxlength="160"></label><div class="pair mt"><span class="dim sm">'+(p.active?'ظاهرة في المتجر':'مخفية')+'</span>'+(p._new?'<button class="lnk bad" onclick="edRead();edP['+i+']._del=1;edDraw()">شيلها</button>':sw(p.active,'edRead();edP['+i+'].active=!edP['+i+'].active;edDraw()','ظهور الباقة'))+'</div></div>').join('')+
   '<div class="pair mt"><b>الأداة ظاهرة في المتجر</b>'+sw(ed.active,'edRead();ed.active=!ed.active;edDraw()','ظهور الأداة')+'</div><button class="btn p w mt" id="es">احفظ</button>');
  $('es').onclick=e=>run(e.currentTarget,saveTool);
}
function edRead(){ed.name=$('en').value.trim();ed.category_key=$('ec').value;document.querySelectorAll('.plan').forEach(el=>{const p=edP[+el.dataset.i];el.querySelectorAll('[data-k]').forEach(x=>{const k=x.dataset.k;if(k==='price'||k==='usd'){const v=latin(x.value);p[k]=v===''?null:v;}else p[k]=x.value.trim()||(k==='note_ar'?null:'');});});}
async function logoPick(inp){
  const f=inp.files[0];if(!f)return;edRead();
  try{const b=await createImageBitmap(f),k=Math.min(1,256/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
    const blob=await new Promise((y,n)=>c.toBlob(x=>x?y(x):n(1),'image/webp',.9));edF={blob,url:URL.createObjectURL(blob)};edDraw();toast('اللوجو هيتغيّر لما تحفظ');}catch(e){toast('الصورة دي مش بتفتح، جرّب صورة تانية',true);}
}
async function saveTool(){
  edRead();const live=edP.filter(p=>!p._del),old=ed.id&&S.tools.find(t=>t.id===ed.id);
  if(!ed.name)return toast('اكتب اسم الأداة',true);
  if(S.tools.some(t=>t.id!==ed.id&&norm(t.name)===norm(ed.name)))return toast('فيه أداة تانية بنفس الاسم',true);
  for(const p of live){if(!p.duration_ar)return toast('فيه باقة من غير مدة',true);for(const k of ['price','usd'])if(p[k]!=null&&!(Number(p[k])>0))return toast('السعر لازم يكون رقم أكبر من صفر ('+p.duration_ar+')',true);}
  if(ed.active&&!live.some(p=>p.active))return toast('لازم باقة ظاهرة واحدة على الأقل',true);
  const seen={};for(const p of live.filter(p=>p.active)){const k=norm(planName(p));if(seen[k])return toast('فيه باقتين بنفس الاسم «'+planName(p)+'». فرّق بينهم عشان العميل يفهم',true);seen[k]=1;}
  let key=ed.key;if(!key){const b=ed.name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40)||'tool';key=b;for(let n=2;S.tools.some(t=>t.key===key);n++)key=b+'_'+n;}
  if(edF){const path=key+'-'+Date.now()+'.webp';const {error}=await catalogSb.storage.from('tool-logos').upload(path,edF.blob,{contentType:'image/webp',cacheControl:'31536000'});if(error)throw error;ed.logo_url=catalogSb.storage.from('tool-logos').getPublicUrl(path).data.publicUrl;edF=null;}
  const base={name:ed.name,category_key:ed.category_key,logo_url:ed.logo_url||null};
  // a new tool stays hidden until its plans are saved; saving again continues the same tool
  if(!ed.id){const t=await q(catalogSb.from('catalog_tools').insert({...base,key,active:false,sort_order:Math.max(-1,...S.tools.map(t=>t.sort_order||0))+1,...(ed.logo_url?{}:{logo_text:ed.name.replace(/[^A-Za-z0-9]/g,'').slice(0,3).toUpperCase()||'?',logo_bg:'#7C4DFF'})}).select().single());ed.id=t.id;ed.key=key;}
  const clean=p=>({duration_ar:p.duration_ar,duration_en:p.duration_en||'',price:p.price==null?null:Number(p.price),usd:p.usd!=null?Number(p.usd):p.price!=null?usdOf(p.price):null,usd_unit:p.usd==null?null:p.usd_unit||null,short_ar:p.short_ar||null,short_en:p.short_en||null,note_ar:p.note_ar||null,note_en:p.note_en||null,active:!!p.active,sort_order:p.sort_order||0});
  const add=live.filter(p=>p._new);
  if(add.length){const r=await q(catalogSb.from('catalog_plans').insert(add.map(p=>({...clean(p),tool_id:ed.id}))).select('id'));add.forEach((p,i)=>{p.id=r[i].id;p._new=0;});}
  await Promise.all(live.filter(p=>!add.includes(p)).map(p=>q(catalogSb.from('catalog_plans').update(clean(p)).eq('id',p.id).select('id'))));
  await q(catalogSb.from('catalog_tools').update({...base,active:ed.active}).eq('id',ed.id).select('id'));
  // ready stock follows a renamed tool or plan
  if(old&&old.name!==ed.name)await q(odb('delivery_stock').update({tool:ed.name}).eq('tool',old.name).select('id'));
  for(const p of live){const b=S.plans.find(x=>x.id===p.id);if(b&&planName(b)!==planName(p))await q(odb('delivery_stock').update({plan:planName(p)}).eq('tool',ed.name).eq('plan',planName(b)).select('id'));}
  await Promise.all([loadCatalog(),loadStock()]);build();toast('اتحفظ، والمتجر اتحدّث');shut();
}
// offers
const planPick=(id,sel,all)=>'<label class="fl"><span>الباقة</span><select class="inp" id="'+id+'">'+S.tools.filter(t=>all||t.active).map(t=>'<optgroup label="'+esc(t.name)+'">'+plansOf(t.id).filter(p=>p.active||p.id===sel).map(p=>'<option value="'+p.id+'"'+(p.id===sel?' selected':'')+'>'+esc(t.name+' · '+planName(p))+(p.price?' — '+fmt(p.price)+' ج':'')+'</option>').join('')+'</optgroup>').join('')+'</select></label>';
const planOf=id=>{const p=S.plans.find(x=>x.id===id);return {p,t:p&&S.tools.find(t=>t.id===p.tool_id)};};
function offerTab(){const L=[...S.offers].sort((a,b)=>offerLive(b)-offerLive(a));
  return (L.length?'<div class="card">'+L.map(o=>{const {p,t}=planOf(o.plan_id),lv=offerLive(o),past=o.expires_at&&new Date(o.expires_at)<=new Date();return '<div class="row">'+logo(t,'?')+'<button class="m" onclick="offer(\''+o.id+'\')"><b>'+(t?bd(t.name)+' · '+esc(planName(p)):'باقة محذوفة')+'</b><small>'+egp(o.offer_price)+(p?' بدل '+egp(p.price):'')+(lv&&o.expires_at?' · بيخلص '+until(Date.parse(o.expires_at)):'')+'</small></button><span class="pill '+(lv?'ok':'bad')+'">'+(lv?'شغال':past?'انتهى':'متوقف')+'</span>'+(lv||!p?'':'<button class="btn" onclick="again(\''+o.id+'\',this)">جدّده</button>')+'</div>';}).join('')+'</div>':empty('مفيش عروض','العرض بيظهر في أول صفحة المتجر وفي تبويب العروض'))+'<button class="btn p w sec" onclick="offer()">عرض جديد</button>';}
function again(id,b){run(b,async()=>{const u=new Date(Date.now()+7*864e5).toISOString();await q(catalogSb.from('catalog_offers').update({expires_at:u,active:true}).eq('id',id).select('id'));Object.assign(S.offers.find(o=>o.id===id),{expires_at:u,active:true});toast('العرض رجع شغال لمدة أسبوع');list();});}
function offer(id){const o=id?S.offers.find(x=>x.id===id):{active:true,expires_at:new Date(Date.now()+7*864e5).toISOString()};
  sheet('<h3>'+(id?'تعديل العرض':'عرض جديد')+'</h3><div class="stack mt">'+planPick('op',o.plan_id)+field('oc','سعر العرض بالجنيه',o.offer_price,'inputmode="decimal"')+field('oe','بيخلص إمتى',toLocalInput(o.expires_at),'type="datetime-local"')+'</div><button class="btn p w" id="os">احفظ العرض</button>'+(id?'<div class="g2"><button class="btn" id="oo">'+(o.active?'وقّفه':'شغّله')+'</button><button class="btn d" id="ox">امسحه</button></div>':''));
  const save=async act=>{const pid=$('op').value,{p}=planOf(pid),v=Number(latin($('oc').value)),e=$('oe').value;
    if(!(v>0))return toast('اكتب سعر العرض',true);if(p&&Number(p.price)&&v>=Number(p.price))return toast('سعر العرض لازم يكون أقل من '+fmt(p.price)+' ج',true);if(act&&e&&new Date(e)<=new Date())return toast('ميعاد الانتهاء عدّى، اختار ميعاد جاي',true);
    const r={plan_id:pid,offer_price:v,offer_usd:usdOf(v),expires_at:e?new Date(e).toISOString():null,active:act};
    await q(id?catalogSb.from('catalog_offers').update(r).eq('id',id).select('id'):catalogSb.from('catalog_offers').insert(r).select('id'));await loadCatalog();toast('العرض اتحفظ');shut();};
  $('os').onclick=e=>run(e.currentTarget,()=>save(id?o.active||true:true));
  if(id){$('oo').onclick=e=>run(e.currentTarget,()=>save(!o.active));$('ox').onclick=()=>ask('تمسح العرض؟','هيختفي من المتجر ومش هيرجع.','امسحه',async()=>{await q(catalogSb.from('catalog_offers').delete().eq('id',id).select('id'));await loadCatalog();toast('العرض اتمسح');shut();},1);}
}
// discount codes
const codeState=c=>c.expires_at&&new Date(c.expires_at)<=new Date()?'انتهى':c.max_uses!=null&&c.used_count>=c.max_uses?'خلص':c.active?'':'متوقف';
function codeTab(){return (S.codes.length?'<div class="card">'+S.codes.map(c=>{const s=codeState(c);return '<button class="row" onclick="code(\''+c.id+'\')"><span class="ic ac">'+ic('tag')+'</span><span class="m"><b dir="ltr" class="ltr">'+esc(c.code)+'</b><small>خصم '+egp(c.discount_amount)+' · اتستخدم '+c.used_count+(c.max_uses!=null?' من '+c.max_uses:'')+'</small></span><span class="pill '+(s?'bad':'ok')+'">'+(s||'شغال')+'</span></button>';}).join('')+'</div>':empty('مفيش أكواد خصم','الزبون بيكتب الكود وهو بيدفع'))+'<button class="btn p w sec" onclick="code()">كود جديد</button>';}
function code(id){const c=id?S.codes.find(x=>x.id===id):{active:true};
  sheet('<h3>'+(id?'تعديل الكود':'كود خصم جديد')+'</h3><div class="stack mt">'+field('cc','الكود',c.code,'dir="ltr" maxlength="60" autocomplete="off" style="text-transform:uppercase"')+field('ca','الخصم بالجنيه',c.discount_amount,'inputmode="decimal"')+field('cm','أقصى عدد مرات (فاضي = بدون حد)',c.max_uses,'inputmode="numeric"')+field('ce','بيخلص إمتى (اختياري)',toLocalInput(c.expires_at),'type="datetime-local"')+'</div><button class="btn p w" id="cs">احفظ الكود</button>'+(id?'<div class="g2"><button class="btn" id="co">'+(c.active?'وقّفه':'شغّله')+'</button><button class="btn d" id="cx">امسحه</button></div>':''));
  const save=async act=>{const k=$('cc').value.trim().toUpperCase(),v=Number(latin($('ca').value)),m=latin($('cm').value),e=$('ce').value,pr=S.plans.filter(p=>p.active&&Number(p.price)>0).map(p=>Number(p.price));
    if(k.length<2||/\s/.test(k))return toast('الكود لازم يكون كلمة واحدة من غير مسافات',true);if(S.codes.some(x=>x.code===k&&x.id!==id))return toast('الكود ده موجود قبل كده',true);if(!(v>0))return toast('اكتب قيمة الخصم',true);
    if(pr.length&&v>=Math.max(...pr))return toast('الخصم أكبر من أغلى سعر عندك',true);if(m&&!(Number.isInteger(Number(m))&&Number(m)>0))return toast('عدد المرات لازم يكون رقم صحيح أكبر من صفر',true);if(act&&e&&new Date(e)<=new Date())return toast('ميعاد الانتهاء عدّى، اختار ميعاد جاي',true);
    const r={code:k,discount_amount:v,max_uses:m?Number(m):null,expires_at:e?new Date(e).toISOString():null,active:act},f=async()=>{await q(id?odb('discount_codes').update(r).eq('id',id).select('id'):odb('discount_codes').insert(r).select('id'));await loadCodes();toast('الكود اتحفظ');shut();};
    const free=pr.filter(p=>p<=v).length;if(free)return ask('الخصم ده كبير',cnt(free,'باقة هتبقى','باقتين هيبقوا','باقات هتبقى','باقة هتبقى')+' ببلاش بالكود ده، عشان سعرها أقل من '+fmt(v)+' ج.','احفظه كده',f);await f();};
  $('cs').onclick=e=>run(e.currentTarget,()=>save(c.active));
  if(id){$('co').onclick=e=>run(e.currentTarget,()=>save(!c.active));$('cx').onclick=()=>ask('تمسح الكود؟','محدش هيقدر يستخدمه تاني.','امسحه',async()=>{await q(odb('discount_codes').delete().eq('id',id).select('id'));await loadCodes();toast('الكود اتمسح');shut();},1);}
}
// stock of ready activation details
function stockTab(){const G=stockGroups(),lo=S.set?S.set.low_stock:2;
  return '<p class="dim lead">بيانات تفعيل جاهزة. '+(S.set&&S.set.auto_deliver?'أول ما الدفع يتأكد، الزبون بيستلم واحدة لوحده خلال دقيقة.':'التسليم التلقائي مقفول، فبتسلّمها إنت بدوسة.')+'</p>'+(G.length?'<div class="card">'+G.map(g=>'<div class="row"><button class="m" onclick="stkList('+js(g.tool)+','+js(g.plan)+')"><b>'+bd(g.tool)+' · '+esc(g.plan)+'</b><small>باقي '+g.left+(g.used?' · اتسلّم '+g.used:'')+'</small><span class="stock"><i class="'+(g.left<=lo?'lo':'')+'" style="width:'+Math.round(g.left/Math.max(1,g.left+g.used)*100)+'%"></i></span></button><button class="btn" onclick="stk('+js(g.tool)+','+js(g.plan)+')">زوّد</button></div>').join('')+'</div>':empty('المخزون فاضي','ضيف بيانات الحسابات الجاهزة، وتتسلّم للزباين واحدة واحدة'))+'<button class="btn p w sec" onclick="stk()">إضافة للمخزون</button>';}
// "user pass", "user:pass", "user | pass | note" — one account per line
function parseLines(t){return t.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{let a=l.split(/\s*[|\t]\s*/);if(a.length<2)a=l.split(/\s+/);if(a.length<2){const i=l.lastIndexOf(':');if(i>0&&!/^https?:/i.test(l))a=[l.slice(0,i),l.slice(i+1)];}return {username:a[0]||null,password:a[1]||null,note:a.slice(2).join(' ')||null};});}
function stk(tool,plan){const t=tool&&S.tools.find(x=>norm(x.name)===norm(tool)),p=t&&plansOf(t.id).find(x=>norm(planName(x))===norm(plan)||norm(x.duration_ar)===norm(plan));
  sheet('<h3>إضافة للمخزون</h3><div class="stack mt">'+planPick('sp',p&&p.id,1)+'<label class="fl"><span>كل حساب في سطر: اليوزر وبعده الباسورد</span><textarea id="sl" rows="6" dir="ltr" placeholder="user1 pass1&#10;user2 pass2" oninput="$(\'sn\').textContent=\'هيتضاف \'+parseLines(this.value).length"></textarea></label><span class="dim sm" id="sn">هيتضاف 0</span></div><button class="btn p w" id="ss">أضف للمخزون</button>');
  $('ss').onclick=e=>run(e.currentTarget,async()=>{const L=parseLines($('sl').value),{p,t}=planOf($('sp').value);if(!L.length)return toast('اكتب بيانات حساب واحد على الأقل',true);if(L.length>500)return toast('أقصى عدد في المرة 500',true);
    const no=L.filter(x=>!x.password).length;if(no)return toast(cnt(no,'سطر من غير باسورد','سطرين من غير باسورد','سطور من غير باسورد','سطر من غير باسورد'),true);
    const have=new Set(S.stock.filter(s=>s.status==='available'&&norm(s.tool)===norm(t.name)&&norm(s.plan)===norm(planName(p))).map(s=>s.username+'|'+s.password)),N=L.filter((x,i)=>!have.has(x.username+'|'+x.password)&&L.findIndex(y=>y.username===x.username&&y.password===x.password)===i);
    if(!N.length)return toast('الحسابات دي موجودة في المخزون قبل كده',true);
    await q(odb('delivery_stock').insert(N.map((x,i)=>({...x,tool:t.name,plan:planName(p),status:'available',created_at:new Date(Date.now()+i).toISOString()}))).select('id'));await loadStock();toast('المخزون زاد '+N.length+(N.length<L.length?' (الباقي مكرر)':''));shut();});
}
function stkList(tool,plan){const L=stockFor(tool,plan);
  sheet('<h3>'+bd(tool)+' · '+esc(plan)+'</h3><p class="dim sm">باقي '+L.length+'، وبتتسلّم بالترتيب</p><div class="card mt">'+(L.map(s=>'<div class="row"><span class="m"><b dir="ltr" class="ltr">'+esc(s.username||'—')+'</b><small dir="ltr" class="ltr">'+esc(s.password||s.note||'')+'</small></span><button class="btn d" onclick="stkDel(\''+s.id+'\',this,'+js(tool)+','+js(plan)+')">شيل</button></div>').join('')||'<div class="row dim">مفيش حاجة جاهزة</div>')+'</div><button class="btn p w mt" onclick="stk('+js(tool)+','+js(plan)+')">زوّد</button>');}
function stkDel(id,b,t,p){run(b,async()=>{await q(odb('delivery_stock').delete().eq('id',id).eq('status','available').select('id'));await loadStock();toast('اتشال من المخزون');stkList(t,p);});}

// ---------- customers ----------
function people(){return head('العملاء')+seg(pseg,[['all','كل العملاء',S.custs.length],['ren','اشتراكات قرّبت تخلص',renewals().length]],'pseg')+(pseg==='all'?find('pq','اسم العميل أو رقمه',pq,'pq'):'')+'<div id="body">'+pplList()+'</div>';}
function pplList(){
  if(pseg==='ren'){const L=renewals();return L.length?'<div class="card">'+L.map(o=>{const e=Date.parse(o.r.expires_at),soon=e<Date.now()+3*864e5;return '<div class="row"><button class="m" onclick="det(\''+o.id+'\')"><b>'+bd(o.cust)+'</b><small>'+bd(o.tool)+' · '+esc(o.plan)+(o.r.renew_notified_at?' · اتفكّر '+ago(Date.parse(o.r.renew_notified_at)):'')+'</small></button><span class="pill '+(soon?'wn':'')+'">'+until(e)+'</span><button class="btn '+(soon&&!o.r.renew_notified_at?'p':'')+'" onclick="ren(\''+o.id+'\',this)">فكّره</button></div>';}).join('')+'</div>':empty('مفيش اشتراكات قرّبت تخلص','الاشتراكات من شهر وأكتر بتظهر هنا قبل نهايتها بـ30 يوم');}
  const s=norm(latin(pq)),by={};S.orders.forEach(o=>{if(o.r.customer_id&&SOLD.includes(o.status)){const b=by[o.r.customer_id]=by[o.r.customer_id]||[0,0];b[0]++;b[1]+=o.price;}});
  const L=S.custs.filter(c=>!s||[c.username,c.whatsapp,c.email].some(v=>norm(latin(v)).includes(s))).sort((a,b)=>((by[b.user_id]||[0,0])[1]-(by[a.user_id]||[0,0])[1])||b.balance-a.balance);
  return L.length?'<div class="card">'+L.slice(0,100).map(c=>{const b=by[c.user_id]||[0,0];return '<div class="row"><span class="ic ac"><b>'+esc(String(c.username||'?')[0].toUpperCase())+'</b></span><button class="m" onclick="cust(\''+c.user_id+'\')"><b>'+bd(c.username)+'</b><small>'+(b[0]?cnt(b[0],'طلب','طلبين','طلبات','طلب')+' · '+egp(b[1]):'لسه ما اشتراش')+'</small></button>'+(Number(c.balance)?'<span class="pill ok">رصيد '+fmt(c.balance)+'</span>':'')+'<button class="btn" onclick="bal(\''+c.user_id+'\')">رصيد</button></div>';}).join('')+'</div>':empty('مفيش عميل بالكلام ده');
}
function cust(id){const c=S.custs.find(x=>x.user_id===id),L=S.orders.filter(o=>o.r.customer_id===id).slice(0,8),w=waNum(c.whatsapp);
  sheet('<h3>'+bd(c.username)+'</h3>'+kv('الرصيد',egp(c.balance))+(c.whatsapp?kv('واتساب','<bdi dir="ltr">'+esc(c.whatsapp)+'</bdi>'):'')+(c.email?kv('الإيميل',bd(c.email)):'')+kv('تليجرام',c.telegram_chat_id?'مربوط':'مش مربوط')+kv('من يوم',fday(c.created_at))+'<div class="h2r"><h2>آخر الطلبات</h2></div><div class="card">'+(L.map(o=>'<button class="row" onclick="det(\''+o.id+'\')"><span class="m"><b>'+bd(o.tool)+' · '+esc(o.plan)+'</b><small>'+ago(o.at)+' · '+egp(o.price)+'</small></span><span class="pill '+ST[o.status][1]+'">'+ST[o.status][0]+'</span></button>').join('')||'<div class="row dim">مفيش طلبات</div>')+'</div><div class="g2"><button class="btn p" onclick="bal(\''+id+'\')">رصيد</button>'+(w?'<a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+w+'">'+ic('chat')+'كلّمه</a>':'<button class="btn" onclick="shut()">قفل</button>')+'</div>');}
function bal(id){const c=S.custs.find(x=>x.user_id===id);
  sheet('<h3>رصيد '+bd(c.username)+'</h3><p class="dim">معاه دلوقتي '+egp(c.balance)+'</p><div class="stack mt">'+field('ba','المبلغ','','inputmode="decimal"')+field('bn','ملاحظة (العميل بيشوفها)','','maxlength="250"')+'</div><div class="g2"><button class="btn p" id="bp">إضافة</button><button class="btn d" id="bm">خصم</button></div>');
  const f=s=>async()=>{const v=Number(latin($('ba').value));if(!(v>0&&v<=100000))return toast('اكتب مبلغ من 1 لـ 100,000',true);const r=await rpc('admin_adjust_balance',{p_customer:id,p_amount:s*v,p_note:$('bn').value.trim()||(s>0?'إضافة رصيد':'خصم رصيد')});c.balance=r.balance;toast((s>0?'اتضاف ':'اتخصم ')+fmt(v)+' ج، الرصيد '+fmt(r.balance)+' ج');shut();};
  $('bp').onclick=e=>run(e.currentTarget,f(1));$('bm').onclick=e=>run(e.currentTarget,f(-1));
}
function ren(id,b){const o=byId[id];run(b,async()=>{if(o.tgl||!o.c){const r=await fn('store-jobs',{action:'remind',order_id:id});if(r.sent){local(o,{renew_notified_at:new Date().toISOString()});toast('التذكير وصل على تليجرام');return list();}}if(!o.phone)return toast('العميل ده مالوش تليجرام ولا رقم واتساب',true);tell({...o,tgl:false},'renew','تذكير التجديد');});}

// ---------- settings ----------
const AUTO={auto_confirm:['cash','تأكيد الدفع لوحده',s=>'لحد '+fmt(s.auto_confirm_max)+' ج، ولازم الرقم والمبلغ يطابقوا طلب واحد','الطلب هيتأكد من غير ما تراجعه، لما توصل رسالة VF-Cash برقم عملية، ويكون رقم المحوّل والمبلغ مطابقين لطلب واحد بالظبط.\nأي حاجة فيها شك هتستناك زي دلوقتي.'],auto_deliver:['key','تسليم البيانات لوحده',()=>'من المخزون، أول ما الدفع يتأكد','أول ما الدفع يتأكد، الزبون هيستلم أول حساب جاهز في مخزون الباقة بتاعته خلال دقيقة.\nلو المخزون فاضي، الطلب هيستناك.'],renew_reminders:['bell','تذكير التجديد',()=>'رسالة تليجرام قبل النهاية بـ3 أيام','كل زبون اشتراكه شهر أو أكتر هيوصله تذكير واحد على تليجرام قبل النهاية بـ3 أيام.'],daily_report:['ord','تقرير كل يوم',s=>'على تليجرام الساعة '+(s.report_hour%12||12)+(s.report_hour<12?' الصبح':' بالليل'),'']};
async function setAuto(x){await q(odb('store_settings').update({...x,updated_at:new Date().toISOString()}).eq('id',1).select('id'));Object.assign(S.set,x);}
function auto(k){const on=!S.set[k],a=AUTO[k],f=async()=>{await setAuto({[k]:on});toast(a[1]+(on?' اتشغّل':' اتوقف'));sheetOn?shut():draw();};if(on&&a[3])ask('تشغّل '+a[1]+'؟',a[3],'شغّله',f);else run(null,f);}
function autoMore(){const s=S.set;sheet('<h3>ضبط اللي يشتغل لوحده</h3><div class="stack mt">'+field('am','أقصى مبلغ يتأكد لوحده (ج)',s.auto_confirm_max,'inputmode="decimal"')+field('al','نبّهني لما المخزون يوصل لـ',s.low_stock,'inputmode="numeric"')+'<label class="fl"><span>ميعاد التقرير</span><select class="inp" id="ah">'+[...Array(24)].map((_,h)=>'<option value="'+h+'"'+(h===s.report_hour?' selected':'')+'>'+(h%12||12)+(h<12?' الصبح':' بالليل')+'</option>').join('')+'</select></label></div><button class="btn p w" id="as">احفظ</button><button class="btn w mt" id="ar">ابعت التقرير دلوقتي</button>');
  $('as').onclick=e=>run(e.currentTarget,async()=>{const m=Number(latin($('am').value)),l=Number(latin($('al').value));if(!(m>0&&m<=100000))return toast('اكتب أقصى مبلغ صحيح',true);if(!(Number.isInteger(l)&&l>=0&&l<=100))return toast('عدد المخزون من 0 لـ 100',true);await setAuto({auto_confirm_max:m,low_stock:l,report_hour:+$('ah').value});toast('اتحفظ');shut();});
  $('ar').onclick=e=>run(e.currentTarget,async()=>{const r=await fn('store-jobs',{action:'report_now'});toast(r.ok?'التقرير وصل على تليجرام':'التقرير ما وصلش، جرّب تربط تليجرام تاني',!r.ok);});
}
function settings(){const n=newPays().length,seen=Math.max(0,...S.phones.map(p=>p.last_seen_at?Date.parse(p.last_seen_at):0)),lk=(i,t,s,c)=>row(i,'',t,s,'<span class="dim">'+ic('go')+'</span>',c);
  return head('الإعدادات')+'<div class="two"><section class="sec first"><div class="h"><h2>يشتغل لوحده</h2><button class="lnk" onclick="autoMore()">ضبط</button></div><div class="card">'+Object.entries(AUTO).map(([k,a])=>row(a[0],'ac',a[1],a[2](S.set),sw(S.set[k],'auto(\''+k+'\')',a[1]))).join('')+'</div><div class="h sec"><h2>المتجر</h2></div>'+storeCard()+'</section><section class="sec first"><div class="h"><h2>الربط والأمان</h2></div><div class="card">'+
   lk('cash','التحويلات الواصلة',n?cnt(n,'تحويل محدش راجعه','تحويلين محدش راجعهم','تحويلات محدش راجعها','تحويل محدش راجعه'):'كله متراجع','money()')+lk('cash','شحن الرصيد',(S.set.topup_on?'مفتوح للعملاء':'مقفول عن العملاء')+(topOpen().length?' · '+cnt(topOpen().length,'طلب مستني','طلبين مستنيين','طلبات مستنية','طلب مستني'):''),'go(\'top\')')+lk('phone','موبايل استقبال التحويلات',S.phones.length?cnt(S.phones.length,'موبايل مربوط','موبايلين مربوطين','موبايلات مربوطة','موبايل مربوط')+(seen?' · آخر اتصال '+ago(seen):''):'مفيش موبايل مربوط','phones()')+
   (S.sup?lk('truck','المورد','الشراء التلقائي '+(S.sup.set.enabled?'شغال':'مقفول')+(S.sup.set.balance==null?'':' · الرصيد '+fmt(S.sup.set.balance)+' ج'),'go(\'sup\')'):'')+
   lk('chat','بوت تليجرام',tg==null?'بنشوف…':tg?'مربوط':'مش مربوط','tgs()')+lk('bell','إشعارات الطلبات',{on:'شغالة على الجهاز ده',off:'مقفولة على الجهاز ده',denied:'مقفولة من إعدادات المتصفح',no:'المتصفح ده مش بيدعمها',ios:'ضيف الإدارة للشاشة الرئيسية الأول'}[push]||'بنشوف…','pushT()')+
   lk('paint','شكل المتجر','الألوان والخلفية','location.href=\'../appearance/\'')+lk('lock','الأمان','أجهزة كود جوجل','location.href=\'../#security\'')+lk('out','خروج','من الجهاز ده','bye()')+'</div></section></div>';}
function bye(){ask('تخرج من الإدارة؟','هتحتاج الباسورد وكود جوجل عشان تدخل تاني.','خروج',async()=>{await signOutEverything();location.replace('../');},1);}
function money(){const L=newPays(),old=L.filter(p=>Date.parse(p.received_at)<Date.now()-2*864e5).length;
  sheet('<h3>التحويلات الواصلة</h3><p class="dim sm">اللي محدش راجعها، آخر 14 يوم</p>'+(old?'<button class="btn w mt" onclick="arch(this)">تجاهل القديمة (أقدم من يومين)</button>':'')+'<div class="card mt">'+(L.slice(0,40).map(p=>{const o=S.orders.find(x=>x.pm&&x.pm.p.id===p.id),t=!o&&topOpen().find(x=>x.pm&&x.pm.p.id===p.id);return '<div class="pay"><div class="pair"><b>'+egp(p.amount)+'</b><span class="dim sm">'+ago(Date.parse(p.received_at))+'</span></div><small class="dim">'+wname[p.wallet]+(p.sender?' · '+bd(p.sender):'')+'</small><div class="g2">'+(o?'<button class="btn p" onclick="pay(\''+o.id+'\',this)">طلب '+bd(o.cust)+'، أكّد</button>':t?'<button class="btn p" onclick="topS(\''+t.id+'\')">شحن رصيد '+bd(t.c.username)+'</button>':'<button class="btn" onclick="link_(\''+p.id+'\')">اربطه بطلب</button>')+'<button class="btn" onclick="skip(\''+p.id+'\',this)">مش طلب</button></div></div>';}).join('')||'<div class="row dim">كل التحويلات متراجعة</div>')+'</div>');}
function arch(b){run(b,async()=>{const n=await rpc('admin_archive_payments',{p_before:new Date(Date.now()-2*864e5).toISOString()});await loadMoney();build();toast('اتشال '+n+' من القايمة');money();});}
function skip(id,b){run(b,async()=>{const p=S.pays.find(x=>x.id===id);await rpc('admin_set_payment_status',{p_inbox:id,p_status:'ignored'});p.status='ignored';if(p.twin&&p.twin.status==='new'){p.twin.status='ignored';rpc('admin_set_payment_status',{p_inbox:p.twin.id,p_status:'ignored'}).catch(()=>{});}build();toast('اتشال من القايمة');money();});}
function link_(id){const p=S.pays.find(x=>x.id===id),L=S.orders.filter(o=>o.status==='pending'&&o.price>0).sort((a,b)=>Math.abs(a.price-a.bal-p.amount)-Math.abs(b.price-b.bal-p.amount)).slice(0,15);
  sheet('<h3>تحويل '+egp(p.amount)+' لأنهي طلب؟</h3><div class="card mt">'+(L.map(o=>'<button class="row" onclick="linkGo(\''+id+'\',\''+o.id+'\')">'+logo(o.t,o.tool)+'<span class="m"><b>'+bd(o.tool)+' · '+egp(o.price-o.bal)+'</b><small>'+bd(o.cust)+' · '+ago(o.at)+'</small></span></button>').join('')||'<div class="row dim">مفيش طلبات مستنية دفع</div>')+'</div><button class="btn w mt" onclick="money()">رجوع</button>');}
function linkGo(pid,oid){const p=S.pays.find(x=>x.id===pid),o=byId[oid],df=Math.abs(o.price-o.bal-p.amount)>.5;ask('تأكّد دفع الطلب؟',(df?'المبلغ مختلف: وصل '+fmt(p.amount)+' والمطلوب '+fmt(o.price-o.bal)+' ج.\n':'')+'الطلب هيتحوّل لمدفوع والعميل هيوصله تأكيد.','أكّد',async()=>{await rpc('admin_confirm_payment',{p_inbox:pid,p_order:oid});p.status='confirmed';tell(local(o,{status:'paid'}),'paid','الدفع اتأكد');});}
// ---------- balance top-ups ----------
let topSeg='new';
const TS={pending:['مستني','wn'],paid:['اتضاف','ok'],rejected:['اترفض','bad'],cancelled:['العميل لغاه',''],expired:['انتهى وقته','']};
function topWhy(t){const m=t.pm;if(!m)return wname[t.method]+' · لسه ما وصلش تحويل';
  if(t.ok)return 'التحويل وصل · نفس الرقم والمبلغ';if(m.clash)return 'وصل تحويل، بس فيه طلب تاني بنفس الرقم والمبلغ';
  return m.same?'وصل '+egp(m.p.amount)+' من نفس الرقم، والمبلغ مختلف':'وصل نفس المبلغ من رقم مختلف';}
function tops(){
  const W=topOpen(),D=S.tops.filter(t=>t.status!=='pending'),L=topSeg==='new'?W:D,on=S.set.topup_on,sum=S.tops.filter(t=>t.status==='paid'&&new Date(t.handled_at).toDateString()===new Date().toDateString()).reduce((n,t)=>n+Number(t.credited),0);
  return head('شحن الرصيد')+'<div class="card">'+row('cash',on?'ok':'','الشحن من الموقع '+(on?'مفتوح':'مقفول'),'من '+fmt(S.set.topup_min)+' لـ '+fmt(S.set.topup_max)+' ج · فودافون كاش وإنستاباي',sw(on,'topSw()','الشحن من الموقع'))+(sum?'<div class="row dim sm">اتضاف النهارده '+egp(sum)+'</div>':'')+'</div>'+
   (on&&!S.set.auto_confirm?'<div class="note">«تأكيد الدفع لوحده» مقفول، فكل شحن هيستنى موافقتك.</div>':'')+
   '<div class="seg mt">'+[['new','مستنيين',W.length],['old','خلصوا',null]].map(([k,l,n])=>'<button aria-pressed="'+(topSeg===k)+'" onclick="topSeg=\''+k+'\';draw()">'+l+(n!=null?' <span class="num">'+n+'</span>':'')+'</button>').join('')+'</div>'+
   (L.length?'<div class="card">'+L.slice(0,60).map(t=>'<button class="row" onclick="topS(\''+t.id+'\')"><span class="ic '+(t.status==='pending'?t.ok?'ok':'wn':TS[t.status][1])+'">'+ic('cash')+'</span><span class="m"><b>'+egp(t.status==='paid'?t.credited:t.amount)+' · '+bd(t.c.username)+'</b><small>'+(t.status==='pending'?topWhy(t):(t.auto?'لوحده · ':'')+wname[t.method])+' · '+ago(t.at)+'</small></span><span class="pill '+TS[t.status][1]+'">'+TS[t.status][0]+'</span></button>').join('')+'</div>':empty(topSeg==='new'?'مفيش شحن مستني':'لسه مفيش شحن خلص',topSeg==='new'?'اللي رسالته بتوصل ومطابقة بيتضاف لوحده':''));
}
function topSw(){const on=!S.set.topup_on,f=async()=>{await setAuto({topup_on:on});toast('الشحن من الموقع '+(on?'اتفتح':'اتقفل'));sheetOn?shut():draw();};
  if(on)ask('تفتح شحن الرصيد للعملاء؟','أي عميل مسجّل هيقدر يشحن من '+fmt(S.set.topup_min)+' لـ '+fmt(S.set.topup_max)+' ج من حسابه.\nلو الرقم والمبلغ طابقوا رسالة التحويل، الرصيد هيتضاف لوحده. أي اختلاف هيستناك.','افتحه',f);else run(null,f);}
function topS(id){
  const t=S.tops.find(x=>x.id===id);if(!t)return;const m=t.pm,p=m&&m.p,w=waNum(t.c.whatsapp)||(t.method==='vodafone_cash'?waNum(t.sender):''),done=t.status==='paid';
  sheet('<h3>شحن '+egp(t.amount)+' · '+bd(t.c.username)+'</h3><span class="pill '+TS[t.status][1]+'">'+TS[t.status][0]+'</span> <button class="lnk num" dir="ltr" onclick="copy('+js(t.code)+')">'+esc(t.code)+'</button>'+
   kv('رصيده دلوقتي',egp(t.c.balance))+kv('الطريقة',wname[t.method])+kv('المحوّل منه','<button class="lnk" dir="ltr" onclick="copy('+js(t.sender)+')">'+esc(t.sender)+'</button>')+kv('وقت الطلب',fdate(t.at))+
   (done?kv('اتضاف',egp(t.credited)+(t.auto?' · لوحده':''))+kv('وقت الإضافة',fdate(t.handled_at)):p?kv('التحويل اللي وصل',egp(p.amount)+' من '+bd(p.sender||'مش مكتوب')+' · '+ago(Date.parse(p.received_at)))+(t.ok?'':'<div class="note">'+topWhy(t)+'. راجعه قبل ما تضيف.</div>'):'<div class="note">مفيش تحويل وصل بالمبلغ ده ولا من الرقم ده على موبايل التحويلات.</div>')+
   (t.note?kv('السبب',esc(t.note)):'')+
   (done?'':'<div class="stack mt">'+field('ta','المبلغ اللي هيتضاف (ج)',p&&m.same?p.amount:t.amount,'inputmode="decimal"')+'</div><button class="btn p w" onclick="topGo(\''+t.id+'\',this)">أضف الرصيد</button>')+
   '<div class="g2">'+(w?'<a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+w+'">'+ic('chat')+'كلّمه</a>':'<button class="btn" disabled>مفيش رقم</button>')+(t.status==='pending'||t.status==='expired'?'<button class="btn d" onclick="topNo(\''+t.id+'\')">ارفض</button>':'<button class="btn" onclick="shut()">قفل</button>')+'</div>');
}
function topGo(id,btn){
  const t=S.tops.find(x=>x.id===id),v=Number(latin($('ta').value)),p=t.pm&&t.pm.p;if(!(v>0&&v<=100000))return toast('اكتب مبلغ صحيح',true);
  const f=async()=>{const r=await rpc('admin_topup_pay',{p_id:id,p_amount:v,p_inbox:p?p.id:null});Object.assign(t,{status:'paid',credited:v,auto:false,handled_at:new Date().toISOString()});t.c.balance=r.balance;
    if(p){p.status='confirmed';p.order_id=t.code;if(p.twin&&p.twin.status==='new'){p.twin.status='ignored';rpc('admin_set_payment_status',{p_inbox:p.twin.id,p_status:'ignored'}).catch(()=>{});}}
    build();topTell(t,'اتضاف '+fmt(v)+' ج، رصيده '+fmt(r.balance),'أهلاً '+t.c.username+' 👋\nاتضاف '+fmt(v)+' ج.م لرصيدك في العالمي Store ✅\nرصيدك دلوقتي '+fmt(r.balance)+' ج.م\nرقم الشحن: '+t.code);};
  if(!p||(!t.pm.same&&!t.pm.eq))return ask('الفلوس وصلت فعلاً؟','مفيش تحويل مطابق على موبايل التحويلات. راجع محفظتك الأول.\nهيتضاف '+fmt(v)+' ج لرصيد '+esc(t.c.username)+'.','أيوه، أضفها',f);
  if(v>p.amount)return ask('هتضيف أكتر من اللي وصل؟','وصل '+fmt(p.amount)+' ج، وإنت كاتب '+fmt(v)+' ج.','أيوه، أضفها',f);
  run(btn,f);
}
function topTell(t,title,msg){tell({tgl:!!t.c.telegram_chat_id,phone:waNum(t.c.whatsapp),msg},'',title);}
const TOPNO=['التحويل ما وصلش','المبلغ ناقص','رقم المحوّل مش مطابق'];
function topNo(id){const t=S.tops.find(x=>x.id===id);
  sheet('<h3>ترفض شحن '+egp(t.amount)+'؟</h3><p class="dim sm">العميل بيشوف السبب في حسابه. مفيش رصيد هيتضاف.</p><div class="why">'+TOPNO.map(w=>'<button aria-pressed="false" onclick="pick(this)">'+w+'</button>').join('')+'</div><input class="inp" id="rw" maxlength="300" placeholder="أو اكتب سبب تاني" oninput="document.querySelectorAll(\'.why button\').forEach(b=>b.setAttribute(\'aria-pressed\',b.textContent===this.value));$(\'rj\').disabled=!this.value.trim()"><div class="g2"><button class="btn d" id="rj" disabled>ارفض</button><button class="btn" onclick="topS(\''+id+'\')">رجوع</button></div>');
  $('rj').onclick=e=>run(e.currentTarget,async()=>{const w=$('rw').value.trim();await rpc('admin_topup_reject',{p_id:id,p_reason:w});Object.assign(t,{status:'rejected',note:w,handled_at:new Date().toISOString()});build();topTell(t,'الشحن اترفض','أهلاً '+t.c.username+' 👋\nطلب شحن الرصيد '+t.code+' بمبلغ '+fmt(t.amount)+' ج.م ما اتأكدش.\nالسبب: '+w+'\nلو حوّلت فعلاً ابعتلنا صورة التحويل وهنراجعه.\nالعالمي Store');});
}
function phones(){sheet('<h3>موبايل استقبال التحويلات</h3><p class="dim sm">بيقرا رسايل المحفظة ويبعتها هنا لوحده</p><div class="card mt">'+(S.phones.map(d=>'<div class="row"><span class="ic">'+ic('phone')+'</span><span class="m"><b>'+bd(d.name)+'</b><small>'+(d.last_seen_at?'آخر اتصال '+ago(Date.parse(d.last_seen_at)):'لسه ما اتصلش')+'</small></span><button class="btn d" onclick="phDel(\''+d.id+'\')">فك</button></div>').join('')||'<div class="row dim">مفيش موبايل مربوط</div>')+'</div><div class="stack mt">'+field('pn','اسم الموبايل الجديد','','maxlength="60" placeholder="موبايلي"')+'</div><button class="btn p w" id="pa">اربط موبايل</button>');
  $('pa').onclick=e=>run(e.currentTarget,async()=>{const d=await rpc('admin_create_payment_device',{p_name:$('pn').value.trim()||'موبايلي'});await loadMoney();sheet('<h3>مفتاح الموبايل</h3><p class="dim sm">بيظهر مرة واحدة بس</p><div class="msg ltr" dir="ltr" style="word-break:break-all">'+esc(d.key)+'</div><a class="btn p w mt" href="alalmiepay://pair?key='+esc(d.key)+'">افتح التطبيق واربطه</a><div class="g2"><button class="btn" onclick="copy('+js(d.key)+')">انسخ المفتاح</button><button class="btn" onclick="shut()">خلصت</button></div>');});}
function phDel(id){ask('تفك ربط الموبايل؟','مش هيبعت تحويلات تاني لحد ما تربطه بمفتاح جديد.','فك الربط',async()=>{await rpc('admin_revoke_payment_device',{p_id:id});await loadMoney();toast('اتفك الربط');shut();},1);}
const papi=(action,x)=>fn('admin-push',{action,...x});
function tgs(){sheet('<h3>بوت تليجرام</h3><p class="dim" style="margin:6px 0 14px">'+(tg?'مربوط. بيوصلك كل طلب جديد والتقرير اليومي.':'اربطه عشان يوصلك كل طلب جديد والتقرير اليومي.')+'</p><div class="g2">'+(tg?'<button class="btn" onclick="run(this,async()=>{const d=await papi(\'telegram_test\');toast(d.ok?\'اتبعتت رسالة تجريبية\':\'الرسالة ما وصلتش\',!d.ok);})">جرّبه</button><button class="btn d" onclick="ask(\'تفك ربط تليجرام؟\',\'مش هيوصلك طلبات ولا تقارير هناك.\',\'فك الربط\',async()=>{await papi(\'telegram_unlink\');tg=false;toast(\'اتفك الربط\');shut();},1)">فك الربط</button>':'<button class="btn p" onclick="run(this,async()=>{const d=await papi(\'telegram_link\');window.open(d.url,\'_blank\',\'noopener\');toast(\'دوس Start في البوت وارجع هنا\');})">اربط تليجرام</button><button class="btn" onclick="run(this,async()=>{tg=!!(await papi(\'config\')).telegram;toast(tg?\'مربوط\':\'لسه مش مربوط\',!tg);if(tg)shut();})">ربطته</button>')+'</div>');}
const b64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0));
const swScope=new URL('../',location.href);
// inside the Android app the phone's own notifications are used: window.AlalmieApp is the app answering this page only
const natWait={};let natId=0;
if(window.AlalmieApp)AlalmieApp.onmessage=e=>{const d=JSON.parse(e.data),w=natWait[d.id];if(!w)return;delete natWait[d.id];d.error?w[1](new Error(d.error)):w[0](d);};
const nat=(op,x)=>new Promise((r,j)=>{const id=++natId;natWait[id]=[r,j];AlalmieApp.postMessage(JSON.stringify({id,op,...x}));});
const natOn=async quiet=>{const cfg=await papi('config'),d=await nat('on',{key:cfg.publicKey,quiet});await papi('subscribe',{subscription:d.subscription});};
async function pushGet(){if(window.AlalmieApp)return (await nat('state')).state;const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)&&navigator.standalone!==true;if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return ios?'ios':'no';if(Notification.permission==='denied')return 'denied';const r=await navigator.serviceWorker.getRegistration(swScope.href),s=r&&await r.pushManager.getSubscription();return s&&Notification.permission==='granted'?'on':'off';}
function pushT(){if(push==='on')return ask('توقف الإشعارات؟','مش هيوصلك إشعار بالطلبات على الجهاز ده.','وقّفها',async()=>{if(window.AlalmieApp){await papi('unsubscribe',{endpoint:(await nat('off')).endpoint}).catch(()=>{});push='off';toast('الإشعارات اتوقفت على الجهاز ده');return shut();}const r=await navigator.serviceWorker.getRegistration(swScope.href),s=await r.pushManager.getSubscription();await papi('unsubscribe',{endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe();push='off';toast('الإشعارات اتوقفت على الجهاز ده');shut();},1);
  if(push!=='off')return toast({denied:'افتح الإشعارات للموقع ده من إعدادات المتصفح الأول',ios:'على iPhone: ضيف الإدارة للشاشة الرئيسية وافتحها من هناك',no:'المتصفح ده مش بيدعم الإشعارات، جرّب Chrome'}[push]||'لحظة ونجرّب تاني',true);
  if(window.AlalmieApp)return run(null,async()=>{await natOn();push='on';toast('الإشعارات اشتغلت');draw();papi('test').catch(()=>{});});
  run(null,async()=>{if(await Notification.requestPermission()!=='granted'){push=await pushGet();throw new Error('محتاج توافق على الإشعارات من المتصفح');}await navigator.serviceWorker.register(new URL('../sw.js',location.href).href,{scope:swScope.pathname});const reg=await navigator.serviceWorker.ready,cfg=await papi('config');let s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe();s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(cfg.publicKey)});await papi('subscribe',{subscription:s.toJSON()});push='on';toast('الإشعارات اشتغلت');draw();papi('test').catch(()=>{});});}

function plus(){sheet('<h3>إضافة جديدة</h3><div class="card mt">'+[['tag','عرض','offer()'],['box','بيانات للمخزون','stk()'],['tool','أداة','tool_()'],['tag','كود خصم','code()']].map(r=>'<button class="row" onclick="'+r[2]+'"><span class="ic ac">'+ic(r[0])+'</span><span class="m"><b>'+r[1]+'</b></span></button>').join('')+'</div>');}

// ---------- supplier: balance, automatic purchase, every operation, linked services ----------
// the rules and the purchases are on the server (supplier-orders); this page shows them and holds the switches
const TOPUP='https://shop.ultimat-unlock.com/?p=topup',topup=()=>window.open(TOPUP,'_blank','noopener');
let supSeg='all',supLim=15,supTab='ops',supWas='ops',supQ='',supSec='',supShow='on',supMf='all',supN=40,supCatErr='';
const supOp_=o=>S.sup&&S.sup.by[o.id];
const supOf=o=>{const x=supOp_(o);return x&&x.state!=='manual'?x:null;};
const supBusy=x=>x.state==='sending'||x.state==='waiting'||(x.state==='queued'&&(!x.reason||x.reason==='limit'));
const supState=x=>x.state==='done'?['اتسلّم','ok']:supBusy(x)?['بيتنفذ','ac']:x.state==='queued'?['واقف','wn']:x.state==='manual'?['سلّمته بإيدك','']:x.state==='rejected'?[x.reason==='refunded'?'اترفض والفلوس رجعت':'اترفض قبل الخصم',x.closed_at?'':'bad']:x.state==='stopped'?['ما اتشراش',x.closed_at?'':'wn']:x.closed_at?['اتراجع','']:['محتاج مراجعة','bad'];
const SUPWHY={balance:'رصيدك عند المورد مش مكفي. اشحنه وهيكمل لوحده',max_order:'سعر المورد أعلى من حد الطلب الواحد',max_day:'وصلت لحد الصرف في اليوم',loss:'سعر المورد بقى قد سعر البيع أو أعلى',gone:'الخدمة مش موجودة عند المورد دلوقتي',no_price:'السعر الحالي مش معروف',down:'موقع المورد مش بيرد، وبنجرّب تاني',off:'الشراء التلقائي اتقفل قبل ما يتشري',service_off:'الخدمة مقفولة من هنا',data:'العميل ما كتبش بيانات مطلوبة للتنفيذ',limit:'المورد طلب نستنى شوية، وبنكمّل لوحدنا',
  no_reply:'بعتنا الشراء والرد ما وصلش، فمش هنشتري تاني لوحدنا',empty:'المورد قال خلص بس ما بعتش بيانات',refused:'المورد رفض الطلب وما خصمش حاجة',refunded:'المورد رفض الطلب ورجّع الفلوس لرصيدك عنده',closed_before:'المورد سلّم بعد ما الطلب اتقفل. البيانات محفوظة هنا'};
const supWhy=x=>x.state==='stopped'&&x.reason&&!['off','service_off','data'].includes(x.reason)?'استنى 3 ساعات وما اتشراش. '+SUPWHY[x.reason]:SUPWHY[x.reason]||'';
const supWait=()=>S.sup?S.sup.ops.filter(x=>{const o=byId[x.order_id];return o&&SEG.work.includes(o.status)&&supOf(o)&&!supBusy(x);}):[];
const supLow=()=>!!(S.sup&&S.sup.set.enabled&&S.sup.set.balance!=null&&Number(S.sup.set.balance)<Number(S.sup.set.low_balance));
const supSpent=x=>['sending','waiting','done'].includes(x.state)||(x.state==='review'&&!(x.balance_after!=null&&x.balance_before-x.balance_after<x.cost-.01))?Number(x.cost)||0:0;
function supSum(from){let out=0,win=0,n=0;S.sup.ops.forEach(x=>{if(!x.sent_at||Date.parse(x.sent_at)<from)return;out+=supSpent(x);if(x.state==='done'&&x.reason!=='closed_before'){win+=x.price-x.cost;n++;}});return {out,win,n};}
// the store's own price for a linked plan
function supPrice(s){const t=S.tools.find(t=>norm(t.name)===norm(s.tool)),p=t&&plansOf(t.id).find(p=>[p.short_ar,p.duration_ar].some(v=>norm(v)===norm(s.plan)));return p&&p.price!=null?Number(p.price):null;}
function supplier(){
  if(!S.sup)return head('المورد')+empty('القسم ده لسه مش جاهز','مفيش بيانات من السيرفر');
  if(supTab!==supWas){supWas=supTab;supQ='';supN=40;}
  if(supTab!=='ops'&&Date.now()-supCat.at>6e5)supCat();
  const bad=S.tools.length?supMine().filter(x=>x.s&&x.s.enabled&&x.w!=null&&x.w<=0).length:0,nw=S.cat?supNew().length:0;
  return head('المورد')+seg(supTab,[['ops','المتابعة'],['mine','باقاتي'+(bad?' <span class="pill bad">'+bad+'</span>':'')],['svc','خدمات الموقع'+(nw?' <span class="pill wn">'+nw+'</span>':'')]],'supTab')+(supTab==='ops'?supOps():!S.cat?empty(supCatErr?'ما قدرناش نجيب خدمات المورد':'بنجيب خدمات المورد…',supCatErr)+(supCatErr?'<button class="btn w mt" onclick="supCat()">جرّب تاني</button>':''):supTab==='mine'?supMinePage():supSvcPage());
}
function supOps(){
  const c=S.sup.set,svc=S.sup.svc,on=svc.filter(s=>s.enabled&&s.cost!=null),avg=on.length?on.reduce((a,s)=>a+Number(s.cost),0)/on.length:0,d=new Date(),day=supSum(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()),mon=supSum(new Date(d.getFullYear(),d.getMonth(),1).getTime());
  const low=c.balance!=null&&Number(c.balance)<Number(c.low_balance),n=avg&&c.balance!=null?Math.floor(c.balance/avg):null,pct=Math.min(100,Math.round(day.out/c.max_day*100));
  const T={all:()=>true,open:supBusy,bad:x=>x.state!=='done'&&!supBusy(x)&&!x.closed_at,done:x=>x.state==='done'},ops=S.sup.ops.filter(x=>x.state!=='manual'),L=ops.filter(T[supSeg]);
  return '<div class="two"><div><div class="card kp"><div><span class="dim sm">رصيدك عند المورد</span><div class="big">'+(c.balance==null?'؟':egp(c.balance))+'</div><span class="sm">'+(low?'<span class="pill bad">أقل من '+fmt(c.low_balance)+' ج</span> ':'')+'<span class="dim">'+(n==null?'لسه ما اتسألش':n<1?'مش مكفي لطلب متوسط':'يكفي حوالي '+cnt(n,'طلب واحد','طلبين','طلبات','طلب'))+'</span></span><div class="g2"><button class="btn" onclick="supRefresh(this)">حدّث</button><button class="btn p" onclick="topup()">اشحن</button></div><span class="dim sm">'+(c.balance_at?'آخر تحديث '+ago(Date.parse(c.balance_at)):'')+'</span></div>'+
   '<div><div class="pair"><span class="dim">صرف اليوم</span><b class="num">'+fmt(day.out)+'</b></div><div class="pair"><span class="dim">مكسب اليوم</span><b class="num up">'+fmt(day.win)+'</b></div><div class="pair"><span class="dim">صرف الشهر</span><b class="num">'+fmt(mon.out)+'</b></div><div class="pair"><span class="dim">مكسب الشهر</span><b class="num up">'+fmt(mon.win)+'</b></div></div></div>'+
   '<div class="card mt">'+row('truck',c.enabled?'ok':'','الشراء التلقائي '+(c.enabled?'شغال':'مقفول'),c.enabled?'أي طلب يتأكد دفعه بيتشري ويتسلّم لوحده':'الطلبات المدفوعة مستنياك تسلّمها بإيدك',sw(c.enabled,'supOn()','الشراء التلقائي'))+'</div>'+
   '<section class="sec"><div class="h"><h2>العمليات</h2><span class="pill">'+ops.length+'</span></div>'+seg(supSeg,[['all','الكل'],['open','شغالة'],['bad','محتاجاك'],['done','اتسلّمت']].map(([k,l])=>[k,l,k==='all'?null:ops.filter(T[k]).length]),'supSeg')+
    (L.length?'<div class="card">'+L.slice(0,supLim).map(x=>{const o=byId[x.order_id]||{},st=supState(x);return '<button class="row" onclick="supOp(\''+x.id+'\')">'+logo(o.t,o.tool)+'<span class="m"><b>'+bd(o.tool||'؟')+' · '+esc(o.plan||'')+'</b><small><bdi dir="ltr">#'+esc(x.order_id)+'</bdi> · '+ago(Date.parse(x.sent_at||x.created_at))+'</small><span class="tags"><span class="pill '+st[1]+'">'+st[0]+'</span></span></span><span class="supm"><b>'+(x.cost==null||!supSpent(x)?'—':egp(x.cost))+'</b>'+(x.state==='done'&&x.reason!=='closed_before'?'<small class="'+(x.price-x.cost<0?'dn':'up')+'">مكسب '+fmt(x.price-x.cost)+'</small>':'')+'</span></button>';}).join('')+'</div>'+(L.length>supLim?'<button class="btn w sec" onclick="supLim+=15;draw()">عرض المزيد</button>':''):empty(supSeg==='all'?'لسه مفيش عمليات':'مفيش حاجة هنا',supSeg==='all'?'أول طلب يتشري من المورد هيظهر هنا':''))+
    '<p class="dim sm mt">اللي بتشتريه بإيدك من موقع المورد مش بيظهر هنا.</p></section></div>'+
   '<div><section class="sec first"><div class="h"><h2>حدود الصرف</h2><button class="lnk" onclick="supLimits()">تعديل</button></div><div class="card">'+row('cash','ac','أقصى سعر للطلب الواحد','لو المورد طلب أكتر، الطلب بيقف ونبلغك','<b>'+egp(c.max_order)+'</b>')+
    '<div class="row"><span class="ic ac">'+ic('cash')+'</span><span class="m"><b>أقصى صرف في اليوم</b><small>صرفت '+fmt(day.out)+' من '+fmt(c.max_day)+' ج</small><span class="stock"><i class="'+(pct>=80?'lo':'')+'" style="width:'+pct+'%"></i></span></span><b>'+egp(c.max_day)+'</b></div></div></section></div></div>';
}
const supDo=(btn,f)=>run(btn,async()=>{await f();await loadSup();sheetOn?shut():draw();});
function supRefresh(btn){run(btn,async()=>{await fn('supplier-orders',{action:'refresh'});await loadSup();if(S.cat)await loadCat();draw();toast('الرصيد والأسعار اتحدّثوا');});}
function supOn(){const c=S.sup.set,f=async()=>{S.sup.set=await rpc('admin_supplier_settings',{p:{enabled:!c.enabled}});await loadSup();toast(S.sup.set.enabled?'الشراء التلقائي اشتغل':'الشراء التلقائي اتقفل');sheetOn?shut():draw();if(S.sup.set.enabled)fn('supplier-orders',{action:'refresh'}).then(loadSup).then(draw).catch(e=>toast(why(e),true));};
  if(c.enabled)return run(null,f);
  ask('تشغّل الشراء التلقائي؟','أي طلب يتأكد دفعه في الخدمات المفتوحة هيتشري فوراً من رصيدك عند المورد ويوصل للعميل لوحده.\n\nالحد '+fmt(c.max_order)+' ج للطلب و'+fmt(c.max_day)+' ج في اليوم.\nالطلبات اللي اتدفعت قبل التشغيل مش هتتشري.','شغّله',f);}
function supLimits(){const c=S.sup.set;sheet('<h3>حدود الصرف</h3><p class="dim sm">لو طلب عدّى الحد، بيقف ويوصلك على تليجرام</p><div class="stack mt">'+field('sm','أقصى سعر للطلب الواحد (ج)',c.max_order,'inputmode="decimal" dir="ltr"')+field('sd','أقصى صرف في اليوم (ج)',c.max_day,'inputmode="decimal" dir="ltr"')+'</div><button class="btn p w" id="sl">احفظ</button>');
  $('sl').onclick=e=>{const a=Number(latin($('sm').value)),b=Number(latin($('sd').value));if(!(a>=1&&a<=5000)||!(b>=1&&b<=20000))return toast('اكتب رقم صح: لحد 5000 للطلب و20000 لليوم',true);if(b<a)return toast('حد اليوم لازم يكون قد حد الطلب أو أكتر',true);supDo(e.currentTarget,async()=>{await rpc('admin_supplier_settings',{p:{max_order:a,max_day:b}});toast('الحدود اتحفظت');});};}
// ---------- the supplier's services in the store, and the owner's plans bought from him ----------
const SUPSEC={activation:'تفعيلات',box:'بوكسات ودونجل',auth:'Auth وكريديت',samsung:'سامسونج',xiaomi:'شاومي',frp:'FRP',imei:'فحص IMEI وفك حسابات',schematic:'مخططات',files:'ملفات وفيرموير',apple:'آبل',soft:'ويندوز وبرامج',games:'شحن ألعاب',gift:'كروت هدايا',watch:'اشتراكات',web:'سيرفرات ومواقع'};
const SUPHIDE={mine:'عندك نفس الخدمة بسعرك',invoices:'كورس الفواتير',imei_egypt:'IMEI من شبكات مصر',numbers:'أرقام تفعيل',followers:'متابعين',iptv:'IPTV',new:'جديدة، مستنية قرارك'};
function supCat(){if(supCat.on)return;supCat.on=1;supCat.at=Date.now();supCatErr='';loadCat().catch(e=>{supCatErr=why(e);}).finally(()=>{supCat.on=0;if(cur==='sup'&&!sheetOn)draw();});}
supCat.at=0;
const supShown=c=>c.ok&&c.cost>0&&!c.linked&&(c.show==null?!c.hide:c.show);
const supSell=c=>c.own!=null?c.own*c.min:c.price,supWin=c=>supSell(c)-c.cost*c.min;
const supTools=L=>{const m=new Map();L.forEach(c=>m.has(c.tool)?m.get(c.tool).push(c):m.set(c.tool,[c]));return [...m].map(([tool,list])=>({tool,list,on:list.filter(supShown).length}));};
const supNew=()=>supTools(S.cat.filter(c=>c.hide==='new'&&c.show==null&&c.ok));
const T_SVC={on:t=>t.on>0,off:t=>t.on<t.list.length,own:t=>t.list.some(c=>c.own!=null)};
const jv=v=>esc(JSON.stringify(v));
const span=L=>{const v=L.map(supSell),a=Math.min(...v),b=Math.max(...v);return a===b?fmt(a)+' ج':'من '+fmt(a)+' لـ '+fmt(b)+' ج';};
const supToolRow=t=>{const L=t.list.filter(supShown),off=t.list.filter(c=>c.ok&&!c.linked).length-L.length;return '<button class="row" onclick="supTool('+jv(t.tool)+')">'+logo(S.tools.find(x=>norm(x.name)===norm(t.tool)),t.tool)+'<span class="m"><b>'+bd(t.tool)+'</b><small>'+(L.length?cnt(L.length,'خدمة واحدة','خدمتين','خدمات','خدمة')+' · '+span(L):'مش ظاهرة في الموقع')+'</small>'+(off>0&&L.length?'<span class="tags"><span class="pill">'+fmt(off)+' مخفية</span></span>':'')+'</span><span class="dim sm">'+(SUPSEC[t.list[0].sec]||'')+'</span></button>';};
function supSvcList(){
  const w=norm(latin(supQ)).split(' ').filter(Boolean),s=norm(supQ).split(' ').filter(Boolean),L=supTools(S.cat.filter(c=>(!supSec||c.sec===supSec)&&(!s.length||s.every(x=>c.q.includes(x))||w.every(x=>c.q.includes(x))))).filter(T_SVC[supShow]);
  const n=L.reduce((a,t)=>a+(supShow==='on'?t.on:t.list.length),0);
  return L.length?'<p class="dim sm lead">'+cnt(L.length,'أداة واحدة','أداتين','أدوات','أداة')+' · '+cnt(n,'خدمة واحدة','خدمتين','خدمات','خدمة')+'</p><div class="card">'+L.slice(0,supN).map(supToolRow).join('')+'</div>'+(L.length>supN?'<button class="btn w sec" onclick="supN+=60;supList()">عرض المزيد</button>':''):empty('مفيش حاجة هنا',supQ?'جرّب اسم تاني':'');
}
function supList(){const e=$('supL');if(e)e.innerHTML=supTab==='svc'?supSvcList():supMineList();}
const supFind=ph=>'<input class="inp" id="supq" type="search" autocomplete="off" placeholder="'+ph+'" aria-label="'+ph+'" value="'+esc(supQ)+'" oninput="supQ=this.value;supN=40;supList()">';
function supSvcPage(){
  const c=S.sup.set,r=c.rates||{},on=S.cat.filter(supShown),nw=supNew();
  return '<div class="two"><div>'+(nw.length?'<section class="sec first"><div class="h"><h2>جديدة عند المورد</h2><span class="pill wn">'+nw.length+'</span></div><p class="dim sm lead">مش هتظهر في الموقع غير لما توافق عليها</p><div class="card">'+nw.slice(0,20).map(t=>'<div class="ord"><button class="row" onclick="supTool('+jv(t.tool)+')">'+logo(null,t.tool)+'<span class="m"><b>'+bd(t.tool)+'</b><small>'+cnt(t.list.length,'خدمة واحدة','خدمتين','خدمات','خدمة')+' · '+span(t.list)+'</small></span></button><div class="r2"><button class="btn p" onclick="supToolSet('+jv(t.tool)+',true,this)">اعرضها</button><button class="btn" onclick="supToolSet('+jv(t.tool)+',false,this)">لأ</button></div></div>').join('')+'</div></section>':'')+
    '<section class="sec'+(nw.length?'':' first')+'"><div class="stack">'+supFind('دوّر على أداة أو خدمة')+'<select class="inp" aria-label="القسم" onchange="supSec=this.value;supN=40;supList()"><option value="">كل الأقسام</option>'+Object.entries(SUPSEC).map(([k,l])=>'<option value="'+k+'"'+(k===supSec?' selected':'')+'>'+l+'</option>').join('')+'</select></div><div class="mt"></div>'+seg(supShow,[['on','الظاهرة'],['off','المخفية'],['own','بسعر مني']],'supShow')+'<div id="supL">'+supSvcList()+'</div></section></div>'+
   '<div><section class="sec first"><div class="card">'+row('truck',c.sell?'ok':'','خدمات المورد في الموقع',c.sell?'ظاهرة للعملاء: '+fmt(on.length)+' خدمة':'مقفولة: العملاء شايفين أدواتك بس',sw(c.sell,'supSellOn()','خدمات المورد في الموقع'))+row('sync','','الأسعار بتتحدّث لوحدها كل ساعة',c.prices_at?'آخر تحديث '+ago(Date.parse(c.prices_at)):'لسه ما اتحدّثتش','<button class="btn" onclick="supRefresh(this)">حدّث</button>')+'</div></section>'+
    '<section class="sec"><div class="h"><h2>نسبة ربحك</h2><button class="lnk" onclick="supRates()">تعديل</button></div><div class="card">'+[['a','تكلفة لحد 100 ج','أقل مكسب '+fmt(r.min)+' ج'],['b','من 100 لـ 1,000 ج',''],['c','من 1,000 لـ 5,000 ج',''],['d','أكتر من 5,000 ج','']].map(([k,l,x])=>'<div class="row"><span class="m"><b>'+l+'</b>'+(x?'<small>'+x+'</small>':'')+'</span><b class="num">+'+fmt(r[k])+'%</b></div>').join('')+'</div><p class="dim sm mt">النسب دي لخدمات المورد بس. باقات أدواتك بأسعارك إنت.</p></section></div></div>';
}
function supSellOn(){const c=S.sup.set,on=!c.sell,f=async()=>{await rpc('admin_supplier_settings',{p:{sell:on}});await loadSup();toast(on?'خدمات المورد ظهرت في الموقع':'خدمات المورد اتقفلت من الموقع');sheetOn?shut():draw();};
  ask(on?'تعرض خدمات المورد في الموقع؟':'تقفل خدمات المورد؟',on?fmt(S.cat.filter(supShown).length)+' خدمة هتظهر للعملاء بأسعارك، وتقدر تقفلها في أي وقت.'+(c.enabled?'':'\n\nالشراء التلقائي مقفول، فطلباتها هتستناك تنفّذها بإيدك من موقع المورد.'):'هتختفي من الموقع فورًا. الطلبات اللي اتسجّلت هتكمّل عادي.',on?'اعرضها':'اقفلها',f,!on);}
function supRates(){const r=S.sup.set.rates||{},F=[['a','تكلفة لحد 100 ج (%)'],['min','أقل مكسب في الخدمة (ج)'],['b','من 100 لـ 1,000 ج (%)'],['c','من 1,000 لـ 5,000 ج (%)'],['d','أكتر من 5,000 ج (%)']];
  sheet('<h3>نسبة ربحك</h3><p class="dim sm">أسعار خدمات المورد في الموقع بتتغيّر فورًا</p><div class="stack mt">'+F.map(([k,l])=>field('sr_'+k,l,r[k],'inputmode="decimal" dir="ltr"')).join('')+'</div><button class="btn p w mt" id="srs">احفظ</button>');
  $('srs').onclick=e=>{const v={};for(const [k] of F){const t=latin($('sr_'+k).value);v[k]=Number(t);if(t===''||!(v[k]>=0&&v[k]<=500))return toast('اكتب رقم من 0 لـ 500',true);}
    supDo(e.currentTarget,async()=>{await rpc('admin_supplier_settings',{p:{rates:v}});await loadCat();toast('النسب اتحفظت');});};}
function supTool(tool){
  const L=S.cat.filter(c=>c.tool===tool);if(!L.length)return;const n=L.filter(supShown).length,can=L.filter(c=>c.ok&&!c.linked).length;
  sheet('<h3>'+bd(tool)+'</h3><p class="dim sm">'+(SUPSEC[L[0].sec]||'')+' · '+(n?fmt(n)+' ظاهرة من '+fmt(can):'مش ظاهرة في الموقع')+'</p>'+(can?'<div class="g2"><button class="btn'+(n<can?' p':'')+'" onclick="supToolSet('+jv(tool)+',true,this)"'+(n<can?'':' disabled')+'>اعرض الكل</button><button class="btn" onclick="supToolSet('+jv(tool)+',false,this)"'+(n?'':' disabled')+'>اخفي الكل</button></div>':'')+
   '<div class="card mt">'+L.slice(0,120).map(c=>'<div class="row"><span class="m"><b>'+esc(c.ar)+'</b><small dir="auto">'+esc(c.name)+'</small><small>تكلفته '+fmt(c.cost)+' ج'+(c.linked?'':' · بيتباع '+fmt(c.own!=null?c.own:c.min>1?c.price/c.min:c.price)+' ج'+(c.min>1?' (أقل كمية '+fmt(c.min)+')':''))+'</small><span class="tags">'+(!c.ok?'<span class="pill bad">مش موجودة عند المورد</span>':c.linked?'<span class="pill ac">مربوطة بباقة عندك</span>':(supWin(c)>0?'<span class="pill ok">مكسبك '+fmt(supWin(c))+' ج</span>':'<span class="pill bad">خسارة '+fmt(-supWin(c))+' ج</span>')+(c.own!=null?'<span class="pill ac">سعرك</span>':'')+(c.hide&&c.show==null?'<span class="pill">'+(SUPHIDE[c.hide]||c.hide)+'</span>':''))+'</span>'+(c.ok&&!c.linked?'<button class="lnk" onclick="supOwn('+c.id+')">غيّر السعر</button>':'')+'</span>'+(c.ok&&!c.linked?sw(supShown(c),'supItem('+c.id+',this)',c.ar):'')+'</div>').join('')+'</div>'+(L.length>120?'<p class="dim sm mt">و'+fmt(L.length-120)+' كمان. دوّر عليها بالاسم في القايمة.</p>':''));
}
const supKeep=f=>{const y=$('sheet').scrollTop;f();$('sheet').scrollTop=y;};
function supItem(id,btn){const c=S.cat.find(x=>x.id===id),on=!supShown(c);run(btn,async()=>{await rpc('admin_supplier_item',{p:{id,show:on}});c.show=on;supKeep(()=>supTool(c.tool));toast(on?'هتظهر في الموقع':'اتخفت من الموقع');});}
function supToolSet(tool,on,btn){run(btn,async()=>{await rpc('admin_supplier_item',{p:{tool,show:on}});S.cat.forEach(c=>{if(c.tool===tool)c.show=on;});sheetOn?supTool(tool):draw();toast(on?'الأداة هتظهر في الموقع':'الأداة اتخفت من الموقع');});}
function supOwn(id){const c=S.cat.find(x=>x.id===id),auto=c.price/c.min;
  sheet('<h3>'+bd(c.tool)+'</h3><p class="dim sm">'+esc(c.ar)+'</p><div class="mt"></div>'+kv('تكلفته عليك',fmt(c.cost)+' ج')+kv('السعر التلقائي',fmt(auto)+' ج')+'<div class="stack mt">'+field('so','سعرك'+(c.many?' للواحدة':'')+' (ج)',c.own,'inputmode="decimal" dir="ltr" placeholder="'+fmt(auto)+'"')+'</div><p class="dim sm mt">السعر اللي تكتبه بيفضل ثابت حتى لو المورد غيّر سعره.</p><button class="btn p w mt" id="sos">احفظ</button>'+(c.own!=null?'<button class="btn w mt" id="soa">رجّعه للسعر التلقائي</button>':''));
  const save=(v,b)=>run(b,async()=>{await rpc('admin_supplier_item',{p:{id,price:v}});c.own=v;supTool(c.tool);toast(v==null?'رجع للسعر التلقائي':'السعر اتحفظ');});
  $('sos').onclick=e=>{const v=Number(latin($('so').value));if(!(v>0&&v<=1e6))return toast('اكتب السعر',true);if(v<=c.cost)return toast('السعر ده أقل من التكلفة أو قدها ('+fmt(c.cost)+' ج)',true);save(v,e.currentTarget);};if($('soa'))$('soa').onclick=e=>save(null,e.currentTarget);}
// every plan of the owner's tools, with the supplier's service it is bought as (s) and what is left for him (w)
function supMine(){
  const by=new Map(S.sup.svc.map(s=>[norm(s.tool)+'|'+norm(s.plan),s]));
  const names=new Set(S.sup.svc.map(s=>norm(s.tool))),has=new Set(S.tools.filter(t=>names.has(norm(t.name))).map(t=>t.id));     // tools bought from him first
  return S.tools.flatMap(t=>plansOf(t.id).filter(p=>p.active!==false&&t.active!==false).map(p=>{const s=[p.duration_ar,p.short_ar].map(v=>by.get(norm(t.name)+'|'+norm(v))).find(Boolean);return {t,p,s,price:p.price==null?null:Number(p.price),w:s&&s.cost!=null&&p.price!=null?Number(p.price)-s.cost:null};})).sort((a,b)=>has.has(b.t.id)-has.has(a.t.id));
}
// recommended price for an owner plan = the supplier's automatic price (cost + your margin), per unit
function recPrice(x){if(!x||!x.s)return null;const k=S.cat&&S.cat.find(c=>c.id===x.s.service_id);if(k&&k.price!=null&&k.min)return k.min>1?Math.ceil(k.price/k.min):Math.round(k.price);const c=x.s.cost;if(c==null)return null;const r=(S.sup&&S.sup.set&&S.sup.set.rates)||{},pc=c<=100?r.a:c<=1000?r.b:c<=5000?r.c:r.d;let p=Number(c)*(1+(Number(pc)||0)/100);if(r.min!=null)p=Math.max(p,Number(c)+Number(r.min));return Math.ceil(p);}
function lossGo(){supTab='mine';supMf='bad';go('sup');}
function planFixPrice(pid,btn){const x=supMine().find(x=>x.p.id===pid);if(!x)return;const rec=recPrice(x);if(rec==null)return toast('السعر التلقائي مش معروف',true);run(btn,async()=>{const usd=usdOf(rec);await q(catalogSb.from('catalog_plans').update({price:rec,usd}).eq('id',pid).select('id'));x.p.price=rec;x.p.usd=usd;toast('السعر بقى '+fmt(rec)+' ج');sheetOn?supPlan(pid):draw();});}
function planStop(pid){const x=supMine().find(x=>x.p.id===pid);if(!x)return;ask('توقف بيع الباقة دي؟','هتختفي من الموقع فورًا لحد ما تشغّلها تاني من صفحة الأدوات.','وقّفها',async()=>{await q(catalogSb.from('catalog_plans').update({active:false}).eq('id',pid).select('id'));x.p.active=false;toast('الباقة اتوقفت من الموقع');shut();draw();},1);}
function fixAllPrices(btn){const L=supMine().filter(x=>x.s&&x.s.available!==false&&x.price!=null&&x.w!=null&&x.w<=0&&recPrice(x)!=null&&recPrice(x)>x.price);if(!L.length)return toast('مفيش أسعار محتاجة تحديث');ask('تحدّث '+cnt(L.length,'باقة','باقتين','باقات','باقة')+'؟','كل باقة خسرانة هتاخد السعر التلقائي من المورد. تقدر تغيّرها بعدين من صفحة الأدوات.','حدّث الكل',async()=>{let d=0;for(const x of L){const rec=recPrice(x),usd=usdOf(rec);await q(catalogSb.from('catalog_plans').update({price:rec,usd}).eq('id',x.p.id).select('id'));x.p.price=rec;x.p.usd=usd;d++;}toast('اتحدّثت '+cnt(d,'باقة','باقتين','باقات','باقة'));draw();});}
const T_MINE={all:()=>true,bad:x=>x.s&&((x.w!=null&&x.w<=0)||!x.s.available),no:x=>!x.s};
function supMineList(){
  const s=norm(supQ).split(' ').filter(Boolean),L=supMine().filter(T_MINE[supMf]).filter(x=>s.every(w=>norm(x.t.name+' '+x.p.duration_ar+' '+(x.p.short_ar||'')).includes(w)));if(!L.length)return empty(supMf==='bad'?'مفيش باقات خسرانة':'مفيش حاجة هنا','');
  const fixable=L.filter(x=>x.s&&x.price!=null&&x.w!=null&&x.w<=0&&recPrice(x)!=null&&recPrice(x)>x.price);
  const top=supMf==='bad'&&fixable.length?'<button class="btn p w" onclick="fixAllPrices(this)">حدّث كل الأسعار من المورد ('+fixable.length+')</button><div class="mt"></div>':'';
  let last='';return top+L.map(x=>{const h=x.t.id===last?'':(last?'</div></section>':'')+'<section class="sec first mt"><div class="h"><h2>'+bd(x.t.name)+'</h2></div><div class="card">';last=x.t.id;const v=x.s,ch=v&&v.cost_changed_at&&Date.now()-Date.parse(v.cost_changed_at)<14*864e5&&v.cost_before!=null;
    return h+'<div class="row"><button class="m" onclick="supPlan('+jv(x.p.id)+')" style="text-align:start"><b>'+esc(x.p.duration_ar||x.p.short_ar)+'</b><small>'+(x.price==null?'من غير سعر':'بتبيعه '+fmt(x.price)+' ج')+(!v?'':v.cost==null?' · تكلفته مش معروفة':' · تكلفته '+fmt(v.cost)+' ج')+'</small><span class="tags">'+(!v?'<span class="pill">من غير ربط: بتسلّمه بإيدك</span>':!v.available?'<span class="pill bad">مش موجودة عند المورد</span>':x.w==null?'':x.w>0?'<span class="pill ok">مكسبك '+fmt(x.w)+' ج</span>':'<span class="pill bad">مش هيتشري: '+(x.w<0?'خسارة '+fmt(-x.w)+' ج':'مفيش مكسب')+'</span>')+(ch?'<span class="pill wn">كان '+fmt(v.cost_before)+' ج</span>':'')+'</span></button>'+(v?sw(v.enabled,'supSvc(\''+v.id+'\')',v.tool+' '+v.plan):'<button class="btn" onclick="supPlan('+jv(x.p.id)+')">اربط</button>')+'</div>';}).join('')+'</div></section>';
}
function supMinePage(){
  const M=supMine(),n=k=>M.filter(T_MINE[k]).length;
  return '<p class="dim sm lead">كل باقة مربوطة بتتشري من المورد لوحدها لما الشراء التلقائي يكون شغال. الأسعار هنا بتتعدّل من صفحة الأدوات.</p>'+supFind('دوّر على باقة')+'<div class="mt"></div>'+seg(supMf,[['all','الكل',M.length],['bad','من غير مكسب',n('bad')],['no','من غير ربط',n('no')]],'supMf')+'<div id="supL">'+supMineList()+'</div>';
}
let supPq='';
function supPlan(pid){
  const x=supMine().find(x=>x.p.id===pid);if(!x)return;const k=x.s&&S.cat.find(c=>c.id===x.s.service_id);supPq=x.t.name;
  sheet('<h3>'+bd(x.t.name)+' · '+esc(x.p.duration_ar||x.p.short_ar)+'</h3><p class="dim sm">'+(x.price==null?'من غير سعر':'بتبيعه '+fmt(x.price)+' ج')+'</p>'+(function(){const rec=recPrice(x);return x.s&&x.price!=null&&rec!=null&&rec>x.price?'<div class="card mt"><div class="row"><span class="m"><b class="'+(x.w!=null&&x.w<=0?'dn':'')+'">'+(x.w!=null&&x.w<=0?'بتبيعها بخسارة':'سعرها أقل من المقترح')+'</b><small>التكلفة '+fmt(x.s.cost)+' ج · المقترح '+fmt(rec)+' ج</small></span></div><div class="g2" style="margin-top:10px"><button class="btn p" onclick="planFixPrice('+jv(x.p.id)+',this)">حدّث لـ '+fmt(rec)+' ج</button><button class="btn d" onclick="planStop('+jv(x.p.id)+')">وقّف البيع</button></div></div>':'';})()+(x.s?'<div class="card mt"><div class="row"><span class="m"><small>بتتشري كـ</small><b dir="auto">'+esc(k?k.name:x.s.service_name||'#'+x.s.service_id)+'</b><small>'+(x.s.cost==null?'':'تكلفته '+fmt(x.s.cost)+' ج')+'</small></span><button class="lnk bad" id="spu">فك الربط</button></div></div>':'')+
   '<div class="stack mt">'+field('spq',x.s?'اختار خدمة تانية':'اختار الخدمة اللي بتشتريها',supPq,'type="search" autocomplete="off"')+'</div><div id="spl" class="mt"></div>');
  const list=()=>{const w=norm(supPq).split(' ').filter(Boolean),L=S.cat.filter(c=>c.ok&&c.cost>0&&w.every(v=>c.q.includes(v))&&!(x.s&&c.id===x.s.service_id));$('spl').innerHTML=L.length?'<div class="card">'+L.slice(0,40).map(c=>{const g=x.price==null?null:x.price-c.cost;return '<button class="row" data-id="'+c.id+'"><span class="m"><b>'+esc(c.ar)+'</b><small dir="auto">'+esc(c.name)+'</small></span><span class="supm"><b>'+egp(c.cost)+'</b>'+(g==null?'':'<small class="'+(g>0?'up':'dn')+'">'+(g>0?'مكسب ':'خسارة ')+fmt(Math.abs(g))+'</small>')+'</span></button>';}).join('')+'</div>'+(L.length>40?'<p class="dim sm mt">اكتب كلمة كمان عشان تقرّب.</p>':''):empty('مفيش خدمة بالاسم ده','جرّب كلمة أقصر من اسم الأداة');};
  list();$('spq').oninput=e=>{supPq=e.target.value;list();};
  const set=(id,b,m)=>run(b,async()=>{await rpc('admin_supplier_link',{p_tool:x.t.name,p_plan:x.s?x.s.plan:x.p.duration_ar||x.p.short_ar,p_service:id});await Promise.all([loadSup(),loadCat()]);shut();toast(m);});
  $('spl').onclick=e=>{const b=e.target.closest('[data-id]');if(b)set(Number(b.dataset.id),b,'الباقة اتربطت');};if($('spu'))$('spu').onclick=e=>set(null,e.currentTarget,'الربط اتشال، وطلباتها هتستناك');
}
function supSvc(id){const s=S.sup.svc.find(x=>x.id===id);run(null,async()=>{await rpc('admin_supplier_service',{p_id:id,p_enabled:!s.enabled});s.enabled=!s.enabled;draw();toast(s.enabled?'الخدمة اتفتحت للشراء التلقائي':'الخدمة اتقفلت، وطلباتها هتستناك');});}
function supOp(id){
  const x=S.sup.ops.find(x=>x.id===id);if(!x)return;const o=byId[x.order_id],st=supState(x),open=o&&SEG.work.includes(o.status),late=x.state==='waiting'&&Date.now()-Date.parse(x.sent_at)>9e5,w=supWhy(x);
  const hint=x.state!=='review'||x.balance_before==null||x.balance_after==null?'':x.balance_before-x.balance_after>=x.cost-.01?'رصيدك نزل من '+fmt(x.balance_before)+' لـ '+fmt(x.balance_after)+' ج، يعني غالبًا اتشرى. هتلاقي بياناته في طلباتك على موقع المورد.':'رصيدك ما نقصش، يعني غالبًا ما اتشراش.';
  sheet('<h3>'+(o?bd(o.tool)+' · '+esc(o.plan):'عملية شراء')+'</h3><span class="pill '+st[1]+'">'+st[0]+'</span> <button class="lnk num" dir="ltr" onclick="'+(o?'det('+js(o.id)+')':'')+'">#'+esc(x.order_id)+'</button>'+(w?'<div class="note'+(st[1]==='bad'?' bad':'')+'">'+w+(hint?'<br>'+hint:'')+'</div>':'<div class="mt"></div>')+
   (x.ref?kv('رقمه عند المورد','<button class="lnk" dir="ltr" onclick="copy('+js(x.ref)+')">'+esc(x.ref)+'</button>'):'')+kv('العميل دفع',egp(x.price))+(x.cost==null?'':kv(supSpent(x)?'دفعت للمورد':'سعر المورد',egp(x.cost)))+(x.state==='done'&&x.reason!=='closed_before'?kv('مكسبك','<span class="'+(x.price<x.cost?'dn':'up')+'">'+fmt(x.price-x.cost)+' ج</span>'):'')+
   (x.sent_at?kv('اتبعت للمورد',fdate(x.sent_at)):kv('دخل القايمة',fdate(x.created_at)))+(x.done_at?kv('المورد سلّم',fdate(x.done_at)):x.checked_at?kv('آخر مرة سألناه',ago(Date.parse(x.checked_at))):'')+(x.qty>1?kv('الكمية',fmt(x.qty)):'')+(x.message&&x.state!=='done'?kv(x.reason==='data'?'الناقص':'كلام المورد',esc(x.message)):'')+
   (x.code?'<div class="msg mt"><b>رد المورد زي ما وصل</b>\n'+esc(String(x.code).replace(/<\s*br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,''))+'</div>':'')+
   (x.ref&&['waiting','review'].includes(x.state)?'<button class="btn '+(late||x.state==='review'?'':'p')+' w mt" id="sq">اسأل المورد تاني</button>':'')+
   (open&&x.reason==='balance'?'<button class="btn p w mt" onclick="topup()">اشحن رصيد المورد</button>':'')+
   (open&&(!supBusy(x)||late)?'<button class="btn '+(x.reason==='balance'?'':'p')+' w mt" onclick="dlv('+js(o.id)+')">سلّم يدوي</button>':'')+
   (open&&supBusy(x)&&!late?'<p class="dim sm mt">سيبه يكمل لوحده. لو عدّى ربع ساعة هنبلغك ويظهر زرار التسليم اليدوي.</p>':''));
  const b=$('sq');if(b)b.onclick=e=>run(e.currentTarget,async()=>{const d=await fn('supplier-orders',{action:'check',id:x.id});await Promise.all([loadOrders(),loadSup()]);build();toast({delivered:'المورد سلّم، والبيانات وصلت للعميل',rejected:'المورد رفض الطلب',review:'لسه من غير بيانات'}[d.state]||'المورد لسه شغال عليه');supOp(x.id);});
}

// ---------- start + live updates ----------
const V={home,ord:orders,tool:tools,ppl:people,sup:supplier,set:settings,top:tops};
function ring(f){const o=f[f.length-1];toast(f.length>1?f.length+' طلبات جديدة':'طلب جديد: '+o.tool);try{const a=new (window.AudioContext||window.webkitAudioContext)(),x=a.createOscillator(),g=a.createGain();x.connect(g);g.connect(a.destination);x.frequency.value=880;g.gain.setValueAtTime(.15,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.35);x.start();x.stop(a.currentTime+.35);}catch(e){}if(navigator.vibrate)navigator.vibrate(120);}
let busy=false;
async function refresh(all,btn){
  if(busy)return;busy=true;if(btn)btn.classList.add('wait');
  try{const n=S.pays.map(p=>p.id+p.status).join()+JSON.stringify([S.set,S.mnt,S.sup,S.tops.map(t=>t.id+t.status)]);const ch=await loadOrders(all);await Promise.all([loadMoney(),loadSup()]);if(all||ch)await loadStock();if(all)await Promise.all([loadCatalog(),loadCodes()]);
    const was=online;online=true;if(all||ch||!was||n!==S.pays.map(p=>p.id+p.status).join()+JSON.stringify([S.set,S.mnt,S.sup,S.tops.map(t=>t.id+t.status)])){build();if(!sheetOn)draw();else nav();}if(all&&btn)toast('اتحدّث');}
  catch(e){if(!ordersSession()&&!sheetOn)return location.replace('../');const was=online;online=false;if(was&&!sheetOn)draw();if(btn)toast(why(e),true);}
  finally{busy=false;if(btn&&btn.isConnected)btn.classList.remove('wait');}
}
async function boot(){
  if(localStorage.getItem('alalmie_app_theme')==='light')document.documentElement.classList.add('light');
  const say=(t,b)=>{$('view').innerHTML='<div class="boot"><img src="../icon-192.png" alt="" width="72" height="72"><p>'+t+'</p>'+(b||'')+'</div>';};
  say('لحظة…');
  try{
    const {data:{session:c}}=await catalogSb.auth.getSession();let s=ordersSession();
    if(!c||_claims(c.access_token).aal!=='aal2'||!s)return location.replace('../');
    if(!ordersUnlocked(s)&&!(s=await ordersUnlock(s)))return location.replace('../');
    await ordersFresh(s);                                  // a session ended from another device is noticed here at once
    await Promise.all([loadOrders(true),loadMoney(),loadSup(),loadStock(),loadCodes(),loadCatalog()]);
  }catch(e){if(!ordersSession())return location.replace('../');return say(esc(why(e)),'<button class="btn p" onclick="boot()">جرّب تاني</button><button class="btn" onclick="signOutEverything().then(()=>location.replace(\'../\'))">اخرج وادخل تاني</button>');}
  sessionStorage.removeItem('alalmie_app_at');ready=true;const h=location.hash.slice(1);if(V[h])cur=h;try{history.replaceState({v:cur},'','#'+cur);}catch(e){}build();draw();
  papi('config').then(c=>{tg=!!c.telegram;if(cur==='set'&&!sheetOn)draw();}).catch(()=>{});pushGet().then(p=>{push=p;if(p==='on'&&window.AlalmieApp)natOn(true).catch(()=>{}); // the phone's address can change: the server gets today's one
    if(cur==='set'&&!sheetOn)draw();}).catch(()=>{push='no';});
  setInterval(()=>{if(!document.hidden)refresh();},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});addEventListener('online',()=>refresh());
  if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='refresh'){if(!sheetOn)go('ord','new');refresh();}});
}
catalogSb.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT')location.replace('../');});
boot();
