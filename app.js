/* Safety Passport (جواز السلامة). Copyright (c) 2026 Dathin Contracting Co. All rights reserved.
   Proprietary software: no copying, modification or redistribution without written permission. See LICENSE. */
{
const CFG=window.SP_CONFIG||{};
const COURSES0=[];
const CATS=['Toolbox Talk (TBT)','Safety Start Training','Training List','In-House Training','3rd Party Training'];
const TBT=[["Personal Protective Equipment (PPE)", "مهمات الوقاية الشخصية"], ["Hazards in Excavation Sites & Around Heavy Machines", "مخاطر العمل داخل مواقع الحفريات وبجوار المعدات الثقيلة"], ["Safety Rules for Working Around Heavy Equipment", "قواعد السلامة للعمل حول المعدات الثقيلة"], ["Ladder Safety", "السلامة عند استخدام السلالم"], ["Excavation & Trenching", "أعمال الحفر والخنادق"], ["Safe Work Practices on Site", "ممارسات العمل الآمن في الموقع"], ["Behavioral Safety & Accountability", "السلامة السلوكية والمساءلة"], ["Hand Tools Safety", "تعليمات وإرشادات السلامة عند استعمال العدد اليدوية"], ["Confined Spaces", "العمل داخل الأماكن المغلقة"], ["Cavities & Caving-in in Excavations & Trenches", "التكهفات في أعمال الحفر والخنادق"], ["Rain Emergency", "حالات الطوارئ أثناء الأمطار"], ["Housekeeping", "النظافة والترتيب"], ["Excavation Safety & Collapse Prevention", "سلامة الحفريات ومنع الانهيارات"], ["Safety Induction", "تعريف السلامة"], ["Health & Hygiene Requirements on Site", "متطلبات الصحة والنظافة في موقع العمل"], ["Environmental Awareness on Site", "الوعي البيئي في موقع العمل"], ["Security Awareness", "الوعي الأمني"], ["Safe Lifting", "الرفع الآمن"], ["Lowering & Laying Pipes in Trenches", "إنزال وتمديد المواسير داخل الخنادق"], ["Electrical Safety & Underground/Overhead Utilities", "السلامة الكهربائية والخدمات الأرضية والعلوية"], ["Working in Cold Weather", "العمل في الأجواء الباردة والشتاء"], ["Slips, Trips & Falls", "الانزلاق والتعثر والسقوط"], ["First Aid, Evacuation & Assembly Point", "الإسعافات الأولية والإخلاء ونقطة التجمع"], ["Permit to Work System", "نظام تصاريح العمل"], ["Compaction Equipment, Vibration & Noise", "معدات الدمك والاهتزاز والضوضاء"], ["Biological Hazards & Hygiene in Sewer Works", "المخاطر البيولوجية والنظافة الشخصية في أعمال الصرف"], ["Near-Miss Reporting & Stop Work Authority", "الإبلاغ عن الحوادث الوشيكة وصلاحية إيقاف العمل"], ["Heat Stress", "الإجهاد الحراري"], ["Fire Extinguisher Use", "استخدام طفايات الحريق"], ["Gas Testing & H₂S in Sewer Works", "قياس الغازات وغاز كبريتيد الهيدروجين في شبكات الصرف"], ["Traffic Management & Road Work Zones", "إدارة الحركة المرورية ومناطق العمل على الطرق"], ["Hand & Power Tools Safety", "السلامة في استخدام العدد اليدوية والكهربائية"], ["Dust & Sandstorms", "العواصف الترابية والغبار"]];const BASIC=TBT.map(t=>t[0]);const BASIC_AR=Object.fromEntries(TBT);
const COURSES=[...new Set([...BASIC,...COURSES0])];
const EQUIP=['Mobile Crane','Crawler Crane','Tower Crane','Excavator','Wheel Loader','Backhoe Loader','Bulldozer','Motor Grader','Road Roller','Forklift','Telehandler','Boom Truck','Man Lift / Aerial Platform','Dump Truck','Concrete Pump'];
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=$('#app'),ov=$('#ov'),md=$('#md');
const configured=CFG.url&&!CFG.url.includes('YOUR-PROJECT')&&CFG.key&&!CFG.key.includes('YOUR-');
const sb=configured?supabase.createClient(CFG.url,CFG.key):null;
let isAdmin=false,canEdit=false,fSup='',session=null,workers=[],settings={},loaded=false,tab='list',q='',fType='',fStat='';
const S=()=>({project:'المناخ',owner:'شركة المياه الوطنية',contractor:'',consultant:'',pmc:'',warnDays:30,...settings});
const BASE=location.origin+location.pathname;

/* ---------- rows <-> objects ---------- */
const MAP={code:'code',employeeNo:'employee_no',supervisor:'supervisor',sponsorship:'sponsorship',type:'type',name:'name',nameAr:'name_ar',job:'job',iqama:'iqama',iqamaExpiry:'iqama_expiry',nationality:'nationality',company:'company',blood:'blood',emergency:'emergency',notes:'notes',photo:'photo',courses:'courses',tov:'tov',token:'token'};
const fromRow=r=>{const o={id:r.id,updatedAt:r.updated_at};for(const [k,c] of Object.entries(MAP))o[k]=r[c]??(k==='courses'||k==='tov'?[]:'');return o};
const toRow=o=>{const r={};for(const [k,c] of Object.entries(MAP)){if(k==='token')continue;let v=o[k];if(v===''&&k!=='name')v=null;r[c]=v}r.courses=o.courses||[];r.tov=o.tov||[];r.updated_at=new Date().toISOString();return r};

const lgImg=(id,cls='lg')=>id?`<img class="${cls}" src="${esc(fileUrl(id))}" alt="">`:'';
const projStrip=()=>{const s=S();const c=[['المشروع · Project',(s.projectFull||s.project)+(s.contractNo?' — عقد رقم '+s.contractNo:'')+(s.projectId?' — '+s.projectId:''),''],['المالك · Owner',s.owner,s.ownerLogo],['إدارة المشروع · PMC',s.pmc,s.pmcLogo],['الاستشاري · Consultant',s.consultant,s.consultantLogo],['المقاول · Contractor',s.contractor,s.contractorLogo]].filter((x,i)=>i<2||x[1]||x[2]);return `<section class="proj"><div class="wrap">${c.map(([l,v,g])=>`<div class="pc">${lgImg(g)}<div><span>${l}</span><b>${esc(v||'—')}</b></div></div>`).join('')}</div></section>`};
let view='table';

/* Category (w.type): 'worker' = derive from the job title, a key below, or a custom name typed by the user ("فني لحام / Welder"). */
const ROLES=[['engineer',/مهندس|engineer/i,'ENGINEER','مهندس'],['safety',/مراقب سيفتي|سلامة|safety/i,'SAFETY OFFICER','مراقب سلامة'],['supervisor',/مراقب|supervisor|foreman/i,'SUPERVISOR','مراقب'],['admin',/إداري|اداري|admin/i,'ADMIN STAFF','إداري'],['surveyor',/مساح|survey/i,'SURVEYOR','مساح'],['driver',/سائق|driver/i,'DRIVER','سائق'],['technician',/مهني|سباك|كهربائي|technician|plumber|electrician/i,'TECHNICIAN','مهني']];
const ROLE_NAME={worker:['WORKER','عامل'],operator:['OPERATOR','مشغل معدات'],...Object.fromEntries(ROLES.map(([k,,en,ar])=>[k,[en,ar]]))};
const isKey=k=>Object.hasOwn(ROLE_NAME,k);
// 'labourer' = explicitly set to Worker although the job title suggests another category
const catOf=w=>{const t=String(w.type||'').trim(),j=w.job||'';if(t==='labourer')return 'worker';if(t&&t!=='worker')return t;if(/مشغل|operator/i.test(j))return 'operator';const r=ROLES.find(r=>r[1].test(j));return r?r[0]:'worker'};
const roleName=c=>{if(isKey(c))return ROLE_NAME[c];const p=c.split('/').map(x=>x.trim()).filter(Boolean),ar=p.filter(x=>/[؀-ۿ]/.test(x)).join(' / '),en=p.filter(x=>!/[؀-ۿ]/.test(x)).join(' / ');return [en.toUpperCase(),ar]};
const roleOf=w=>roleName(catOf(w));
const roleShort=c=>{const [en,ar]=roleName(c);return ar||en};
// Excel text for the category; parseCat reads it back
const typeLabel=w=>{const t=w.type||'worker';return isKey(t)?ROLE_NAME[t][0].toLowerCase().replace(/\b\w/g,x=>x.toUpperCase()):t==='labourer'?'Labourer':t};
const catList=()=>[...Object.keys(ROLE_NAME),...[...new Set(workers.map(catOf))].filter(c=>!isKey(c)).sort((a,b)=>a.localeCompare(b,'ar'))];
const catOptions=()=>catList().map(c=>`<option value="${esc(c)}">${esc(roleShort(c))}${c==='operator'?' (TUV)':''}</option>`).join('');
// Typed or imported text -> stored category. Reuses a known category when the name matches.
function parseCat(text){const t=String(text||'').replace(/\s+/g,' ').trim().slice(0,60),l=t.toLowerCase();if(!t)return '';if(l==='labourer')return 'labourer';
  return catList().find(c=>c.toLowerCase()===l||roleName(c).some(n=>n&&n.toLowerCase()===l))||t}
/* ---------- dates & status ---------- */
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const pd=s=>{if(!s)return null;const [y,m,d]=String(s).slice(0,10).split('-').map(Number);if(!y)return null;return new Date(y,(m||1)-1,d||1)};
const days=s=>{const d=pd(s);return d?Math.round((d-today())/864e5):null};
function st(exp){const n=days(exp);if(n===null)return 'none';if(n<0)return 'bad';if(n<=+S().warnDays)return 'warn';return 'ok'}
const SL={ok:'ساري · Valid',warn:'ينتهي قريباً · Expiring',bad:'منتهي · Expired',none:'بدون تاريخ'};
const chip=(s,t)=>`<span class="chip s-${s}">${esc(t||SL[s])}</span>`;
function items(w){const a=[];(w.courses||[]).forEach(c=>a.push({title:c.title,expiry:c.expiry,w}));(w.tov||[]).forEach(c=>a.push({title:'TUV · '+(c.equipment||''),expiry:c.expiry,w}));return a}
const iqItem=w=>w.iqamaExpiry?[{kind:'iqama',title:'الإقامة · Iqama',expiry:w.iqamaExpiry,w}]:[];
function wst(w){const s=items(w).map(i=>st(i.expiry));if(!s.length)return 'none';if(s.includes('bad'))return 'bad';if(s.includes('warn'))return 'warn';return 'ok'}
const fmt=s=>{const d=pd(s);return d?d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'—'};
const ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const photoUrl=w=>w&&w.photo&&sb?sb.storage.from('photos').getPublicUrl(w.photo).data.publicUrl:'';
const avatar=(w,cls='av')=>photoUrl(w)?`<img class="${cls}" src="${esc(photoUrl(w))}" alt="" crossorigin="anonymous">`:`<div class="${cls}">${esc(ini(w.name))}</div>`;
const link=w=>BASE+'?p='+encodeURIComponent(w.token||'');
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3500)}
function save(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
const isoLocal=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

/* ---------- QR ---------- */
function qrDraw(ctx,x,y,size,text){const qr=qrcode(0,'M');qr.addData(text);qr.make();const n=qr.getModuleCount(),m=size/(n+2);ctx.fillStyle='#fff';ctx.fillRect(x,y,size,size);ctx.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect(Math.floor(x+(c+1)*m),Math.floor(y+(r+1)*m),Math.ceil(m),Math.ceil(m))}
function qrCanvas(text,px=360){const c=document.createElement('canvas');c.width=c.height=px;qrDraw(c.getContext('2d'),0,0,px,text);return c}

/* ---------- public passport ---------- */
const params=new URLSearchParams(location.search);
async function publicPage(t){
  app.innerHTML='<div class="pp"><div class="empty">جاري تحميل بيانات العامل… Loading…</div></div>';
  if(!sb){app.innerHTML='<div class="pp"><div class="msg">النظام غير مُعدّ بعد (config.js).</div></div>';return}
  const {data,error}=await sb.rpc('get_passport',{t});
  if(error||!data||!data.worker){app.innerHTML='<div class="pp"><div class="empty">لم يتم العثور على هذا العامل أو تم إيقاف الكارت. Worker not found or card deactivated.</div></div>';return}
  settings=data.settings||{};renderPassport(fromRow(data.worker),false);
}
function renderPassport(w,staff){
  const s=S(),ws=wst(w),v={ok:['s-ok','مصرّح بالعمل · All certificates valid','جميع الشهادات سارية'],warn:['s-warn','شهادات تقارب الانتهاء · Expiring soon','يرجى التجديد قريباً'],bad:['s-bad','يوجد شهادة منتهية · Expired certificate','غير مصرح حتى التجديد'],none:['','لا توجد شهادات مسجلة · No certificates','']}[ws];
  const tbl=(rows,cols)=>rows.length?`<div class="certs">${rows.map(r=>`<div class="cert"><div class="cert-h"><b>${esc(r[cols[0][1]]||'—')}${cols[0][1]==='title'&&BASIC_AR[r.title]?`<small style="display:block;font-weight:400;opacity:.75">${esc(BASIC_AR[r.title])}</small>`:''}</b>${chip(st(r.expiry))}</div><dl>${cols.slice(1).filter(c=>r[c[1]]).map(c=>`<div><dt>${c[0]}</dt><dd${c[2]?' class="ltr"':''}>${c[2]?fmt(r[c[1]]):esc(r[c[1]])}</dd></div>`).join('')}</dl>${r.file?`<a class="btn sm certlink" href="${esc(fileUrl(r.file))}" target="_blank" rel="noopener">عرض الشهادة · View certificate</a>`:''}</div>`).join('')}</div>`:'<div class="empty">لا يوجد · None</div>';
  document.title=(w.name||'')+' · Safety Passport';
  app.innerHTML=`<div class="pp">
  ${staff?`<div class="toolbar"><button class="btn sm" id="bk">→ لوحة التحكم</button><button class="btn sm pri" id="ed">${canEdit?'تعديل البيانات · Edit':'إضافة بيانات · Add'}</button><button class="btn sm" id="cd">كارت العامل</button><button class="btn sm" id="ct">شهادة التدريب PDF</button><button class="btn sm" id="cp">نسخ رابط الصفحة</button><a class="btn sm" href="${esc(link(w))}" target="_blank" rel="noopener">فتح كما يراها الاستشاري</a></div>`:''}
  <section class="pp-top"><div class="pp-head"><b>SAFETY PASSPORT · جواز السلامة</b><span>${esc(s.project)}</span></div><div class="pp-proj">${[['Owner · المالك',s.owner,s.ownerLogo],['PMC · إدارة المشروع',s.pmc,s.pmcLogo],['Consultant · الاستشاري',s.consultant,s.consultantLogo],['Contractor · المقاول',s.contractor,s.contractorLogo]].filter(x=>x[1]||x[2]).map(([l,v,g])=>`<div class="pc">${lgImg(g)}<div><span>${l}</span><b>${esc(v||'')}</b></div></div>`).join('')}</div>
  <div class="pp-body">${avatar(w,'pp-ph')}
   <div><h2 class="ltr" style="text-align:start">${esc(w.name)}</h2><p class="ar">${esc(w.nameAr||'')}</p>
   <dl class="facts">
    <div><dt>الوظيفة · Job title</dt><dd>${esc(w.job||'—')}</dd></div>
    <div><dt>رقم الإقامة · Iqama No.</dt><dd class="ltr">${esc(w.iqama||'—')}</dd></div>
    <div><dt>الكود · Passport ID</dt><dd class="ltr">${esc(w.code||'—')}</dd></div>
    ${w.employeeNo?`<div><dt>الرقم الوظيفي · Employee No.</dt><dd class="ltr">${esc(w.employeeNo)}</dd></div>`:''}
    ${w.supervisor?`<div><dt>المراقب · Supervisor</dt><dd>${esc(w.supervisor)}</dd></div>`:''}
    <div><dt>الجنسية · Nationality</dt><dd>${esc(w.nationality||'—')}</dd></div>
    <div><dt>الشركة · Company</dt><dd>${esc(w.company||s.contractor||'—')}</dd></div>
    <div><dt>التصنيف · Category</dt><dd>${esc([roleOf(w)[1],roleOf(w)[0].charAt(0)+roleOf(w)[0].slice(1).toLowerCase()].filter(Boolean).join(' · '))}</dd></div>
    ${w.blood?`<div><dt>فصيلة الدم · Blood group</dt><dd class="ltr">${esc(w.blood)}</dd></div>`:''}
    ${staff&&w.emergency?`<div><dt>للطوارئ · Emergency</dt><dd class="ltr">${esc(w.emergency)}</dd></div>`:''}
   </dl></div>
   <div class="qr" id="qr" aria-label="QR"></div>
  </div></section>
  <div class="verdict ${v[0]}" style="${v[0]?'':'background:var(--line)'}"><div>${v[1]}${v[2]?`<small>${v[2]}</small>`:''}</div></div>
  <section class="sec"><h3>دورات السلامة <span>Safety training · ${(w.courses||[]).length}</span></h3>${tbl(w.courses||[],[['الدورة · Course','title'],['الجهة · Provider','provider'],['رقم الشهادة · Cert No.','certNo'],['الإصدار · Issued','issue',1],['الانتهاء · Expiry','expiry',1]])}</section>
  ${w.type==='operator'||(w.tov||[]).length?`<section class="sec"><h3>شهادات TUV للمعدات <span>Operator certificates · ${(w.tov||[]).length}</span></h3>${tbl(w.tov||[],[['المعدة · Equipment','equipment'],['الجهة المانحة · Authority','authority'],['رقم الشهادة · Cert No.','certNo'],['الإصدار · Issued','issue',1],['الانتهاء · Expiry','expiry',1]])}</section>`:''}
  ${staff&&w.notes?`<section class="sec"><h3>ملاحظات <span>Notes (داخلي)</span></h3><p style="margin:0;white-space:pre-wrap">${esc(w.notes)}</p></section>`:''}
  <p class="note">آخر تحديث · Last updated: ${w.updatedAt?esc(new Date(w.updatedAt).toLocaleString('en-GB')):'—'} · البيانات تُعرض مباشرة من سجل المشروع · Live record.</p>
  </div>`;
  $('#qr').appendChild(qrCanvas(link(w)));
  if(staff){$('#bk').onclick=()=>go('');$('#ed').onclick=()=>openEditor(w);$('#cd').onclick=()=>openCard(w);$('#ct').onclick=()=>makeCert(w);$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(link(w));toast('تم نسخ الرابط')}catch{toast(link(w))}}}
}

/* ---------- staff: auth ---------- */
function loginPage(err=''){
  document.title='جواز السلامة · دخول';
  app.innerHTML=`<header><div class="wrap"><div class="brand">${SHIELD}<div><h1>جواز السلامة</h1><p>Safety Passport — دخول فريق إدارة المشروع</p></div></div></div></header>
  <main class="wrap"><form id="lf" class="login">${!sb?'<div class="msg">النظام غير مُعدّ بعد: ضع بيانات Supabase في config.js</div>':''}
  <label>البريد الإلكتروني<input type="email" name="e" required autocomplete="username" class="ltr"></label>
  <label>كلمة المرور<input type="password" name="p" required autocomplete="current-password" class="ltr"></label>
  ${err?`<div class="msg">${esc(err)}</div>`:''}
  <button class="btn pri" style="width:100%;justify-content:center">دخول</button>
  <p style="font-size:13px;color:var(--mut)">الاستشاري والمالك لا يحتاجون حساباً: امسح الـQR على كارت العامل لعرض بياناته.</p></form></main>`;
  $('#lf').onsubmit=async e=>{e.preventDefault();if(!sb)return;const f=e.target,b=f.querySelector('button');b.disabled=true;b.textContent='جاري الدخول…';
    const {error}=await sb.auth.signInWithPassword({email:f.e.value.trim(),password:f.p.value});if(error)loginPage('بيانات الدخول غير صحيحة');};
}
const SHIELD='<svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><path d="M26 3 46 10v14c0 13-8.5 21.5-20 25C14.5 45.5 6 37 6 24V10z" fill="#ffc400"/><path d="m17 26 6 6 12-13" stroke="#1d2125" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

async function loadAll(){
  const [w,s,a,e]=await Promise.all([sb.from('workers').select('*').order('code'),sb.from('settings').select('data').eq('id',1).maybeSingle(),sb.rpc('is_admin'),sb.rpc('is_editor')]);isAdmin=!a.error&&a.data===true;canEdit=isAdmin||(!e.error&&e.data===true);
  if(w.error){toast('تعذر تحميل البيانات: '+w.error.message);return}
  workers=(w.data||[]).map(fromRow);settings=(s.data&&s.data.data)||{};loaded=true;route();
}
/* staff routing via hash: #w-<id> */
function go(h){if(('#'+h)===location.hash||(!h&&!location.hash))route();else location.hash=h}
function route(){if(!session)return loginPage();const h=location.hash.slice(1);if(h.startsWith('w-')){const w=workers.find(x=>x.id===h.slice(2));if(w)return renderPassport(w,true)}renderDash()}
addEventListener('hashchange',()=>{if(params.get('p'))return;closeModal();route();scrollTo(0,0)});

/* ---------- dashboard ---------- */
function filtered(){const t=q.trim().toLowerCase();return workers.filter(w=>(!fType||catOf(w)===fType)&&(!fStat||wst(w)===fStat)&&(!fSup||w.supervisor===fSup)&&(!t||[w.name,w.nameAr,w.iqama,w.code,w.employeeNo,w.supervisor,w.job,w.company,w.nationality].join(' ').toLowerCase().includes(t))).sort((a,b)=>String(a.code||'').localeCompare(String(b.code||'')))}
function renderDash(){
  document.title='جواز السلامة · '+S().project;
  const s=S(),all=workers,ops=all.filter(w=>catOf(w)==='operator').length,wrk=all.filter(w=>catOf(w)==='worker').length,stc={ok:0,warn:0,bad:0,none:0};all.forEach(w=>stc[wst(w)]++);
  const certs=all.flatMap(items),exp=certs.filter(i=>st(i.expiry)==='bad').length,soon=certs.filter(i=>st(i.expiry)==='warn').length;const iqs=all.flatMap(iqItem),iqBad=iqs.filter(i=>st(i.expiry)==='bad').length,iqSoon=iqs.filter(i=>st(i.expiry)==='warn').length;
  const sub=[s.contractor&&('المقاول: '+s.contractor),s.consultant&&('الاستشاري: '+s.consultant),s.owner&&('المالك: '+s.owner)].filter(Boolean).join(' · ');
  app.innerHTML=`<header><div class="wrap"><div class="brand">${SHIELD}<div><h1>جواز السلامة · Safety Passport</h1><p>سجل دورات السلامة وشهادات TUV لكل عامل ومشغل · Safety training &amp; TUV certification register</p></div></div>
  <div class="acts"><button class="btn pri" id="add">+ إضافة عامل · Add worker</button><button class="btn" id="imp">استيراد Excel</button><button class="btn" id="cards">طباعة الكروت · Print cards</button><button class="btn" id="csv">تصدير Excel · Export</button>${isAdmin?'<button class="btn" id="set">الإعدادات · Settings</button>':''}<button class="btn" id="out">خروج</button></div></div></header>
  ${projStrip()}
  <main class="wrap">
  <div class="kpis">
   <div class="kpi"><b>${all.length}</b><span>إجمالي الأفراد · Total personnel</span></div>
   <div class="kpi"><b>${wrk}</b><span>عمال · Workers</span></div>
   <div class="kpi"><b>${ops}</b><span>مشغلو معدات · Operators (TUV)</span></div>
   <div class="kpi"><b>${all.length-ops-wrk}</b><span>مهندسون ووظائف أخرى · Engineers &amp; other roles</span></div>
   <div class="kpi ok"><b>${stc.ok}</b><span>كل شهاداتهم سارية · All certificates valid</span></div>
   <div class="kpi warn"><b>${soon}</b><span>شهادات تنتهي خلال ${esc(s.warnDays)} يوم · Expiring soon</span></div>
   <div class="kpi bad"><b>${exp}</b><span>شهادات منتهية · Expired certificates</span></div>
   <div class="kpi ${iqBad?'bad':iqSoon?'warn':''}"><b>${iqBad}</b><span>إقامات منتهية · Expired Iqamas${iqSoon?`<br>+${iqSoon} تقارب الانتهاء · expiring soon`:''}</span></div>
  </div>
  <div class="tabs" role="tablist"><button role="tab" data-tab="list" aria-selected="${tab==='list'}">كل الأفراد · All personnel</button><button role="tab" data-tab="alerts" aria-selected="${tab==='alerts'}">تنبيهات الشهادات والإقامات · Alerts (${exp+soon+iqBad+iqSoon})</button></div>
  <div id="tabc"></div></main>`;
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderDash()});
  $('#add').onclick=()=>openEditor(null);$('#cards').onclick=openCards;$('#csv').onclick=exportXlsx;if($('#set'))$('#set').onclick=openSettings;$('#imp').onclick=openImport;$('#out').onclick=()=>sb.auth.signOut();
  tab==='list'?renderList():renderAlerts();
}
function renderList(){
  $('#tabc').innerHTML=`<div class="bar"><input id="q" type="search" placeholder="بحث بالاسم، رقم الإقامة، الوظيفة، الكود…" value="${esc(q)}" aria-label="بحث">
  <select id="ft" aria-label="النوع"><option value="">كل التصنيفات · All categories</option>${catOptions()}</select>
  <select id="fs" aria-label="الحالة"><option value="">كل الحالات · All statuses</option><option value="ok">ساري</option><option value="warn">ينتهي قريباً</option><option value="bad">منتهي</option><option value="none">بدون شهادات</option></select><select id="fsu" aria-label="المراقب"><option value="">كل المراقبين · All supervisors</option>${[...new Set(workers.map(w=>w.supervisor).filter(Boolean))].sort().map(x=>`<option>${esc(x)}</option>`).join('')}</select><div class="seg" role="group" aria-label="طريقة العرض"><button data-v="table" aria-pressed="${view==='table'}">جدول</button><button data-v="cards" aria-pressed="${view==='cards'}">بطاقات</button></div></div><div id="gl"></div>`;
  document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{view=b.dataset.v;renderList()});
  if(fType&&!catList().includes(fType))fType='';$('#ft').value=fType;$('#fs').value=fStat;
  $('#q').oninput=e=>{q=e.target.value;drawGrid()};$('#ft').onchange=e=>{fType=e.target.value;drawGrid()};$('#fs').onchange=e=>{fStat=e.target.value;drawGrid()};$('#fsu').value=fSup;$('#fsu').onchange=e=>{fSup=e.target.value;drawGrid()};
  drawGrid();
}
function drawGrid(){
  const g=$('#gl');if(!g)return;const list=filtered();
  if(!loaded){g.innerHTML='<div class="empty">جاري تحميل العمال…</div>';return}
  if(!workers.length){g.innerHTML='<div class="empty">لا يوجد عمال بعد. اضغط «إضافة عامل» أو «استيراد Excel» لتبدأ.</div>';return}
  if(!list.length){g.innerHTML='<div class="empty">لا نتائج مطابقة للبحث.</div>';return}
  if(view==='table'){g.innerHTML=`<div class="scroll" style="margin-bottom:40px"><table class="stack wt"><thead><tr><th>الصورة · Photo</th><th>الكود · Code</th><th>الرقم الوظيفي · Emp. No</th><th>الاسم · Name</th><th>الوظيفة · Job</th><th>رقم الإقامة · Iqama No</th><th>انتهاء الإقامة · Iqama expiry</th><th>الجنسية · Nationality</th><th>المراقب · Supervisor</th><th>التصنيف · Category</th><th>الدورات / TUV · Courses</th><th>الحالة · Status</th></tr></thead><tbody>${list.map(w=>{const s=wst(w);return `<tr data-id="${esc(w.id)}" tabindex="0"><td>${avatar(w,'av sm')}</td><td class="ltr">${esc(w.code||'')}</td><td class="ltr">${esc(w.employeeNo||'—')}</td><td><b>${esc(w.name)}</b>${w.nameAr?`<div style="color:var(--mut);font-size:13px">${esc(w.nameAr)}</div>`:''}</td><td>${esc(w.job||'—')}</td><td class="ltr">${esc(w.iqama||'—')}</td><td class="ltr">${fmt(w.iqamaExpiry)}</td><td>${esc(w.nationality||'—')}</td><td>${esc(w.supervisor||'—')}</td><td>${esc(roleShort(catOf(w)))}</td><td>${(w.courses||[]).length} / ${(w.tov||[]).length}</td><td>${chip(s,s==='none'?'لا شهادات':null)}</td></tr>`}).join('')}</tbody></table></div>`;
    g.querySelectorAll('tr[data-id]').forEach(r=>{const o=()=>go('w-'+r.dataset.id);r.onclick=o;r.onkeydown=e=>{if(e.key==='Enter')o()}});return}
  g.innerHTML=`<div class="grid">${list.map(w=>{const s=wst(w);return `<button class="w" data-id="${esc(w.id)}">${avatar(w)}<h3>${esc(w.name)}</h3><div class="m">${esc(w.job||'—')} · <span class="ltr">${esc(w.code||'')}</span></div><div class="chips">${w.type==='operator'?'<span class="chip op">مشغل · TUV '+(w.tov||[]).length+'</span>':`<span class="chip">${esc(roleShort(catOf(w)))}</span>`}<span class="chip">${(w.courses||[]).length} دورة</span>${chip(s,s==='none'?'لا شهادات':null)}</div></button>`}).join('')}</div>`;
  g.querySelectorAll('.w').forEach(b=>b.onclick=()=>go('w-'+b.dataset.id));
}
function renderAlerts(){
  const list=workers.flatMap(w=>[...items(w),...iqItem(w)]).filter(i=>['bad','warn'].includes(st(i.expiry))).sort((a,b)=>days(a.expiry)-days(b.expiry));
  $('#tabc').innerHTML=list.length?`<div class="scroll" style="margin-bottom:40px"><table class="stack"><thead><tr><th>العامل · Worker</th><th>الشهادة / الإقامة · Certificate / Iqama</th><th>تاريخ الانتهاء · Expiry</th><th>الحالة · Status</th></tr></thead><tbody>${list.map(i=>{const n=days(i.expiry);return `<tr><td><a href="#w-${esc(i.w.id)}">${esc(i.w.name)}</a><div style="color:var(--mut);font-size:13px">${esc(i.w.job||'')}</div></td><td>${esc(i.title)}</td><td class="ltr">${fmt(i.expiry)}</td><td>${chip(st(i.expiry),n<0?`منتهي منذ ${-n} يوم`:`باقي ${n} يوم`)}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">لا توجد شهادات منتهية أو قاربت على الانتهاء.</div>';
}

/* ---------- modal ---------- */
function openModal(title,body,foot){md.innerHTML=`<div class="md-h"><h2>${title}</h2><button class="btn sm" id="mx" aria-label="إغلاق">✕</button></div><div class="md-b">${body}</div>${foot?`<div class="ft">${foot}</div>`:''}`;ov.classList.add('on');$('#mx').onclick=closeModal}
function closeModal(){ov.classList.remove('on');md.innerHTML=''}
ov.addEventListener('click',e=>{if(e.target===ov)closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on'))closeModal()});

/* ---------- editor ---------- */
let draft=null;
const rowC=(c={})=>`<div class="row" data-k="c"><label>الدورة<input list="dlc" data-f="title" value="${esc(c.title)}"></label><label>التصنيف<select data-f="cat">${CATS.map(x=>`<option${(c.cat||CATS[0])===x?' selected':''}>${x}</option>`).join('')}</select></label><label>الجهة المانحة<input data-f="provider" value="${esc(c.provider)}"></label><label>رقم الشهادة<input data-f="certNo" value="${esc(c.certNo)}"></label><label>تاريخ الإصدار<input type="date" data-f="issue" value="${esc(c.issue)}"></label><label>تاريخ الانتهاء<input type="date" data-f="expiry" value="${esc(c.expiry)}"></label><input type="hidden" data-f="file" value="${esc(c.file)}"><label class="btn sm att" title="إرفاق صورة أو PDF للشهادة">${c.file?'✓ مرفق':'📎 إرفاق'}<input type="file" class="cf" accept="image/*,application/pdf" hidden></label><button type="button" class="x" aria-label="حذف">×</button></div>`;
const rowT=(c={})=>`<div class="row" data-k="t"><label>المعدة<input list="dle" data-f="equipment" value="${esc(c.equipment)}"></label><label>الجهة (TÜV…)<input data-f="authority" value="${esc(c.authority)}"></label><label>رقم الشهادة<input data-f="certNo" value="${esc(c.certNo)}"></label><label>تاريخ الإصدار<input type="date" data-f="issue" value="${esc(c.issue)}"></label><label>تاريخ الانتهاء<input type="date" data-f="expiry" value="${esc(c.expiry)}"></label><input type="hidden" data-f="file" value="${esc(c.file)}"><label class="btn sm att" title="إرفاق صورة أو PDF للشهادة">${c.file?'✓ مرفق':'📎 إرفاق'}<input type="file" class="cf" accept="image/*,application/pdf" hidden></label><button type="button" class="x" aria-label="حذف">×</button></div>`;
function nextCode(extra=0){const n=workers.map(w=>parseInt(String(w.code||'').replace(/\D/g,''))||0);return 'SP-'+String(Math.max(0,...n)+1+extra).padStart(4,'0')}
function openEditor(w){
  draft=w?JSON.parse(JSON.stringify(w)):{type:'worker',code:nextCode(),courses:[],tov:[]};
  const fld=(k,l,t='text',x='')=>`<label${x}>${l}<input type="${t}" name="${k}" value="${esc(draft[k])}"></label>`;
  openModal(w?'تعديل بيانات العامل':'إضافة عامل جديد',`<form id="ef" class="f" autocomplete="off">
   <div class="ph-up"><div id="phv">${avatar(draft)}</div><div><label class="btn sm" style="cursor:pointer">رفع صورة العامل<input type="file" id="phf" accept="image/*" hidden></label><p style="margin:6px 0 0;font-size:13px;color:var(--mut)">صورة شخصية بخلفية واضحة. سيتم ضغطها تلقائياً.</p></div></div>
   <label>التصنيف<select name="type">${catOptions()}<option value="+">+ إضافة وظيفة أخرى…</option></select></label>
   <label id="tnl" hidden>اسم الوظيفة الجديدة *<input name="typeNew" maxlength="60" placeholder="مثال: فني لحام / Welder"></label>
   ${fld('code','كود الجواز')}${fld('employeeNo','الرقم الوظيفي')}${fld('name','الاسم *')}${fld('nameAr','الاسم بلغة أخرى')}${fld('job','الوظيفة *')}${fld('iqama','رقم الإقامة / الهوية *')}${fld('iqamaExpiry','انتهاء الإقامة','date')}${fld('nationality','الجنسية')}${fld('company','الشركة / مقاول الباطن')}${fld('supervisor','المراقب المسؤول')}${fld('sponsorship','الكفالة')}${fld('blood','فصيلة الدم')}${fld('emergency','رقم الطوارئ (داخلي)','tel')}
   <label class="full">ملاحظات داخلية (لا تظهر للاستشاري)<textarea name="notes" rows="2">${esc(draft.notes)}</textarea></label>
   <div style="grid-column:1/-1"><h3 style="margin:10px 0 8px;color:var(--ink)">دورات السلامة</h3><div class="rows" id="rc">${draft.courses.map(rowC).join('')}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn sm" id="ac">+ إضافة دورة</button><button type="button" class="btn sm" id="ab">+ محاضرات السلامة TBT (${BASIC.length})</button></div></div>
   <div style="grid-column:1/-1"><h3 style="margin:10px 0 8px;color:var(--ink)">شهادات TUV (للمشغلين)</h3><div class="rows" id="rt">${draft.tov.map(rowT).join('')}</div><button type="button" class="btn sm" id="at" style="margin-top:8px">+ إضافة شهادة TUV</button></div>
   <datalist id="dlc">${COURSES.map(c=>`<option value="${esc(c)}" label="${esc(BASIC_AR[c]||'')}">`).join('')}</datalist><datalist id="dle">${EQUIP.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
  </form>`,`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" id="sv">حفظ</button><button class="btn" id="cn">إلغاء</button></div>${w&&isAdmin?'<button class="btn del" id="dw">حذف العامل</button>':''}`);
  const f=$('#ef');f.type.value=catOf(draft);f.type.onchange=()=>{const n=f.type.value==='+';$('#tnl').hidden=!n;if(n)f.typeNew.focus()};
  $('#ac').onclick=()=>$('#rc').insertAdjacentHTML('beforeend',rowC());
  $('#ab').onclick=()=>{const have=new Set([...$('#rc').querySelectorAll('[data-f=title]')].map(i=>i.value.trim().toLowerCase()));const t=new Date(),iso=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;BASIC.filter(c=>!have.has(c.toLowerCase())).forEach(c=>$('#rc').insertAdjacentHTML('beforeend',rowC({title:c,cat:'Toolbox Talk (TBT)',provider:'HSE Dept.',issue:iso})));toast('تمت إضافة محاضرات السلامة TBT. عدّل التواريخ إذا لزم.')};
  $('#at').onclick=()=>$('#rt').insertAdjacentHTML('beforeend',rowT());
  f.addEventListener('click',e=>{if(e.target.classList.contains('x'))e.target.closest('.row').remove()});
  f.addEventListener('change',async e=>{if(!e.target.classList.contains('cf'))return;const file=e.target.files[0];if(!file)return;const row=e.target.closest('.row'),lab=e.target.closest('label');const id=await uploadCert(file);if(id){row.querySelector('[data-f=file]').value=id;lab.firstChild.textContent='✓ مرفق'}});
  $('#phf').onchange=e=>uploadPhoto(e.target.files[0]).then(p=>{if(p){draft.photo=p;$('#phv').innerHTML=avatar(draft)}});
  $('#cn').onclick=closeModal;$('#sv').onclick=saveWorker;
  if(w&&$('#dw'))$('#dw').onclick=()=>confirmDel(w);
  if(w&&!canEdit){// add-only: what is already filled cannot be changed or removed
    $('#md-t')&&($('#md-t').textContent='إضافة بيانات · Add only');
    f.querySelectorAll('input[name],select[name],textarea[name]').forEach(i=>{if(String(i.value||'').trim()){i.readOnly=true;if(i.tagName==='SELECT')i.disabled=true;i.title='مقفول · Locked'}});
    f.querySelectorAll('#rc .row,#rt .row').forEach(r=>{r.dataset.locked='1';r.querySelector('.x')?.remove();r.querySelectorAll('[data-f]').forEach(i=>{if(String(i.value||'').trim()){i.readOnly=true;if(i.tagName==='SELECT')i.disabled=true}});if(r.querySelector('[data-f=file]')?.value)r.querySelector('.att')?.remove()});
    if(draft.photo)$('#phf').closest('label').remove();
    $('#ab').remove();
  }
}
async function shrink(file){const bmp=await createImageBitmap(file);const k=Math.min(1,640/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.85))}
/* ---------- ID-style photo crop: face + upper chest (4:5) ---------- */
let _fd=null;
async function faceDetector(){if(_fd)return _fd;_fd=(async()=>{const base=new URL('lib/mediapipe/',location.href).href;const m=await import(base+'vision_bundle.mjs');const fs=await m.FilesetResolver.forVisionTasks(base+'wasm');return m.FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:base+'blaze_face_short_range.tflite'},runningMode:'IMAGE',minDetectionConfidence:.5})})();_fd.catch(()=>{_fd=null});return _fd}
// Finds the main face. Full-body photos have a small face, so the upper part of the image is also searched in zoomed squares.
async function findFace(bmp){const det=await faceDetector(),W=bmp.width,H=bmp.height,S=Math.min(W,H),regs=[[0,0,W,H]];
  for(const f of [1,.6,.4]){const s=S*f;for(let y=0;y<=Math.min(H*.55,H-s);y+=s/2)for(const x of f===1?[(W-s)/2]:[0,(W-s)/2,W-s])regs.push([x,y,s,s])}
  let best=null;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(const [rx,ry,rw,rh] of regs){const k=Math.min(256/rw,256/rh);c.width=Math.round(rw*k);c.height=Math.round(rh*k);g.drawImage(bmp,rx,ry,rw,rh,0,0,c.width,c.height);
    for(const d of det.detect(c).detections){const b=d.boundingBox,sc=d.categories[0].score,f={x:rx+b.originX/k,y:ry+b.originY/k,w:b.width/k,h:b.height/k,sc};
      if(f.w<S*.04)continue;if(!best||sc*Math.sqrt(f.w)>best.sc*Math.sqrt(best.w))best=f}}
  return best}
// Returns a 400x500 JPEG blob framed on the face, or null when no face is found.
async function portraitCrop(src){const bmp=await createImageBitmap(src);let f=null;try{f=await findFace(bmp)}catch(e){console.warn('face detection',e)}if(!f)return null;
  const W=bmp.width,H=bmp.height;let cw=f.w*2.8,ch=cw*1.25;const k=Math.min(1,W/cw,H/ch);cw*=k;ch*=k;
  let x0=f.x+f.w/2-cw/2,y0=f.y-f.h*1.15*k;x0=Math.max(0,Math.min(W-cw,x0));y0=Math.max(0,Math.min(H-ch,y0));
  const c=document.createElement('canvas');c.width=400;c.height=500;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,400,500);g.imageSmoothingQuality='high';g.drawImage(bmp,x0,y0,cw,ch,0,0,400,500);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.9))}
async function uploadPhoto(file,quiet){
  if(!file)return null;
  try{quiet||toast('جاري رفع الصورة…');let blob=null;try{blob=await portraitCrop(file)}catch(e){}const path=(blob?'c-':'')+crypto.randomUUID()+'.jpg';if(!blob)blob=await shrink(file);const {error}=await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;quiet||toast('تم رفع الصورة');return path}catch(e){toast('تعذر رفع الصورة: '+(e&&e.message||''));return null}
}
async function shrinkTo(file,max){const bmp=await createImageBitmap(file);const k=Math.min(1,max/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.85))}
async function uploadCert(file){try{toast('جاري رفع الشهادة…');let blob=file,ext=(file.name.split('.').pop()||'').toLowerCase();if(file.type.startsWith('image/')){blob=await shrinkTo(file,1600);ext='jpg'}const path='certs/'+crypto.randomUUID()+'.'+(ext==='pdf'?'pdf':ext||'jpg');const {error}=await sb.storage.from('photos').upload(path,blob,{contentType:ext==='pdf'?'application/pdf':'image/jpeg'});if(error)throw error;toast('تم رفع الشهادة');return path}catch(e){toast('تعذر رفع الشهادة: '+(e&&e.message||''));return null}}
const fileUrl=f=>!f?'':/^(https?:|site-logos\/)/.test(f)?f:sb.storage.from('photos').getPublicUrl(f).data.publicUrl;
async function uploadLogo(file){try{const blob=file;const path='logos/'+crypto.randomUUID()+'.png';const c=await createImageBitmap(blob);const cv=document.createElement('canvas');cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);const png=await new Promise(r=>cv.toBlob(r,'image/png'));const {error}=await sb.storage.from('photos').upload(path,png,{contentType:'image/png'});if(error)throw error;return path}catch(e){toast('تعذر رفع اللوجو: '+(e&&e.message||''));return null}}
async function saveWorker(){
  const f=$('#ef');f.querySelectorAll('select:disabled').forEach(x=>x.disabled=false);const d={...draft};['type','code','employeeNo','name','nameAr','job','iqama','iqamaExpiry','nationality','company','supervisor','sponsorship','blood','emergency','notes'].forEach(k=>d[k]=f[k].value.trim());
  const rows=k=>[...f.querySelectorAll(`.row[data-k="${k}"]`)].map(r=>{const o={};r.querySelectorAll('[data-f]').forEach(i=>o[i.dataset.f]=i.value.trim());return o}).filter(o=>Object.values(o).some(Boolean));
  d.courses=rows('c');d.tov=rows('t');
  if(d.type==='+'){d.type=parseCat(f.typeNew.value);if(!d.type){toast('اكتب اسم الوظيفة الجديدة');f.typeNew.focus();return}}
  // keep the stored value when the category was not changed, so add-only users can still save
  if(d.type===catOf(draft))d.type=draft.type||'worker';else if(d.type==='worker'&&catOf(d)!=='worker')d.type='labourer';
  if(!d.name||!d.job||!d.iqama){toast('الاسم والوظيفة ورقم الإقامة مطلوبة');return}
  if(workers.some(w=>w.iqama===d.iqama&&w.id!==d.id)){toast('رقم الإقامة مسجل لعامل آخر');return}
  const b=$('#sv');b.disabled=true;b.textContent='جاري الحفظ…';
  const row=toRow(d);
  const res=d.id?await sb.from('workers').update(row).eq('id',d.id).select().single():await sb.from('workers').insert(row).select().single();
  if(res.error){b.disabled=false;b.textContent='حفظ';toast(/add-only|مقفول/i.test(res.error.message)?'غير مسموح بتعديل أو حذف بيانات موجودة، الإضافة فقط · Add only':/workers_type_check/.test(res.error.message)?'قاعدة البيانات لا تقبل التصنيف الجديد بعد: شغّل ملف categories.sql':'تعذر الحفظ: '+res.error.message);return}
  const nw=fromRow(res.data),i=workers.findIndex(x=>x.id===nw.id);i>=0?workers[i]=nw:workers.push(nw);
  closeModal();toast('تم الحفظ');go('w-'+nw.id);
}
function confirmDel(w){openModal('حذف العامل',`<p>سيتم حذف <b>${esc(w.name)}</b> وكل شهاداته نهائياً، وسيتوقف الـQR المطبوع على كارته عن العمل.</p>`,`<button class="btn del" id="yd">نعم، احذف</button><button class="btn" id="nd">إلغاء</button>`);
  $('#nd').onclick=()=>openEditor(w);$('#yd').onclick=async()=>{const {error}=await sb.from('workers').delete().eq('id',w.id);if(error){toast('تعذر الحذف');return}workers=workers.filter(x=>x.id!==w.id);closeModal();go('');toast('تم الحذف')}}

/* ---------- settings ---------- */
// Admin: re-frame every stored photo that was not cropped yet (file names starting with c- are already cropped).
async function cropAllPhotos(){const list=workers.filter(w=>w.photo&&!/^c-/.test(w.photo));if(!list.length){toast('كل الصور مقصوصة بالفعل · All photos already cropped');return}
  const log=$('#cplog');let ok=0,skip=0,fail=0;$('#cpa').disabled=true;
  for(const w of list){log.textContent=`جاري قص الصور… ${ok+skip+fail+1} / ${list.length}`;
    try{const r=await fetch(photoUrl(w));if(!r.ok)throw 0;const blob=await portraitCrop(await r.blob());if(!blob){skip++;continue}
      const path='c-'+crypto.randomUUID()+'.jpg';const up=await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'});if(up.error)throw up.error;
      const {error}=await sb.from('workers').update({photo:path,updated_at:new Date().toISOString()}).eq('id',w.id);if(error)throw error;w.photo=path;ok++}catch(e){console.warn(w.code,e);fail++}}
  log.textContent=`تم قص ${ok} صورة${skip?` · ${skip} بدون وجه واضح (لم تتغير)`:''}${fail?` · فشل ${fail}`:''}`;$('#cpa').disabled=false;await loadAll()}
function openSettings(){if(!isAdmin){toast('الإعدادات مقفولة · Settings are locked');return}const s=S(),lg={pmcLogo:s.pmcLogo||'',ownerLogo:s.ownerLogo||'',consultantLogo:s.consultantLogo||'',contractorLogo:s.contractorLogo||''};const fld=(k,l,t='text')=>`<label>${l}<input type="${t}" name="${k}" value="${esc(s[k])}"></label>`;
  const logo=(k,l)=>`<div class="lgup"><div class="lgbox" id="pv-${k}">${lg[k]?`<img src="${esc(fileUrl(lg[k]))}" alt="">`:'لا يوجد'}</div><div><b style="font-size:14px">${l}</b><div style="display:flex;gap:6px;margin-top:4px"><label class="btn sm">رفع اللوجو<input type="file" accept="image/png,image/jpeg,image/webp" data-lg="${k}" hidden></label><button type="button" class="btn sm" data-rm="${k}">إزالة</button></div></div></div>`;
  openModal('إعدادات المشروع',`<form id="sf" class="f">${fld('project','اسم المشروع')}${fld('projectFull','الاسم الكامل للمشروع / العقد')}${fld('projectId','رقم / كود المشروع (Project ID)')}${fld('contractNo','رقم العقد')}${fld('owner','المالك / العميل')}${fld('pmc','إدارة المشروع (PMC)')}${fld('consultant','الاستشاري')}${fld('contractor','الشركة / المقاول الرئيسي')}${fld('warnDays','التنبيه قبل الانتهاء (أيام)','number')}
  <div class="full" style="grid-column:1/-1"><h3 style="margin:8px 0;color:var(--ink)">الشعارات (تظهر في الداشبورد وصفحة العامل والكارت)</h3><div class="lggrid">${logo('ownerLogo','لوجو المالك')}${logo('pmcLogo','لوجو إدارة المشروع')}${logo('consultantLogo','لوجو الاستشاري')}${logo('contractorLogo','لوجو المقاول')}</div><p style="font-size:13px;color:var(--mut);margin:6px 0 0">يفضّل PNG بخلفية شفافة أو بيضاء.</p></div><div class="full" style="grid-column:1/-1"><h3 style="margin:8px 0;color:var(--ink)">صور العمال · Worker photos</h3><p style="font-size:13px;color:var(--mut);margin:0 0 8px">كل صورة جديدة تتقص تلقائياً على الوجه وأعلى الصدر. الزر ده يقص الصور القديمة مرة واحدة.</p><button type="button" class="btn" id="cpa">قص كل الصور على الوجه · Crop all photos</button> <span id="cplog" style="font-size:14px"></span></div></form>`,`<button class="btn pri" id="ss">حفظ</button>`);
  md.querySelectorAll('[data-lg]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(!f)return;const id=await uploadLogo(f);if(id){lg[i.dataset.lg]=id;$('#pv-'+i.dataset.lg).innerHTML=`<img src="${esc(fileUrl(id))}" alt="">`}});
  $('#cpa').onclick=cropAllPhotos;
  md.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{lg[b.dataset.rm]='';$('#pv-'+b.dataset.rm).textContent='لا يوجد'});
  $('#ss').onclick=async()=>{const f=$('#sf'),d={...lg};['project','projectFull','projectId','contractNo','pmc','contractor','consultant','owner'].forEach(k=>d[k]=f[k].value.trim());d.warnDays=Math.max(1,parseInt(f.warnDays.value)||30);
  const {error}=await sb.from('settings').upsert({id:1,data:d});if(error){toast('تعذر الحفظ');return}settings=d;closeModal();route();toast('تم حفظ الإعدادات')}}

/* ---------- ID card ---------- */
const CW=591,CH=1063;
async function loadUrl(u){if(!u)return null;try{const r=await fetch(u);if(!r.ok)return null;return await createImageBitmap(await r.blob())}catch{return null}}
async function loadImg(w){const u=photoUrl(w);if(!u)return null;try{const r=await fetch(u);if(!r.ok)return null;return await createImageBitmap(await r.blob())}catch{return null}}
function fit(ctx,t,max,size,weight){let s=size;do{ctx.font=`${weight} ${s}px "IBM Plex Sans Arabic",sans-serif`;s-=2}while(ctx.measureText(t).width>max&&s>14);return t}
async function drawCard(w){
  await document.fonts.load('700 40px "IBM Plex Sans Arabic"').catch(()=>{});await document.fonts.load('400 24px "IBM Plex Sans Arabic"').catch(()=>{});
  // Vertical card: 591x1063 px = 5x9 cm at 300 dpi, so 1 pt = 4.17 px. Smallest text is 21 px (5 pt), data text is 8 pt or more.
  const s=S(),c=document.createElement('canvas');c.width=CW;c.height=CH;const x=c.getContext('2d'),F='"IBM Plex Sans Arabic",sans-serif',AR=/[؀-ۿ]/;
  const T=(t,X,Y,sz,wt,col,al='left',dir,max=0,ls=0)=>{t=String(t??'');x.direction=dir||(AR.test(t)?'rtl':'ltr');x.textAlign=al;x.fillStyle=col;if(max)fit(x,t,max,sz,wt);else x.font=`${wt} ${sz}px ${F}`;x.letterSpacing=ls+'px';x.fillText(t,X,Y);x.letterSpacing='0px'};
  const rr=(X,Y,W,H,R)=>{x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()};
  const INK='#14181c',MUT='#5b636b',LAB='#2f363d',YEL='#ffc400',DARK='#1b2026',LINE='#e3e5e2',SOFT='#eef0ee',EDGE='#b9bec3',M=28,FH=48;
  const r=roleOf(w),op=r[0]==='OPERATOR';
  x.fillStyle='#fff';x.fillRect(0,0,CW,CH);
  // 1) logos, one row
  const P=[[s.ownerLogo,s.owner],[s.pmcLogo,s.pmc],[s.consultantLogo,s.consultant],[s.contractorLogo,s.contractor]].filter(p=>p[0]||p[1]);
  // blank top margin for the lanyard hole / clip, with a light punch guide
  const TOP=74;x.setLineDash([6,5]);x.strokeStyle='#c4c8cc';x.lineWidth=2;rr(CW/2-64,26,128,26,13);x.stroke();x.setLineDash([]);
  const LH=108,sw=(CW-24)/Math.max(1,P.length);
  for(let i=0;i<P.length;i++){const [lg,name]=P[i],cx=CW-12-sw*i-sw/2,cy=TOP+LH/2,im=lg?await loadUrl(fileUrl(lg)):null;
    if(im){let lh=84,lw=im.width*lh/im.height;if(lw>sw-10){lw=sw-10;lh=lw*im.height/im.width}x.drawImage(im,cx-lw/2,cy-lh/2,lw,lh)}else T(name,cx,cy+8,21,'700',INK,'center','rtl',sw-12);
    if(i){x.strokeStyle=LINE;x.lineWidth=2;x.beginPath();x.moveTo(cx+sw/2,cy-32);x.lineTo(cx+sw/2,cy+32);x.stroke()}}
  // 2) yellow title band + dark project band
  let y=TOP+LH;x.fillStyle=YEL;x.fillRect(0,y,CW,64);T('SAFETY PASSPORT',M,y+43,29,'700',INK,'left','ltr',0,2);T('جواز السلامة',CW-M,y+44,29,'700',INK,'right','rtl');
  y+=64;const pn=s.projectFull||s.project||'',pid=[s.contractNo&&('Contract '+s.contractNo),s.projectId&&('ID: '+s.projectId)].filter(Boolean).join('  ·  ');
  x.fillStyle=DARK;x.fillRect(0,y,CW,6);y+=6;
  if(pn||pid){const PH=(pn?34:0)+(pid?28:0)+18;x.fillStyle='#eef0f2';x.fillRect(0,y,CW,PH);let yy=y+9;if(pn){T(pn,CW/2,yy+26,22,'700',INK,'center',null,CW-2*M);yy+=34}if(pid)T(pid,CW/2,yy+22,21,'400',MUT,'center','ltr',CW-2*M);y+=PH;x.fillStyle=LINE;x.fillRect(0,y-2,CW,2)}
  // 3) photo + identity
  const pw=206,ph=248,px=M,py=y+24,img=await loadImg(w);
  x.save();x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=14;x.shadowOffsetY=4;rr(px,py,pw,ph,14);x.fillStyle='#fff';x.fill();x.restore();
  x.save();rr(px,py,pw,ph,14);x.clip();x.fillStyle='#e9ecef';x.fillRect(px,py,pw,ph);
  if(img){const k=Math.max(pw/img.width,ph/img.height),iw=img.width*k,ih=img.height*k;x.drawImage(img,px+(pw-iw)/2,py+(ph-ih)/2,iw,ih)}else T(ini(w.name),px+pw/2,py+ph/2+28,80,'700','#9aa2aa','center');
  x.restore();rr(px,py,pw,ph,14);x.strokeStyle=DARK;x.lineWidth=3;x.stroke();
  const ix=px+pw+24,iw=CW-M-ix,words=String(w.name||'').split(/\s+/).filter(Boolean);
  x.font=`700 32px ${F}`;let l1='',l2='';for(const wd of words){const t=(l1?l1+' ':'')+wd;if(!l2&&x.measureText(t).width<=iw)l1=t;else l2=(l2?l2+' ':'')+wd}
  const sub=w.nameAr&&w.nameAr!==w.name?w.nameAr:'',bh=30+(l2?80:42)+(sub?32:0)+22+42+26+30+40,iy=py+Math.max(0,(ph-bh)/2);let yy=iy;
  T('NAME · الاسم',ix,yy+22,22,'700',LAB,'left','ltr');yy+=30;
  T(l1,ix,yy+34,32,'700',INK,'left',null,iw);if(l2){T(l2,ix,yy+72,32,'700',INK,'left',null,iw);yy+=80}else yy+=42;
  if(sub){T(sub,ix,yy+24,22,'400',MUT,'left',null,iw);yy+=32}
  yy+=14;x.font=`700 22px ${F}`;const rt=r.filter(Boolean).join('  ·  '),rw=Math.min(iw,x.measureText(rt).width+36);rr(ix,yy,rw,42,21);x.fillStyle=op?YEL:DARK;x.fill();T(rt,ix+rw/2,yy+29,22,'700',op?INK:'#fff','center','ltr',rw-20);yy+=42+26;
  T('PASSPORT ID · الكود',ix,yy+22,22,'700',LAB,'left','ltr');T(w.code,ix,yy+60,34,'700',INK,'left','ltr',iw);
  // 4) details: job · employee no · iqama
  y=py+ph+24;const f=[['Job','الوظيفة',w.job],['Employee No.','الرقم الوظيفي',w.employeeNo],['Iqama No.','رقم الإقامة',w.iqama]].filter(f=>f[2]);
  if(f.length){const dh=118,cw=(CW-2*M)/f.length;rr(M,y,CW-2*M,dh,14);x.fillStyle=SOFT;x.fill();x.strokeStyle=EDGE;x.lineWidth=2;x.stroke();
    f.forEach(([en,ar,v],i)=>{const cx=M+cw*i+cw/2;T(en,cx,y+36,22,'700',LAB,'center','ltr',cw-14);T(ar,cx,y+63,22,'700',LAB,'center','rtl',cw-14);T(v,cx,y+104,27,'700',INK,'center',null,cw-16);if(i){x.fillStyle='#dcdfdb';x.fillRect(M+cw*i,y+20,2,dh-40)}});y+=dh}
  // 5) certificates count + QR
  const qs=168,by=y+Math.max(22,(CH-FH-y-qs-16-36)/2),tw=236,GX=(CW-(tw+40+qs+16))/2,qx=GX+tw+40+8,qy=by+8;
  rr(qx-8,qy-8,qs+16,qs+16,14);x.fillStyle='#fff';x.fill();x.strokeStyle=DARK;x.lineWidth=3;x.stroke();qrDraw(x,qx,qy,qs,link(w));
  T('SCAN TO VERIFY',qx+qs/2,qy+qs+38,21,'700',INK,'center','ltr',qs+16,1);
  const nc=(w.courses||[]).length,nt=(w.tov||[]).length,tH=qs+16,tY=qy-8;
  const stat=(n,en,ar,Y,H)=>{rr(GX,Y,tw,H,14);x.fillStyle=SOFT;x.fill();x.strokeStyle=EDGE;x.lineWidth=2;x.stroke();x.fillStyle=DARK;x.fillRect(GX,Y+16,6,H-32);
    if(H>150){T(String(n),GX+tw/2+3,Y+H/2+4,64,'700',INK,'center','ltr');T(en,GX+tw/2+3,Y+H-48,22,'700',LAB,'center','ltr',tw-24);T(ar,GX+tw/2+3,Y+H-20,22,'700',LAB,'center','rtl',tw-24)}
    else{T(String(n),GX+22,Y+H/2+16,44,'700',INK,'left','ltr');x.font=`700 44px ${F}`;const lx=GX+22+Math.max(x.measureText('00').width,x.measureText(String(n)).width)+16;T(en,lx,Y+H/2-4,21,'700',LAB,'left','ltr',GX+tw-lx-10);T(ar,lx,Y+H/2+26,21,'700',LAB,'left','rtl',GX+tw-lx-10)}};
  if(nt||op){const hh=(tH-12)/2;stat(nc,'COURSES','شهادات ودورات',tY,hh);stat(nt,'TUV CERTS','شهادات TUV',tY+hh+12,hh)}else{const hh=(tH-12)/2;stat(nc,'COURSES','شهادات ودورات',tY+(tH-hh)/2,hh)}
  // 6) footer
  x.fillStyle=DARK;x.fillRect(0,CH-FH,CW,FH);
  T('Non-transferable · Report loss to HSE',M,CH-15,21,'400','#cfd3d7','left','ltr',CW-2*M-150);T(w.code||'',CW-M,CH-14,24,'700',YEL,'right','ltr');
  return c;
}
async function makeCert(w){
  if(!window.jspdf){toast('مكتبة PDF لم تُحمّل بعد');return}
  toast('جاري تجهيز شهادة التدريب…');
  await document.fonts.load('700 40px "IBM Plex Sans Arabic"').catch(()=>{});
  const s=S(),W=1240,H=1754,M=70,F='"IBM Plex Sans Arabic",sans-serif';
  const rows=[...(w.courses||[]).map(c=>[c.cat||'Training',c.title,c.provider,c.certNo,c.issue,c.expiry]),...(w.tov||[]).map(c=>['3rd Party (TUV)',c.equipment,c.authority,c.certNo,c.issue,c.expiry])];
  const RH=42,Y0=644,QY=H-380,capF=Math.floor((H-130-Y0)/RH),capL=Math.floor((QY-30-Y0)/RH),chunks=[];{let i=0;while(rows.length-i>capL){chunks.push(rows.slice(i,i+capF));i+=capF}chunks.push(rows.slice(i))}const pages=chunks.length,doc=new jspdf.jsPDF({unit:'mm',format:'a4'});
  const logos=[];for(const id of [s.ownerLogo,s.pmcLogo,s.consultantLogo,s.contractorLogo].filter(Boolean)){const im=await loadUrl(fileUrl(id));if(im)logos.push(im)}
  for(let pg=0;pg<pages;pg++){
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
    x.strokeStyle='#1d2125';x.lineWidth=3;x.strokeRect(30,30,W-60,H-60);x.fillStyle='#ffc400';x.fillRect(30,30,W-60,14);
    if(logos.length){const n=logos.length,sw=(W-2*M)/n,bh=96,by=66;logos.forEach((im,i)=>{const cx=W-M-sw*i-sw/2;let lh=bh,lw=im.width*lh/im.height;if(lw>sw-40){lw=sw-40;lh=lw*im.height/im.width}x.drawImage(im,cx-lw/2,by+(bh-lh)/2,lw,lh);if(i){x.strokeStyle='#e2e3e0';x.lineWidth=2;x.beginPath();x.moveTo(cx+sw/2,by+6);x.lineTo(cx+sw/2,by+bh-6);x.stroke()}})}
    const T=(t,X,Y,sz,wt='400',al='left',col='#16191c',dir='ltr')=>{x.direction=dir;x.textAlign=al;x.fillStyle=col;x.font=`${wt} ${sz}px ${F}`;x.fillText(t||'',X,Y)};
    T('CERTIFICATE OF TRAINING',W/2,210,44,'700','center');T('شهادة إتمام دورات السلامة',W/2,262,32,'700','center','#9a5b00','rtl');
    x.textAlign='center';x.fillStyle='#5d646b';{const t=s.projectFull||s.project||'';x.direction=/[؀-ۿ]/.test(t)?'rtl':'ltr';fit(x,t,W-2*M,24,700);x.fillText(t,W/2,300);const id=[s.contractNo&&('Contract No. '+s.contractNo),s.projectId&&('Project ID: '+s.projectId)].filter(Boolean).join('  ·  ');if(id){x.direction='ltr';fit(x,id,W-2*M,18,400);x.fillText(id,W/2,328)}}
    T('This is to certify that',W/2,360,22,'400','center','#5d646b');
    x.direction='ltr';x.textAlign='center';x.fillStyle='#16191c';fit(x,w.name||'',W-2*M,40,700);x.fillText(w.name||'',W/2,412);
    const facts=[['Iqama No. / رقم الإقامة',w.iqama],['Job / الوظيفة',w.job],['Employee No. / الرقم الوظيفي',w.employeeNo],['Passport ID / الكود',w.code],['Company / الشركة',w.company||s.contractor]].filter(f=>f[1]);
    const fw=(W-2*M)/facts.length;facts.forEach((f,i)=>{T(f[0],M+fw*i+fw/2,470,16,'400','center','#7a8188');x.direction='ltr';x.textAlign='center';x.fillStyle='#16191c';fit(x,String(f[1]),fw-16,22,700);x.fillText(String(f[1]),M+fw*i+fw/2,500)});
    T('has successfully completed the following safety training:',W/2,560,20,'400','center','#5d646b');
    const cols=[['Category',160],['Course / الدورة',450],['Provider',130],['Cert No.',120],['Issued',120],['Expiry',110]];let y=600;
    x.fillStyle='#1d2125';x.fillRect(M,y,W-2*M,44);let cx=M+10;cols.forEach(([h,cw])=>{T(h,cx,y+29,17,'700','left','#fff');cx+=cw});y+=44;
    chunks[pg].forEach((r,i)=>{if(i%2){x.fillStyle='#f4f4f2';x.fillRect(M,y,W-2*M,RH)}cx=M+10;r.forEach((v,j)=>{const t=j>=4?fmt(v):(v||'—'),ar=j===1&&BASIC_AR[v];x.save();x.beginPath();x.rect(cx,y,cols[j][1]-8,RH);x.clip();x.direction='ltr';x.textAlign='left';x.fillStyle=j===5&&st(v)==='bad'?'#b3261e':'#16191c';fit(x,String(t),cols[j][1]-14,ar?16:17,j===1?'700':'400');x.fillText(String(t),cx,ar?y+19:y+27);if(ar){x.direction='rtl';x.textAlign='right';x.fillStyle='#5d646b';fit(x,ar,cols[j][1]-14,14,'400');x.fillText(ar,cx+cols[j][1]-14,y+37)}x.restore();cx+=cols[j][1]});y+=RH});
    if(!rows.length)T('No training records',W/2,y+40,20,'400','center','#7a8188');
    if(pg===pages-1){const qy=QY;qrDraw(x,M,qy,220,link(w));x.strokeStyle='#1d2125';x.lineWidth=2;x.strokeRect(M,qy,220,220);T('Scan to verify · امسح للتحقق',M+110,qy+250,16,'400','center','#5d646b');
    const sg=[['Supervisor','المراقب'],['Safety Engineer','مهندس السلامة'],['Project Manager','مدير المشروع']];const sx=M+280,sw=(W-M-sx)/3;
    sg.forEach(([e,a],i)=>{const X=sx+sw*i+sw/2;x.strokeStyle='#16191c';x.lineWidth=1.5;x.beginPath();x.moveTo(X-sw/2+20,qy+150);x.lineTo(X+sw/2-20,qy+150);x.stroke();T(e,X,qy+180,18,'700','center');T(a,X,qy+206,16,'400','center','#5d646b','rtl')})}
    const d=new Date();T(`Issued: ${d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}${pages>1?` · Page ${pg+1}/${pages}`:''}`,W-M,H-70,15,'400','right','#7a8188');
    if(pg)doc.addPage();doc.addImage(c.toDataURL('image/jpeg',.9),'JPEG',0,0,210,297);
  }
  save(`training-certificate-${w.code||'worker'}.pdf`,doc.output('blob'));
}
async function openCard(w){openModal('كارت العامل','<p>جاري تجهيز الكارت…</p>');const c=await drawCard(w);if(!ov.classList.contains('on'))return;
  openModal('كارت العامل',`<img class="cardprev" src="${c.toDataURL('image/png')}" alt="كارت ${esc(w.name)}"><p style="font-size:14px;color:var(--mut);text-align:center">مقاس الطباعة 5 × 9 سم (رأسي). الـQR يفتح صفحة العامل بشهاداته المحدّثة على أي موبايل.</p>`,`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" id="dp">تحميل PDF للطباعة</button><button class="btn" id="dg">تحميل صورة PNG</button></div>`);
  $('#dp').onclick=()=>makePdf([w]);$('#dg').onclick=()=>c.toBlob(b=>save(`card-${w.code||w.id}.png`,b),'image/png')}
async function makePdf(list){
  toast('جاري تجهيز '+list.length+' كارت…');
  const doc=new jspdf.jsPDF({unit:'mm',format:[50,90],orientation:'portrait'});
  for(let i=0;i<list.length;i++){if(i)doc.addPage([50,90],'portrait');const c=await drawCard(list[i]);doc.addImage(c.toDataURL('image/jpeg',.95),'JPEG',0,0,50,90)}
  save(list.length===1?`card-${list[0].code||'worker'}.pdf`:'safety-passport-cards.pdf',doc.output('blob'));toast('تم تجهيز الملف');
}
function openCards(){const list=filtered();
  openModal('طباعة كروت العمال',`<p>اختر العمال لطباعة كروتهم في ملف PDF واحد (كل كارت في صفحة بمقاس 5 × 9 سم رأسي).</p><div class="bar"><button class="btn sm" id="sa">تحديد الكل</button><button class="btn sm" id="sn">إلغاء التحديد</button></div><div class="rows" style="max-height:50vh;overflow:auto">${list.map(w=>`<label style="display:flex;gap:10px;align-items:center;padding:8px 10px;background:var(--card);border:1px solid var(--line);border-radius:10px;min-height:44px"><input type="checkbox" value="${esc(w.id)}" checked style="width:20px;height:20px"> <span>${esc(w.name)} · <span style="color:var(--mut)">${esc(w.job||'')} · <span class="ltr">${esc(w.code||'')}</span></span></span></label>`).join('')||'<div class="empty">لا يوجد عمال</div>'}</div>`,`<button class="btn pri" id="gp">إنشاء PDF</button>`);
  const boxes=()=>[...md.querySelectorAll('input[type=checkbox]')];$('#sa').onclick=()=>boxes().forEach(b=>b.checked=true);$('#sn').onclick=()=>boxes().forEach(b=>b.checked=false);
  $('#gp').onclick=()=>{const ids=boxes().filter(b=>b.checked).map(b=>b.value);const sel=list.filter(w=>ids.includes(w.id));if(!sel.length){toast('اختر عاملاً واحداً على الأقل');return}makePdf(sel)}}

/* ---------- Excel export / import ---------- */
const WH=['Code','Employee No','Supervisor','Name','Arabic Name','Type','Job','Iqama','Iqama Expiry','Nationality','Company','Blood','Emergency','Notes'];
const CH_=['Iqama','Course','Provider','Cert No','Issue','Expiry'];
const TH=['Iqama','Equipment','Authority','Cert No','Issue','Expiry'];
function book(list){
  const wb=XLSX.utils.book_new();
  const ws=[WH,...list.map(w=>[w.code,w.employeeNo,w.supervisor,w.name,w.nameAr,typeLabel(w),w.job,w.iqama,w.iqamaExpiry,w.nationality,w.company,w.blood,w.emergency,w.notes])];
  const cs=[CH_,...list.flatMap(w=>(w.courses||[]).map(c=>[w.iqama,c.title,c.provider,c.certNo,c.issue,c.expiry]))];
  const ts=[TH,...list.flatMap(w=>(w.tov||[]).map(c=>[w.iqama,c.equipment,c.authority,c.certNo,c.issue,c.expiry]))];
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(ws),'Workers');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(cs),'Courses');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(ts),'TUV');
  return new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/octet-stream'});
}
function exportXlsx(){save('safety-passport-workers.xlsx',book(workers))}
function openImport(){
  openModal('استيراد العمال من Excel',`<ol style="margin-top:0;padding-inline-start:20px">
  <li>نزّل القالب واملأه: شيت Workers للعمال، وCourses للدورات، وTUV لشهادات المعدات (الربط برقم الإقامة).</li>
  <li>ارفع الملف. العامل الموجود برقم إقامته يتحدّث، والجديد يُضاف.</li>
  <li>(اختياري) ارفع ملف zip فيه الصور، واسم كل صورة رقم إقامة العامل مثل 2456789012.jpg</li></ol>
  <div class="bar"><button class="btn sm" id="tp">تحميل القالب</button></div>
  <div class="f"><label>ملف Excel<input type="file" id="xf" accept=".xlsx,.xls,.csv"></label><label>ملف الصور (zip)<input type="file" id="zf" accept=".zip"></label></div>
  <div id="ilog" style="margin-top:12px;font-size:14px;white-space:pre-wrap"></div>`,`<button class="btn pri" id="go">بدء الاستيراد</button>`);
  $('#tp').onclick=()=>save('safety-passport-template.xlsx',book([{code:'SP-0001',name:'Full Name',nameAr:'الاسم',type:'worker',job:'Scaffolder',iqama:'2400000000',iqamaExpiry:'2027-12-31',nationality:'India',company:'',courses:[{title:'Safety Induction',provider:'HSE',certNo:'IND-001',issue:'2026-01-01',expiry:'2027-01-01'}],tov:[]},{code:'SP-0002',name:'Operator Name',type:'operator',job:'Excavator Operator',iqama:'2400000001',courses:[],tov:[{equipment:'Excavator',authority:'TÜV',certNo:'TUV-001',issue:'2026-01-01',expiry:'2028-01-01'}]}]));
  $('#go').onclick=runImport;
}
const cellDate=v=>{if(v instanceof Date)return isoLocal(v);if(typeof v==='number'){const d=XLSX.SSF.parse_date_code(v);return d?`${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`:''}const s=String(v||'').trim();let m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return ''};
const norm=s=>String(s??'').trim();
const pick=(r,...keys)=>{for(const k of keys){for(const rk of Object.keys(r))if(rk.trim().toLowerCase()===k.toLowerCase())return r[rk]}return ''};
/* ---------- admin Excel template import ---------- */
const xDate=v=>{if(v instanceof Date)return `${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}-${String(v.getDate()).padStart(2,'0')}`;if(typeof v==='number'&&v>0){return new Date(Date.UTC(1899,11,30)+Math.round(v)*864e5).toISOString().slice(0,10)}const s=String(v||'').trim();let m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return ''};
const addYears=(iso,y)=>{if(!iso)return '';const [a,b,c]=iso.split('-').map(Number);const d=new Date(a+Math.floor(y),b-1+Math.round((y%1)*12),c);d.setDate(d.getDate()-1);return xDate(d)};
const nz=v=>String(v??'').trim();
function parseAdmin(wb){
  const rows=n=>{const k=wb.SheetNames.find(x=>x.trim()===n);return k?wb.rows(k):null};
  const out=new Map(),get=no=>{if(!out.has(no))out.set(no,{employeeNo:no});return out.get(no)};
  const W=rows('العمال');
  if(W)W.slice(1).forEach(r=>{const no=nz(r[1]);if(!no||!nz(r[2]))return;Object.assign(get(no),{code:nz(r[0]),name:nz(r[2]),job:nz(r[3]),iqama:nz(r[4]),iqamaExpiry:xDate(r[5]),nationality:nz(r[6]),supervisor:nz(r[7]),blood:nz(r[8]),emergency:nz(r[9])})});
  const M=rows('الدورات الأساسية');
  if(M){const head=M[0],val=M[2]||[];M.slice(3).forEach(r=>{const no=nz(r[1]);if(!no)return;const list=[];for(let j=4;j<head.length;j++){const t=nz(head[j]);const d=xDate(r[j]);if(t&&d)list.push({title:t,cat:'Toolbox Talk (TBT)',provider:'',certNo:'',issue:d,expiry:addYears(d,parseFloat(val[j])||1)})}get(no).basic=list;get(no).basicTitles=head.slice(4).map(nz)})}
  const O=rows('دورات أخرى');
  if(O)O.slice(1).forEach(r=>{const no=nz(r[0]),t=nz(r[2]);if(!no||!t)return;const p=get(no);(p.other=p.other||[]).push({title:t,cat:nz(r[3])||'Training List',provider:nz(r[4]),certNo:nz(r[5]),issue:xDate(r[6]),expiry:xDate(r[7])})});
  const T=rows('TUV')||rows('TOV');
  if(T)T.slice(1).forEach(r=>{const no=nz(r[0]),e=nz(r[2]);if(!no||!e)return;const p=get(no);(p.tov=p.tov||[]).push({equipment:e,authority:nz(r[3]),certNo:nz(r[4]),issue:xDate(r[5]),expiry:xDate(r[6])})});
  return out;
}
function mergeAdmin(w,p){
  const d={...w};for(const k of ['code','name','job','iqama','iqamaExpiry','nationality','supervisor','blood','emergency'])if(p[k])d[k]=p[k];
  d.employeeNo=p.employeeNo;
  let courses=[...(d.courses||[])];
  if(p.basic){const bt=new Set(p.basic.map(x=>x.title.toLowerCase()));const keep=courses.filter(c=>!bt.has(String(c.title||'').toLowerCase()));const old=new Map(courses.map(c=>[String(c.title||'').toLowerCase(),c]));courses=[...p.basic.map(c=>({...old.get(c.title.toLowerCase()),...c,provider:(old.get(c.title.toLowerCase())||{}).provider||c.provider,file:(old.get(c.title.toLowerCase())||{}).file||''})),...keep]}
  if(p.other){const bt=new Set((p.basicTitles||BASIC).map(x=>x.toLowerCase()));courses=[...courses.filter(c=>bt.has(String(c.title||'').toLowerCase())),...p.other]}
  d.courses=courses;if(p.tov){d.tov=p.tov;if(p.tov.length&&(!d.type||d.type==='worker'))d.type='operator'}
  if(!d.type)d.type=/مشغل|operator/i.test(d.job||'')?'operator':'worker';
  return d;
}

async function runImport(){
  const log=$('#ilog'),out=t=>log.textContent+=t+'\n',xf=$('#xf').files[0],zf=$('#zf').files[0];
  if(!xf&&!zf){toast('اختر ملف Excel أو ملف صور');return}
  $('#go').disabled=true;log.textContent='';
  let byIq=new Map(workers.map(w=>[w.iqama,JSON.parse(JSON.stringify(w))])),touched=new Set(),added=0;
  if(xf){
    const wb=XLSX.read(await xf.arrayBuffer(),{cellDates:true});
    if(wb.SheetNames.some(n=>n.trim()==='الدورات الأساسية')){out('ملف الإداري: مطابقة برقم الموظف');const m=parseAdmin({SheetNames:wb.SheetNames,rows:k=>XLSX.utils.sheet_to_json(wb.Sheets[k],{header:1,defval:'',raw:true})});
      const byNo=new Map([...byIq.values()].map(w=>[String(w.employeeNo||''),w]));
      for(const p of m.values()){let w=byNo.get(p.employeeNo);if(!w){if(!(p.name&&p.job&&p.iqama))continue;w={code:'',courses:[],tov:[]};added++}
        const d=mergeAdmin(w,p);if(byIq.has(d.iqama)&&byIq.get(d.iqama)!==w){out('رقم إقامة مكرر: '+d.iqama);continue}if(w.iqama&&w.iqama!==d.iqama)byIq.delete(w.iqama);byIq.set(d.iqama,d);touched.add(d.iqama)}
    }else{
    const sh=n=>{const k=wb.SheetNames.find(x=>x.toLowerCase()===n.toLowerCase());return k?XLSX.utils.sheet_to_json(wb.Sheets[k],{defval:''}):null};
    const W=sh('Workers')||sh('البيانات')||XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''});
    for(const r of W){const iq=norm(pick(r,'Iqama','رقم الإقامة','رقم الاقامة','Iqama No'));const name=norm(pick(r,'Name','الاسم'));if(!iq||!name)continue;
      let w=byIq.get(iq);if(!w){w={code:'',courses:[],tov:[],type:'worker'};byIq.set(iq,w);added++}
      const t=norm(pick(r,'Type','التصنيف'));
      Object.assign(w,{iqama:iq,name,nameAr:norm(pick(r,'Arabic Name','الاسم بالعربية'))||w.nameAr||'',job:norm(pick(r,'Job','الوظيفة','المهنة'))||w.job||'',iqamaExpiry:cellDate(pick(r,'Iqama Expiry','انتهاء الإقامة','تاريخ انتهاء الاقامة'))||w.iqamaExpiry||'',nationality:norm(pick(r,'Nationality','الجنسية'))||w.nationality||'',company:norm(pick(r,'Company','الشركة'))||w.company||'',blood:norm(pick(r,'Blood','فصيلة الدم'))||w.blood||'',emergency:norm(pick(r,'Emergency','الطوارئ'))||w.emergency||'',notes:norm(pick(r,'Notes','ملاحظات'))||w.notes||''});
      if(t)w.type=/^oper|مشغل/.test(t.toLowerCase())?'operator':parseCat(t);
      {const e=norm(pick(r,'Employee No','الرقم الوظيفي'));if(e)w.employeeNo=e;const sv=norm(pick(r,'Supervisor','المراقب المسئول','المراقب المسؤول','المراقب'));if(sv)w.supervisor=sv;const sp=norm(pick(r,'Sponsorship','الكفالة'));if(sp)w.sponsorship=sp}
      const code=norm(pick(r,'Code','الكود'));if(code&&!workers.some(x=>x.code===code&&x.iqama!==iq)&&![...byIq.values()].some(x=>x!==w&&x.code===code))w.code=code;touched.add(iq)}
    const sub=(n,k,f)=>{const R=sh(n);if(!R)return;const seen=new Set();for(const r of R){const iq=norm(pick(r,'Iqama','رقم الإقامة'));const w=byIq.get(iq);if(!w)continue;if(!seen.has(iq)){w[k]=[];seen.add(iq)}w[k].push(f(r));touched.add(iq)}};
    sub('Courses','courses',r=>({title:norm(pick(r,'Course','الدورة')),cat:norm(pick(r,'Category','التصنيف'))||'Training List',provider:norm(pick(r,'Provider','الجهة')),certNo:norm(pick(r,'Cert No','رقم الشهادة')),issue:cellDate(pick(r,'Issue','الإصدار')),expiry:cellDate(pick(r,'Expiry','الانتهاء'))}));
    sub(sh('TUV')?'TUV':'TOV','tov',r=>({equipment:norm(pick(r,'Equipment','المعدة')),authority:norm(pick(r,'Authority','الجهة')),certNo:norm(pick(r,'Cert No','رقم الشهادة')),issue:cellDate(pick(r,'Issue','الإصدار')),expiry:cellDate(pick(r,'Expiry','الانتهاء'))}));
  }}
  if(zf){const zip=await JSZip.loadAsync(zf);const files=Object.values(zip.files).filter(f=>!f.dir&&/\.(jpe?g|png|webp)$/i.test(f.name));out(`صور في الملف: ${files.length}`);let n=0;
    for(const f of files){const key=f.name.split('/').pop().replace(/\.[^.]+$/,'').trim();let w=byIq.get(key);if(!w)w=[...byIq.values()].find(x=>String(x.employeeNo||'')===key);const iq=w&&w.iqama;if(!w){out('صورة بدون عامل مطابق: '+f.name);continue}
      const p=await uploadPhoto(new Blob([await f.async('arraybuffer')]),true);if(p){w.photo=p;touched.add(iq);n++;log.textContent=log.textContent.replace(/رفع الصور: \d+\n?$/,'')+`رفع الصور: ${n}\n`}}}
  let ok=0,fail=0,k=0;const used=new Set([...byIq.values()].map(w=>w.code).filter(Boolean));
  for(const iq of touched){const w=byIq.get(iq);if(!w.code){do{k++}while(used.has('SP-'+String(k).padStart(4,'0')));w.code='SP-'+String(k).padStart(4,'0');used.add(w.code)}const row=toRow(w);
    const res=w.id?await sb.from('workers').update(row).eq('id',w.id):await sb.from('workers').insert(row);
    if(res.error){fail++;out(`خطأ في ${w.name}: ${res.error.message}`)}else ok++}
  out(`تم: ${ok} عامل (منهم ${added} جديد)${fail?` · فشل ${fail}`:''}`);
  $('#go').disabled=false;await loadAll();
}

/* ---------- boot ---------- */
(async()=>{
  const p=params.get('p');
  if(p)return publicPage(p);
  if(!sb)return loginPage();
  const {data}=await sb.auth.getSession();session=data.session;
  sb.auth.onAuthStateChange((_e,s)=>{const was=!!session;session=s;if(!!s!==was){if(s)loadAll();else route()}});
  if(session)await loadAll();else loginPage();
})();
}
