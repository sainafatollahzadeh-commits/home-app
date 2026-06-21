import { useState } from "react";

// ─── utils ───────────────────────────────────────────────────────────────────
function ls(k,d){ try{ const v=localStorage.getItem(k); return v!=null?JSON.parse(v):d; }catch{ return d; } }
function lsw(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} }

// ─── constants ───────────────────────────────────────────────────────────────
const PRIO_ORDER = ["high","medium","low","none"];
const PRIO = { high:{icon:"🔴",label:"ضروری"}, medium:{icon:"🟡",label:"معمولی"}, low:{icon:"🟢",label:"بی‌اهمیت"}, none:{icon:"⚪",label:"---"} };

const CAT_ICON = { "لبنیات":"🥛","غلات":"🌾","پروتئین":"🥩","سبزیجات":"🥦","میوه‌جات":"🍎","حبوبات":"🫘","چاشنی":"🧂","بهداشت شخصی":"🪥","نظافت خانه":"🧹","بهداشت زنانه":"🌸" };
const ITEM_ICON = { "شیر":"🥛","ماست":"🫙","پنیر":"🧀","کره":"🧈","خامه":"🍦","برنج":"🍚","آرد":"🌾","نان":"🍞","ماکارونی":"🍝","جو دوسر":"🌾","تخم‌مرغ":"🥚","مرغ":"🍗","گوشت قرمز":"🥩","ماهی":"🐟","پیاز":"🧅","سیر":"🧄","گوجه‌فرنگی":"🍅","سیب‌زمینی":"🥔","هویج":"🥕","فلفل دلمه‌ای":"🫑","بادمجان":"🍆","کدو":"🥒","سیب":"🍎","موز":"🍌","پرتقال":"🍊","لیمو":"🍋","انگور":"🍇","خرما":"🫐","هلو":"🍑","عدس":"🫘","نخود":"🫘","لوبیا قرمز":"🫘","لوبیا چیتی":"🫘","ماش":"🫘","باقلا":"🫘","نمک":"🧂","فلفل":"🌶️","زردچوبه":"🟡","روغن":"🫗","سرکه":"🧴","شکر":"🍬","رب گوجه‌فرنگی":"🥫","زعفران":"🌿","شامپو":"🧴","صابون":"🫧","خمیردندان":"🪥","مسواک":"🪥","دئودورانت":"💨","کرم مرطوب‌کننده":"🧴","مایع ظرفشویی":"🫧","پودر لباسشویی":"🧺","اسپری شیشه‌پاک‌کن":"🪟","دستمال توالت":"🧻","دستمال کاغذی":"📄","نوار بهداشتی":"🌸","پنبه":"☁️" };

const DEF_FOOD = { "لبنیات":["شیر","ماست","پنیر","کره","خامه"],"غلات":["برنج","آرد","نان","ماکارونی","جو دوسر"],"پروتئین":["تخم‌مرغ","مرغ","گوشت قرمز","ماهی"],"سبزیجات":["پیاز","سیر","گوجه‌فرنگی","سیب‌زمینی","هویج","فلفل دلمه‌ای","بادمجان","کدو"],"میوه‌جات":["سیب","موز","پرتقال","لیمو","انگور","خرما","هلو"],"حبوبات":["عدس","نخود","لوبیا قرمز","لوبیا چیتی","ماش","باقلا"],"چاشنی":["نمک","فلفل","زردچوبه","روغن","سرکه","شکر","رب گوجه‌فرنگی","زعفران"] };
const DEF_HYG  = { "بهداشت شخصی":["شامپو","صابون","خمیردندان","مسواک","دئودورانت","کرم مرطوب‌کننده"],"نظافت خانه":["مایع ظرفشویی","پودر لباسشویی","اسپری شیشه‌پاک‌کن","دستمال توالت","دستمال کاغذی"],"بهداشت زنانه":["نوار بهداشتی","پنبه"] };

function makeStock(cats){ const s={}; Object.values(cats).flat().forEach(i=>s[i]=true); return s; }
function makePri(cats){   const s={}; Object.values(cats).flat().forEach(i=>s[i]="none"); return s; }

const SHARE_CODE = Math.random().toString(36).slice(2,8).toUpperCase();

// ─── global style injection ─────────────────────────────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800&display=swap');
*{box-sizing:border-box;}
.hm-root{font-family:'Vazirmatn',Tahoma,Arial,sans-serif;}
.hm-root *{font-family:inherit;}
@keyframes hmFadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
@keyframes hmFadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes hmPop{0%{transform:scale(.9);opacity:0;}60%{transform:scale(1.03);}100%{transform:scale(1);opacity:1;}}
@keyframes hmShimmer{0%{background-position:-300px 0;}100%{background-position:300px 0;}}
@keyframes hmFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-4px);}}
@keyframes hmPulseRing{0%{box-shadow:0 0 0 0 rgba(124,58,237,.45);}70%{box-shadow:0 0 0 8px rgba(124,58,237,0);}100%{box-shadow:0 0 0 0 rgba(124,58,237,0);}}
@keyframes hmGrad{0%{background-position:0% 50%;}50%{background-position:100% 50%;}100%{background-position:0% 50%;}}
@keyframes hmSpin{to{transform:rotate(360deg);}}
.hm-card{animation:hmFadeUp .45s cubic-bezier(.22,1,.36,1) both;transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s ease,filter .25s ease;}
.hm-card:hover{transform:translateY(-4px) scale(1.015);}
.hm-card:active{transform:translateY(-1px) scale(.98);}
.hm-row{animation:hmFadeUp .35s ease both;transition:transform .18s ease,box-shadow .18s ease;}
.hm-row:hover{transform:translateX(-2px);}
.hm-btn{transition:transform .15s cubic-bezier(.22,1,.36,1),box-shadow .2s ease,filter .2s ease;}
.hm-btn:hover{transform:translateY(-2px);filter:brightness(1.05);}
.hm-btn:active{transform:translateY(0) scale(.96);}
.hm-iconwrap{transition:transform .3s cubic-bezier(.34,1.56,.64,1);}
.hm-card:hover .hm-iconwrap{transform:scale(1.15) rotate(-4deg);}
.hm-shimmer{background:linear-gradient(90deg,var(--color-background-secondary) 25%,var(--color-border-tertiary) 37%,var(--color-background-secondary) 63%);background-size:400px 100%;animation:hmShimmer 1.4s ease infinite;}
.hm-checkbox{appearance:none;width:22px;height:22px;border-radius:8px;border:2px solid var(--color-border-secondary);cursor:pointer;position:relative;transition:all .2s cubic-bezier(.34,1.56,.64,1);flex-shrink:0;}
.hm-checkbox:checked{transform:scale(1.05);}
.hm-checkbox:after{content:'';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:700;opacity:0;transition:opacity .15s;}
.hm-checkbox:checked:after{content:'✓';opacity:1;}
.hm-scrollbar::-webkit-scrollbar{height:6px;width:6px;}
.hm-scrollbar::-webkit-scrollbar-thumb{background:var(--color-border-secondary);border-radius:10px;}
.hm-input:focus{outline:none;box-shadow:0 0 0 3px rgba(124,58,237,.18);}
.hm-fab{animation:hmFloat 2.6s ease-in-out infinite;}
.hm-pulse{animation:hmPulseRing 2s infinite;}
.hm-grad-anim{background-size:200% 200%;animation:hmGrad 6s ease infinite;}
.hm-spin{animation:hmSpin .8s linear infinite;}
input[type=range]{height:6px;border-radius:6px;}
input[type=range]::-webkit-slider-thumb{width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid var(--accent,#7c3aed);box-shadow:0 2px 6px rgba(0,0,0,.25);cursor:pointer;transition:transform .15s;}
input[type=range]::-webkit-slider-thumb:hover{transform:scale(1.15);}
`;

const TILES = [
  {id:"food",    label:"مواد غذایی", emoji:"🥗", grad:"linear-gradient(135deg,#34d399,#059669)", desc:"غذا و آشپزخانه"},
  {id:"hyg",     label:"بهداشتی",    emoji:"🧴", grad:"linear-gradient(135deg,#60a5fa,#2563eb)", desc:"محصولات بهداشتی"},
  {id:"out",     label:"ناموجود",    emoji:"🛒", grad:"linear-gradient(135deg,#fb7185,#dc2626)", desc:"خریدنی‌های ضروری"},
  {id:"low",     label:"رو به اتمام",emoji:"⚠️", grad:"linear-gradient(135deg,#fbbf24,#ea580c)", desc:"به‌زودی تمام می‌شه"},
  {id:"recipes", label:"رسپی",       emoji:"👨‍🍳", grad:"linear-gradient(135deg,#a78bfa,#7c3aed)", desc:"پیشنهاد هوشمند"},
  {id:"custom",  label:"یادداشت",    emoji:"📝", grad:"linear-gradient(135deg,#fde047,#ca8a04)", desc:"اقلام دلخواه"},
  {id:"sync",    label:"همگام‌سازی", emoji:"🔗", grad:"linear-gradient(135deg,#22d3ee,#0369a1)", desc:"اشتراک خانوار"},
  {id:"newsec",  label:"بخش جدید",   emoji:"➕", grad:"linear-gradient(135deg,#c4b5fd,#6d28d9)", desc:"دسته سفارشی"},
];

// ─── tiny components ─────────────────────────────────────────────────────────
function Modal({ children }){
  return <div style={{position:"fixed",inset:0,background:"rgba(15,15,25,.55)",backdropFilter:"blur(6px)",zIndex:400,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem",animation:"hmFadeIn .2s ease"}}>{children}</div>;
}

function modalCard(){
  return {background:"var(--color-background-primary)",borderRadius:24,padding:"1.6rem",width:"100%",maxWidth:300,boxShadow:"0 20px 60px rgba(0,0,0,.3)",animation:"hmPop .3s cubic-bezier(.34,1.56,.64,1)"};
}

function ConfirmDlg({ item, onOk, onNo }){
  return <Modal><div dir="rtl" style={modalCard()}>
    <div style={{fontSize:17,fontWeight:700,marginBottom:8}}>🗑 حذف</div>
    <div style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:22,lineHeight:1.7}}>آیا از حذف <b style={{color:"#ef4444"}}>«{item}»</b> مطمئنید؟</div>
    <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
      <button className="hm-btn" onClick={onNo} style={{padding:"9px 18px",borderRadius:14,border:"none",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13,fontWeight:600}}>انصراف</button>
      <button className="hm-btn" onClick={onOk} style={{padding:"9px 18px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#f87171,#dc2626)",cursor:"pointer",fontSize:13,color:"#fff",fontWeight:700,boxShadow:"0 6px 16px rgba(220,38,38,.35)"}}>حذف</button>
    </div>
  </div></Modal>;
}

function PriPicker({ cur, onChange }){
  const [open,setOpen]=useState(false);
  return <div style={{position:"relative"}}>
    <button className="hm-btn" onClick={e=>{e.preventDefault();setOpen(o=>!o);}} style={{background:"var(--color-background-secondary)",border:"none",cursor:"pointer",fontSize:14,padding:"5px 7px",borderRadius:10}}>{PRIO[cur||"none"].icon}</button>
    {open && <div style={{position:"absolute",top:32,left:0,zIndex:99,background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:14,padding:"6px",minWidth:120,boxShadow:"0 10px 30px rgba(0,0,0,.18)",animation:"hmPop .18s cubic-bezier(.34,1.56,.64,1)"}}>
      {PRIO_ORDER.map(k=><button key={k} onClick={e=>{e.preventDefault();onChange(k);setOpen(false);}} style={{display:"flex",alignItems:"center",gap:6,padding:"7px 10px",borderRadius:10,border:"none",cursor:"pointer",background:cur===k?"var(--color-background-secondary)":"transparent",fontSize:12,color:"var(--color-text-primary)",width:"100%",fontWeight:cur===k?600:400}}>{PRIO[k].icon} {PRIO[k].label}</button>)}
    </div>}
  </div>;
}

// ─── recipes tab ─────────────────────────────────────────────────────────────
function RecipesTab({ allInStock, lowItems }){
  const [energy,setEnergy]=useState(70);
  const [maxTime,setMaxTime]=useState(60);
  const [recipes,setRecipes]=useState([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [asked,setAsked]=useState(false);
  const eLabel=energy<25?"خیلی خسته":energy<50?"خسته":energy<75?"معمولی":"پرانرژی";
  const eColor=energy<25?"#dc2626":energy<50?"#ea580c":energy<75?"#ca8a04":"#16a34a";
  const lowNames=lowItems.map(i=>i.item);

  // Calls our own backend proxy (server/index.js) instead of api.anthropic.com directly.
  // A direct browser call has no way to attach the API key safely and is blocked by CORS,
  // which is why suggestions were never coming back before.
  async function callClaude(prompt, attempt=1){
    const res=await fetch("/api/recipes",{
      method:"POST",
      cache:"no-store",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ prompt })
    });
    const rawText = await res.text();
    if(!rawText || rawText.trim()===""){
      if(attempt<4){
        const delay = 600*attempt + Math.floor(Math.random()*500);
        await new Promise(r=>setTimeout(r,delay));
        return callClaude(prompt, attempt+1);
      }
      throw new Error(`پاسخ سرور چند بار پشت‌سر‌هم خالی بود (HTTP ${res.status}). به نظر می‌رسه سرویس موقتاً محدودیت نرخ درخواست گذاشته — حدود ۱۵-۲۰ ثانیه صبر کن و دوباره امتحان کن.`);
    }
    let data;
    try{ data = JSON.parse(rawText); }
    catch(jsonErr){ throw new Error(`پاسخ سرور JSON معتبر نبود (HTTP ${res.status}).`); }
    if(!res.ok){ throw new Error(`خطا ${res.status}: ${data?.error?.message||JSON.stringify(data).slice(0,200)}`); }
    if(!data || !Array.isArray(data.content)){ throw new Error(`ساختار پاسخ نامعتبر بود.`); }
    return data;
  }

  const [cooldown,setCooldown]=useState(0);

  async function go(){
    if(!allInStock.length){setError("ابتدا مواد غذایی را تیک بزنید.");return;}
    if(cooldown>0){setError(`لطفاً ${cooldown} ثانیه صبر کن و دوباره امتحان کن.`);return;}
    setLoading(true);setError("");setRecipes([]);setAsked(true);
    const ln=lowNames.length?`\nمواد رو به اتمام (در صورت امکان در اولویت استفاده قرار بده): ${lowNames.join("، ")}`:"";
    const prompt=`تو یک سرآشپز متخصص غذای ایرانی و بین‌المللی هستی.

مواد موجود در خانه: ${allInStock.join("، ")}
حداکثر زمان پخت در دسترس: ${maxTime} دقیقه
سطح انرژی/حوصله کاربر: ${energy} از 100 (${eLabel})${ln}

وظیفه: دقیقاً 10 پیشنهاد غذا بده — دقیقاً 5 غذای ایرانی و دقیقاً 5 غذای بین‌المللی (خارجی)، نه بیشتر نه کمتر از هر کدام.
هر غذا باید با زمان و سطح انرژی کاربر سازگار باشد (غذای پرانرژی/پرکار برای انرژی پایین پیشنهاد نده).
غذاهایی که بیشترین همخوانی با مواد موجود دارند را در اولویت بگذار.

فقط یک آرایه JSON خالص برگردان، بدون هیچ توضیح اضافه و بدون backtick، دقیقاً با این فرمت:
[{"name":"نام غذا","type":"ایرانی","time":30,"desc":"توضیح کوتاه یک جمله‌ای","ingredients_have":["ماده موجود 1","ماده موجود 2"],"ingredients_missing":["ماده کم 1"],"urgent":false,"urgent_items":[],"url":"https://sarashpazpapion.com"}]

type باید دقیقاً "ایرانی" یا "بین‌المللی" باشد. آرایه باید دقیقاً 10 عضو داشته باشد: 5 با type="ایرانی" و 5 با type="بین‌المللی".`;

    try{
      const data = await callClaude(prompt);
      const raw=data.content.map(b=>b.text||"").join("");
      const m=raw.match(/\[[\s\S]*\]/);
      if(!m){ setError(`فرمت پاسخ نادرست بود.`); return; }
      let parsed;
      try{ parsed=JSON.parse(m[0]); }
      catch(parseErr){ setError(`خطا در پردازش JSON رسپی‌ها.`); return; }
      if(!Array.isArray(parsed) || parsed.length===0){ setError("هیچ پیشنهادی دریافت نشد."); return; }

      const iranian = parsed.filter(r=>r.type==="ایرانی").slice(0,5);
      const intl    = parsed.filter(r=>r.type!=="ایرانی").slice(0,5);
      const merged  = [...iranian, ...intl];
      merged.sort((a,b)=>(b.urgent?1:0)-(a.urgent?1:0));
      setRecipes(merged);
    }catch(e){
      setError("خطای جاوااسکریپت: "+(e?.message||"نامشخص"));
    } finally {
      setLoading(false);
    }
  }

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <div className="hm-card" style={{background:"linear-gradient(150deg,var(--color-background-primary),var(--color-background-secondary))",border:"0.5px solid var(--color-border-tertiary)",borderRadius:22,padding:"1.2rem",boxShadow:"0 8px 24px rgba(124,58,237,.08)"}}>
      <div style={{marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6,color:"var(--color-text-secondary)"}}><span>⚡ انرژی / حوصله</span><span style={{fontWeight:700,color:eColor}}>{energy} — {eLabel}</span></div>
        <input type="range" min={0} max={100} value={energy} onChange={e=>setEnergy(+e.target.value)} style={{width:"100%",accentColor:eColor,["--accent"]:eColor}}/>
      </div>
      <div style={{marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6,color:"var(--color-text-secondary)"}}><span>⏱ زمان در دسترس</span><span style={{fontWeight:700}}>{maxTime} دقیقه</span></div>
        <input type="range" min={10} max={180} step={5} value={maxTime} onChange={e=>setMaxTime(+e.target.value)} style={{width:"100%",accentColor:"#7c3aed",["--accent"]:"#7c3aed"}}/>
      </div>
      {lowNames.length>0&&<div style={{fontSize:12,color:"#92400e",background:"linear-gradient(135deg,#fff7ed,#ffedd5)",border:"0.5px solid #fed7aa",borderRadius:14,padding:"8px 12px",marginBottom:12}}>⚠️ رو به اتمام: {lowNames.join("، ")}</div>}
      <button className="hm-btn" onClick={go} disabled={loading} style={{width:"100%",padding:"13px",borderRadius:16,border:"none",background:loading?"var(--color-background-secondary)":"linear-gradient(135deg,#a78bfa,#7c3aed,#6d28d9)",color:loading?"var(--color-text-secondary)":"#fff",cursor:loading?"not-allowed":"pointer",fontSize:14,fontWeight:700,boxShadow:loading?"none":"0 10px 26px rgba(124,58,237,.4)"}}>
        {loading?<span style={{display:"inline-flex",alignItems:"center",gap:8}}><span className="hm-spin" style={{display:"inline-block",width:14,height:14,border:"2px solid rgba(255,255,255,.4)",borderTopColor:"#fff",borderRadius:"50%"}}/>در حال پیشنهاد...</span>:"🤖 پیشنهاد هوشمند رسپی (۵ ایرانی + ۵ بین‌المللی)"}
      </button>
    </div>
    {error&&<div style={{background:"#fff1f2",border:"0.5px solid #fda4af",borderRadius:16,padding:"0.85rem 1rem",fontSize:12,color:"#9f1239",animation:"hmFadeUp .3s ease"}}>{error}</div>}
    {!loading&&!asked&&<div className="hm-card" style={{background:"var(--color-background-primary)",border:"1px dashed var(--color-border-secondary)",borderRadius:22,padding:"2.4rem 1rem",textAlign:"center"}}><div style={{fontSize:38,marginBottom:10}} className="hm-fab">👨‍🍳</div><div style={{fontSize:13,color:"var(--color-text-secondary)"}}>فیلترها را تنظیم کن و دکمه بزن</div></div>}
    {loading&&[1,2,3,4].map(i=><div key={i} className="hm-shimmer" style={{borderRadius:18,padding:"1rem",height:96}}/>)}
    {!loading&&recipes.length>0&&<>
      <div style={{fontSize:12,fontWeight:700,color:"var(--color-text-secondary)",marginTop:4}}>🇮🇷 غذاهای ایرانی</div>
      {recipes.filter(r=>r.type==="ایرانی").map((r,i)=><RecipeCard key={"ir"+i} r={r}/>)}
      <div style={{fontSize:12,fontWeight:700,color:"var(--color-text-secondary)",marginTop:10}}>🌍 غذاهای بین‌المللی</div>
      {recipes.filter(r=>r.type!=="ایرانی").map((r,i)=><RecipeCard key={"in"+i} r={r}/>)}
    </>}
  </div>;
}

function RecipeCard({ r }){
  return <div className="hm-card" style={{background:"var(--color-background-primary)",border:`1px solid ${r.urgent?"#fda4af":"var(--color-border-tertiary)"}`,borderRadius:20,padding:"1.1rem",boxShadow:r.urgent?"0 8px 22px rgba(220,38,38,.12)":"0 4px 14px rgba(0,0,0,.04)"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
      <div style={{fontSize:15,fontWeight:700}}>{r.urgent&&"🔴 "}{r.name}</div>
      <span style={{fontSize:11,padding:"3px 10px",borderRadius:20,fontWeight:600,background:r.type==="ایرانی"?"linear-gradient(135deg,#d1fae5,#a7f3d0)":"linear-gradient(135deg,#dbeafe,#bfdbfe)",color:r.type==="ایرانی"?"#166534":"#1e40af"}}>{r.type}</span>
    </div>
    <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:8,lineHeight:1.7}}>{r.desc}</div>
    <div style={{fontSize:11,color:"var(--color-text-tertiary)",marginBottom:10,fontWeight:600}}>⏱ {r.time} دقیقه</div>
    <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
      {r.ingredients_have?.map(ing=><span key={ing} style={{fontSize:11,padding:"3px 8px",borderRadius:20,background:"#f0fdf4",color:"#166534",border:"0.5px solid #86efac",fontWeight:500}}>✓ {ing}</span>)}
      {r.ingredients_missing?.map(ing=><span key={ing} style={{fontSize:11,padding:"3px 8px",borderRadius:20,background:"#fff1f2",color:"#9f1239",border:"0.5px solid #fda4af",fontWeight:500}}>✗ {ing}</span>)}
    </div>
    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{fontSize:12,color:"#7c3aed",textDecoration:"none",fontWeight:700}}>مشاهده در سرآشپز پاپیون ←</a>
  </div>;
}

// ─── main ────────────────────────────────────────────────────────────────────
export default function App(){
  const [stack,setStack]=useState([{page:"home",sec:null,cat:null}]);
  const cur=stack[stack.length-1];
  const {page,sec,cat}=cur;
  function go(p,s=null,c=null){ setStack(h=>[...h,{page:p,sec:s,cat:c}]); }
  function back(){ setStack(h=>h.length>1?h.slice(0,-1):h); }

  const [confirmDlg, setConfirmDlg] = useState(null);
  const [askDlg,     setAskDlg]     = useState(null);
  const [askDays,    setAskDays]    = useState("");

  const [fCats, setFCats] = useState(()=>ls("fCats", DEF_FOOD));
  const [fStk,  setFStk]  = useState(()=>ls("fStk",  makeStock(DEF_FOOD)));
  const [fPri,  setFPri]  = useState(()=>ls("fPri",  makePri(DEF_FOOD)));
  const [hCats, setHCats] = useState(()=>ls("hCats", DEF_HYG));
  const [hStk,  setHStk]  = useState(()=>ls("hStk",  makeStock(DEF_HYG)));
  const [hPri,  setHPri]  = useState(()=>ls("hPri",  makePri(DEF_HYG)));
  const [uSec,  setUSec]  = useState(()=>ls("uSec",  {}));
  const [cust,  setCust]  = useState(()=>ls("cust",  []));
  const [con,   setCon]   = useState(()=>ls("con",   {}));

  function upd(key,setter,fn){ setter(p=>{ const nv=fn(p); lsw(key,nv); return nv; }); }

  // Only the buy -> empty span is a real consumption cycle. recordBuy used to also
  // push a second "cycle" measured from the previous buy to this buy, which double-counts
  // the same period (plus however many days the item sat empty before being repurchased)
  // and skews avgCycle upward. recordBuy now just resets the buy timestamp.
  function recordBuy(item){
    upd("con",setCon,p=>{
      const e=p[item]||{cycles:[],lastBuy:null,lastEmpty:null};
      return {...p,[item]:{...e,lastBuy:Date.now(),lastEmpty:null}};
    });
  }

  function recordEmpty(item){
    setCon(prevCon => {
      const e = prevCon[item] || { cycles:[], lastBuy:null, lastEmpty:null };
      const now = Date.now();
      const diff = e.lastBuy ? Math.round((now - e.lastBuy)/86400000) : null;
      const newCycle = (diff && diff>=1 && diff<=365) ? diff : null;
      const nc = newCycle ? [...e.cycles.slice(-9), newCycle] : e.cycles;
      const nv = { ...prevCon, [item]: { ...e, cycles:nc, lastEmpty:now } };
      lsw("con", nv);
      if(nc.length===0 && !e.lastBuy){
        setAskDays("");
        setAskDlg(item);
      }
      return nv;
    });
  }

  function submitCycle(item, days){
    const now=Date.now();
    upd("con",setCon,p=>({
      ...p,[item]:{ cycles:[days], lastBuy:now-days*86400000, lastEmpty:now }
    }));
    setAskDlg(null);
  }

  function avgCycle(item){
    const e=con[item];
    if(!e) return null;
    const v=e.cycles.filter(c=>c>=1&&c<=365);
    if(!v.length) return null;
    return Math.round(v.reduce((a,b)=>a+b,0)/v.length);
  }
  function elapsed(item){
    const e=con[item];
    if(!e) return null;
    const ref=e.lastBuy||e.lastEmpty;
    if(!ref) return null;
    return Math.round((Date.now()-ref)/86400000);
  }
  function getLow(){
    const r=[];
    function chk(item,c,inStock,pri,type){
      if(!inStock) return;
      const avg=avgCycle(item), el=elapsed(item);
      if(avg&&el!=null&&el>=avg*0.7){
        const rem=Math.max(0,avg-el);
        const finish=new Date((con[item].lastBuy||con[item].lastEmpty)+avg*86400000);
        r.push({item,cat:c,avg,el,rem,priority:pri||"none",type,finish,conf:con[item].cycles.length});
      }
    }
    Object.entries(fCats).forEach(([c,items])=>items.forEach(i=>chk(i,c,fStk[i],fPri[i],"food")));
    Object.entries(hCats).forEach(([c,items])=>items.forEach(i=>chk(i,c,hStk[i],hPri[i],"hyg")));
    Object.keys(uSec).forEach(s=>uSec[s].items.forEach(it=>chk(it.name,s,it.inStock,it.priority,"user")));
    return r.sort((a,b)=>a.rem-b.rem);
  }

  function toggleFood(item){
    const wasOn=fStk[item];
    upd("fStk",setFStk,p=>({...p,[item]:!p[item]}));
    if(wasOn) recordEmpty(item); else recordBuy(item);
  }
  function toggleHyg(item){
    const wasOn=hStk[item];
    upd("hStk",setHStk,p=>({...p,[item]:!p[item]}));
    if(wasOn) recordEmpty(item); else recordBuy(item);
  }
  function toggleUser(s,name){
    const wasOn=uSec[s].items.find(i=>i.name===name)?.inStock;
    upd("uSec",setUSec,p=>({...p,[s]:{items:p[s].items.map(i=>i.name===name?{...i,inStock:!i.inStock}:i)}}));
    if(wasOn) recordEmpty(name); else recordBuy(name);
  }

  function buyItem(item, type, typeSec){
    if(type==="food")  upd("fStk",setFStk,p=>({...p,[item]:true}));
    if(type==="hyg")   upd("hStk",setHStk,p=>({...p,[item]:true}));
    if(type==="user")  upd("uSec",setUSec,p=>({...p,[typeSec]:{items:p[typeSec].items.map(i=>i.name===item?{...i,inStock:true}:i)}}));
    if(type==="cust")  upd("cust",setCust,p=>p.map(c=>c.name===item?{...c,inStock:true}:c));
    recordBuy(item);
  }

  const [newByCat,setNewByCat]=useState({});
  const [newFC,setNewFC]=useState(""); const [newHC,setNewHC]=useState("");
  function addFI(c){ const v=(newByCat[c]||"").trim(); if(!v)return; upd("fCats",setFCats,p=>({...p,[c]:[...(p[c]||[]),v]})); upd("fStk",setFStk,p=>({...p,[v]:true})); upd("fPri",setFPri,p=>({...p,[v]:"none"})); setNewByCat(p=>({...p,[c]:""})); }
  function addHI(c){ const v=(newByCat[c]||"").trim(); if(!v)return; upd("hCats",setHCats,p=>({...p,[c]:[...(p[c]||[]),v]})); upd("hStk",setHStk,p=>({...p,[v]:true})); upd("hPri",setHPri,p=>({...p,[v]:"none"})); setNewByCat(p=>({...p,[c]:""})); }
  function delFI(c,item){ setConfirmDlg({item,cb:()=>upd("fCats",setFCats,p=>({...p,[c]:p[c].filter(i=>i!==item)}))}); }
  function delHI(c,item){ setConfirmDlg({item,cb:()=>upd("hCats",setHCats,p=>({...p,[c]:p[c].filter(i=>i!==item)}))}); }
  function delFC(c){ setConfirmDlg({item:`دسته «${c}»`,cb:()=>{ upd("fCats",setFCats,p=>{const n={...p};delete n[c];return n;}); back(); }}); }
  function delHC(c){ setConfirmDlg({item:`دسته «${c}»`,cb:()=>{ upd("hCats",setHCats,p=>{const n={...p};delete n[c];return n;}); back(); }}); }
  function addFC(){ const v=newFC.trim(); if(!v||fCats[v])return; upd("fCats",setFCats,p=>({...p,[v]:[]})); setNewFC(""); back(); }
  function addHC(){ const v=newHC.trim(); if(!v||hCats[v])return; upd("hCats",setHCats,p=>({...p,[v]:[]})); setNewHC(""); back(); }

  const [newSecN,setNewSecN]=useState(""); const [newSecI,setNewSecI]=useState("");
  function addUS(){ const v=newSecN.trim(); if(!v||uSec[v])return; upd("uSec",setUSec,p=>({...p,[v]:{items:[]}})); setNewSecN(""); back(); }
  function delUS(s){ setConfirmDlg({item:`بخش «${s}»`,cb:()=>{ upd("uSec",setUSec,p=>{const n={...p};delete n[s];return n;}); setStack([{page:"home",sec:null,cat:null}]); }}); }
  function addUI(s){ const v=newSecI.trim(); if(!v)return; upd("uSec",setUSec,p=>({...p,[s]:{items:[...p[s].items,{name:v,inStock:true,priority:"none"}]}})); setNewSecI(""); }
  function delUI(s,name){ setConfirmDlg({item:name,cb:()=>upd("uSec",setUSec,p=>({...p,[s]:{items:p[s].items.filter(i=>i.name!==name)}}))}); }
  function setPriU(s,name,pr){ upd("uSec",setUSec,p=>({...p,[s]:{items:p[s].items.map(i=>i.name===name?{...i,priority:pr}:i)}})); }

  const [newC,setNewC]=useState(""); const [newCC,setNewCC]=useState("");
  function addC(){ const v=newC.trim(); if(!v)return; upd("cust",setCust,p=>[...p,{name:v,cat:newCC||"سایر",inStock:true,priority:"none"}]); setNewC(""); setNewCC(""); }
  function togC(name){ upd("cust",setCust,p=>p.map(c=>c.name===name?{...c,inStock:!c.inStock}:c)); }
  function delC(name){ setConfirmDlg({item:name,cb:()=>upd("cust",setCust,p=>p.filter(c=>c.name!==name))}); }

  const allInStock=Object.keys(fStk).filter(k=>fStk[k]);
  const outFood=Object.entries(fCats).flatMap(([c,items])=>items.filter(i=>!fStk[i]).map(i=>({item:i,cat:c,priority:fPri[i]||"none",type:"food",typeSec:null})));
  const outHyg=Object.entries(hCats).flatMap(([c,items])=>items.filter(i=>!hStk[i]).map(i=>({item:i,cat:c,priority:hPri[i]||"none",type:"hyg",typeSec:null})));
  const outUser=Object.keys(uSec).flatMap(s=>uSec[s].items.filter(i=>!i.inStock).map(i=>({item:i.name,cat:s,priority:i.priority||"none",type:"user",typeSec:s})));
  const outCust=cust.filter(c=>!c.inStock).map(c=>({item:c.name,cat:c.cat,priority:c.priority||"none",type:"cust",typeSec:null}));
  const allOut=[...outFood,...outHyg,...outUser,...outCust].sort((a,b)=>PRIO_ORDER.indexOf(a.priority)-PRIO_ORDER.indexOf(b.priority));
  const lowItems=getLow();
  const totalOut=allOut.length;

  // styles
  const W={fontFamily:"Vazirmatn,Tahoma,Arial,sans-serif",minHeight:"100vh",background:"linear-gradient(170deg,var(--color-background-tertiary),var(--color-background-secondary))",paddingBottom:30,maxWidth:430,margin:"0 auto",position:"relative"};
  const HDR={background:"var(--color-background-primary)",borderBottom:"0.5px solid var(--color-border-tertiary)",padding:"0.85rem 1.1rem",position:"sticky",top:0,zIndex:50,display:"flex",alignItems:"center",gap:10,backdropFilter:"blur(10px)",boxShadow:"0 2px 12px rgba(0,0,0,.04)"};
  const BODY={padding:"1.1rem"};
  const GRID={display:"grid",gridTemplateColumns:"1fr 1fr",gap:14};
  const ROW={display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:16,marginBottom:10,boxShadow:"0 2px 8px rgba(0,0,0,.03)"};
  const BTN_BACK={background:"var(--color-background-secondary)",border:"none",cursor:"pointer",fontSize:18,padding:"6px 10px",borderRadius:12,color:"var(--color-text-primary)",lineHeight:1,transition:"transform .15s"};

  function Hdr({emoji,title,onBack,extra}){
    return <div style={HDR}>
      <button className="hm-btn" style={BTN_BACK} onClick={onBack}>←</button>
      {emoji&&<span style={{fontSize:21}}>{emoji}</span>}
      <span style={{fontSize:16,fontWeight:700,flex:1}}>{title}</span>
      {extra}
    </div>;
  }

  function AddRow({val,onChange,onAdd,placeholder,grad}){
    return <div style={{display:"flex",gap:8,marginTop:14}}>
      <input className="hm-input" value={val} onChange={e=>onChange(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onAdd()} placeholder={placeholder} style={{flex:1,padding:"11px 14px",borderRadius:14,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:13}}/>
      <button className="hm-btn" onClick={onAdd} style={{padding:"11px 20px",borderRadius:14,border:"none",background:grad||"linear-gradient(135deg,#a78bfa,#7c3aed)",cursor:"pointer",fontSize:15,color:"#fff",fontWeight:700,boxShadow:"0 6px 16px rgba(124,58,237,.25)"}}>+</button>
    </div>;
  }

  function Tile(c){
    const badge = c.id==="out"?totalOut : c.id==="low"?lowItems.length : (c.badge||0);
    return <div key={c.id} className="hm-card" onClick={()=>{
        if(c.id==="food")    go("cats","food");
        else if(c.id==="hyg")     go("cats","hyg");
        else if(c.id==="out")     go("out");
        else if(c.id==="low")     go("low");
        else if(c.id==="recipes") go("recipes");
        else if(c.id==="custom")  go("custom");
        else if(c.id==="sync")    go("sync");
        else if(c.id==="newsec")  go("newsec");
        else if(c.id.startsWith("us:")) go("usitems",c.id.slice(3));
      }} style={{background:c.grad,borderRadius:20,padding:"1.4rem 1rem",display:"flex",flexDirection:"column",alignItems:"center",gap:8,cursor:"pointer",textAlign:"center",position:"relative",boxShadow:"0 10px 24px -8px rgba(0,0,0,.35)",overflow:"hidden"}}>
      <div style={{position:"absolute",top:-30,right:-30,width:90,height:90,borderRadius:"50%",background:"rgba(255,255,255,.15)"}}/>
      {badge>0&&<div className="hm-pulse" style={{position:"absolute",top:10,left:10,background:"#fff",color:"#dc2626",borderRadius:20,fontSize:11,padding:"3px 8px",fontWeight:800,boxShadow:"0 2px 8px rgba(0,0,0,.2)"}}>{badge}</div>}
      <div className="hm-iconwrap" style={{fontSize:38,filter:"drop-shadow(0 4px 6px rgba(0,0,0,.2))"}}>{c.emoji}</div>
      <div style={{fontSize:14,fontWeight:800,color:"#fff"}}>{c.label}</div>
      <div style={{fontSize:11,color:"rgba(255,255,255,.85)",fontWeight:500}}>{c.desc}</div>
    </div>;
  }

  // ── RENDER ──────────────────────────────────────────────────────────────────
  return <div className="hm-root">
    <style>{GLOBAL_CSS}</style>
    <div style={W} dir="rtl">

      {confirmDlg && <ConfirmDlg item={confirmDlg.item} onOk={()=>{confirmDlg.cb();setConfirmDlg(null);}} onNo={()=>setConfirmDlg(null)}/>}
      {askDlg && (
        <Modal>
          <div dir="rtl" style={modalCard()}>
            <div style={{fontSize:17,fontWeight:700,marginBottom:8}}>⏱ چرخه مصرف</div>
            <div style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:16,lineHeight:1.7}}>
              <b>«{askDlg}»</b> تمام شد. معمولاً هر چند روز یه‌بار تموم می‌شه؟
            </div>
            <input
              className="hm-input"
              type="number" min="1" max="365"
              value={askDays}
              onChange={e => setAskDays(e.target.value)}
              onKeyDown={e => {
                if(e.key==="Enter"){
                  const d=parseInt(askDays,10);
                  if(!isNaN(d)&&d>=1&&d<=365){ submitCycle(askDlg,d); }
                }
              }}
              placeholder="تعداد روز — مثلاً 7"
              style={{width:"100%",padding:"12px 14px",borderRadius:14,border:"1.5px solid #86efac",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:16,marginBottom:18,boxSizing:"border-box",textAlign:"center",fontWeight:700}}
            />
            <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
              <button className="hm-btn" onClick={()=>setAskDlg(null)} style={{padding:"9px 18px",borderRadius:14,border:"none",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13,fontWeight:600}}>بعداً</button>
              <button
                className="hm-btn"
                type="button"
                onClick={(e)=>{
                  e.preventDefault(); e.stopPropagation();
                  const d=parseInt(askDays,10);
                  if(!isNaN(d)&&d>=1&&d<=365){ submitCycle(askDlg,d); }
                }}
                style={{padding:"9px 22px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#34d399,#16a34a)",cursor:"pointer",fontSize:14,color:"#fff",fontWeight:700,boxShadow:"0 6px 16px rgba(22,163,74,.35)"}}>
                ثبت
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── HOME ── */}
      {page==="home"&&<>
        <div style={{...HDR,justifyContent:"center",background:"linear-gradient(135deg,#7c3aed,#a78bfa,#7c3aed)",backgroundSize:"200% 200%",animation:"hmGrad 8s ease infinite"}}>
          <span style={{fontSize:22}}>🏠</span><span style={{fontSize:19,fontWeight:800,color:"#fff",letterSpacing:.3}}>مدیریت خانه</span>
        </div>
        <div style={BODY}><div style={GRID}>
          {[...TILES, ...Object.keys(uSec).map(s=>({id:"us:"+s,label:s,emoji:CAT_ICON[s]||"📦",grad:"linear-gradient(135deg,#c4b5fd,#6d28d9)",desc:`${uSec[s].items.length} قلم`}))]
            .map((c,idx)=> <div key={c.id} style={{animationDelay:`${idx*40}ms`}}>{Tile(c)}</div>)}
        </div></div>
      </>}

      {/* ── CATEGORIES ── */}
      {page==="cats"&&<>
        <Hdr emoji={sec==="food"?"🥗":"🧴"} title={sec==="food"?"مواد غذایی":"بهداشتی"} onBack={back}/>
        <div style={BODY}><div style={GRID}>
          {Object.entries(sec==="food"?fCats:hCats).map(([c,items],idx)=>{
            const stk=sec==="food"?fStk:hStk;
            const ins=items.filter(i=>stk[i]).length;
            const pct = items.length ? Math.round(ins/items.length*100) : 0;
            return <div key={c} className="hm-card" onClick={()=>go("items",sec,c)} style={{animationDelay:`${idx*40}ms`,background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:20,padding:"1.3rem 1rem",display:"flex",flexDirection:"column",alignItems:"center",gap:8,cursor:"pointer",textAlign:"center",boxShadow:"0 4px 14px rgba(0,0,0,.04)"}}>
              <div className="hm-iconwrap" style={{fontSize:34}}>{CAT_ICON[c]||"📦"}</div>
              <div style={{fontSize:13,fontWeight:700}}>{c}</div>
              <div style={{width:"100%",height:5,background:"var(--color-background-secondary)",borderRadius:6,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${pct}%`,background:sec==="food"?"linear-gradient(90deg,#34d399,#059669)":"linear-gradient(90deg,#60a5fa,#2563eb)",borderRadius:6,transition:"width .4s ease"}}/>
              </div>
              <div style={{fontSize:11,color:"var(--color-text-tertiary)",fontWeight:600}}>{ins}/{items.length} موجود</div>
            </div>;
          })}
          <div onClick={()=>go("addcat",sec)} className="hm-card" style={{borderRadius:20,padding:"1.3rem 1rem",border:"2px dashed var(--color-border-secondary)",background:"transparent",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,cursor:"pointer",minHeight:120}}>
            <div style={{fontSize:26}}>➕</div>
            <div style={{fontSize:12,color:"var(--color-text-secondary)",fontWeight:600}}>دسته جدید</div>
          </div>
        </div></div>
      </>}

      {/* ── ITEMS ── */}
      {page==="items"&&(()=>{
        const isF=sec==="food";
        const items=(isF?fCats:hCats)[cat]||[];
        const stk=isF?fStk:hStk; const pri=isF?fPri:hPri;
        const clr=isF?{text:"#059669",grad:"linear-gradient(135deg,#34d399,#059669)"}:{text:"#2563eb",grad:"linear-gradient(135deg,#60a5fa,#2563eb)"};
        return <>
          <Hdr emoji={CAT_ICON[cat]||"📦"} title={cat} onBack={back}
            extra={<button className="hm-btn" onClick={()=>isF?delFC(cat):delHC(cat)} style={{background:"#fff1f2",border:"none",cursor:"pointer",fontSize:15,color:"#ef4444",borderRadius:10,padding:"6px 9px"}}>🗑</button>}/>
          <div style={BODY}>
            {items.map((item,idx)=><div key={item} className="hm-row" style={{...ROW,animationDelay:`${idx*30}ms`}}>
              <span style={{fontSize:22}}>{ITEM_ICON[item]||"•"}</span>
              <input className="hm-checkbox" type="checkbox" checked={!!stk[item]} onChange={()=>isF?toggleFood(item):toggleHyg(item)} style={{accentColor:clr.text,background:stk[item]?clr.grad:"transparent",borderColor:stk[item]?"transparent":undefined}}/>
              <span style={{flex:1,fontSize:14,color:stk[item]?clr.text:"var(--color-text-secondary)",fontWeight:stk[item]?700:400}}>{item}</span>
              <PriPicker cur={pri[item]||"none"} onChange={pr=>isF?upd("fPri",setFPri,p=>({...p,[item]:pr})):upd("hPri",setHPri,p=>({...p,[item]:pr}))}/>
              <button className="hm-btn" onClick={()=>isF?delFI(cat,item):delHI(cat,item)} style={{background:"none",border:"none",cursor:"pointer",color:"#ef4444",fontSize:16,opacity:.6}}>✕</button>
            </div>)}
            <AddRow val={newByCat[cat]||""} onChange={v=>setNewByCat(p=>({...p,[cat]:v}))} onAdd={()=>isF?addFI(cat):addHI(cat)} placeholder="+ افزودن..." grad={clr.grad}/>
          </div>
        </>;
      })()}

      {/* ── ADD CAT ── */}
      {page==="addcat"&&<>
        <Hdr title="دسته جدید" onBack={back}/>
        <div style={BODY}>
          <div style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:14,fontWeight:500}}>نام دسته‌بندی جدید:</div>
          <div style={{display:"flex",gap:8}}>
            <input className="hm-input" value={sec==="food"?newFC:newHC} onChange={e=>sec==="food"?setNewFC(e.target.value):setNewHC(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(sec==="food"?addFC():addHC())} placeholder="مثلاً: آجیل، نوشیدنی..." style={{flex:1,padding:"12px 14px",borderRadius:14,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:13}}/>
            <button className="hm-btn" onClick={sec==="food"?addFC:addHC} style={{padding:"12px 22px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#60a5fa,#2563eb)",cursor:"pointer",fontSize:13,color:"#fff",fontWeight:700,boxShadow:"0 6px 16px rgba(37,99,235,.3)"}}>ایجاد</button>
          </div>
        </div>
      </>}

      {/* ── USER SECTION ITEMS ── */}
      {page==="usitems"&&(()=>{
        const section=uSec[sec];
        if(!section){back();return null;}
        return <>
          <Hdr emoji={CAT_ICON[sec]||"📦"} title={sec} onBack={back}
            extra={<button className="hm-btn" onClick={()=>delUS(sec)} style={{background:"#fff1f2",border:"none",cursor:"pointer",fontSize:15,color:"#ef4444",borderRadius:10,padding:"6px 9px"}}>🗑</button>}/>
          <div style={BODY}>
            {section.items.map((item,idx)=><div key={item.name} className="hm-row" style={{...ROW,animationDelay:`${idx*30}ms`}}>
              <span style={{fontSize:22}}>{ITEM_ICON[item.name]||"📦"}</span>
              <input className="hm-checkbox" type="checkbox" checked={item.inStock} onChange={()=>toggleUser(sec,item.name)} style={{accentColor:"#6d28d9"}}/>
              <span style={{flex:1,fontSize:14,color:item.inStock?"#6d28d9":"var(--color-text-secondary)",fontWeight:item.inStock?700:400}}>{item.name}</span>
              <PriPicker cur={item.priority||"none"} onChange={pr=>setPriU(sec,item.name,pr)}/>
              <button className="hm-btn" onClick={()=>delUI(sec,item.name)} style={{background:"none",border:"none",cursor:"pointer",color:"#ef4444",fontSize:16,opacity:.6}}>✕</button>
            </div>)}
            <AddRow val={newSecI} onChange={setNewSecI} onAdd={()=>addUI(sec)} placeholder={`+ افزودن به ${sec}...`} grad="linear-gradient(135deg,#c4b5fd,#6d28d9)"/>
          </div>
        </>;
      })()}

      {/* ── NEW SECTION ── */}
      {page==="newsec"&&<>
        <Hdr title="بخش جدید" onBack={back}/>
        <div style={BODY}>
          <div style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:14,fontWeight:500}}>نام بخش جدید (مثلاً: پوشاک، ابزار، دارو):</div>
          <div style={{display:"flex",gap:8}}>
            <input className="hm-input" value={newSecN} onChange={e=>setNewSecN(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addUS()} placeholder="نام بخش..." style={{flex:1,padding:"12px 14px",borderRadius:14,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:13}}/>
            <button className="hm-btn" onClick={addUS} style={{padding:"12px 22px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#c4b5fd,#6d28d9)",cursor:"pointer",fontSize:13,color:"#fff",fontWeight:700,boxShadow:"0 6px 16px rgba(109,40,217,.3)"}}>ایجاد</button>
          </div>
          {Object.keys(uSec).length>0&&<>
            <div style={{fontSize:13,fontWeight:700,marginTop:24,marginBottom:12}}>بخش‌های موجود:</div>
            {Object.keys(uSec).map(s=><div key={s} onClick={()=>go("usitems",s)} className="hm-row" style={{...ROW,cursor:"pointer"}}>
              <span style={{fontSize:20}}>{CAT_ICON[s]||"📦"}</span>
              <span style={{flex:1,fontSize:14,fontWeight:700}}>{s}</span>
              <span style={{fontSize:12,color:"var(--color-text-tertiary)",fontWeight:600}}>{uSec[s].items.length} قلم ←</span>
            </div>)}
          </>}
        </div>
      </>}

      {/* ── OUT OF STOCK ── */}
      {page==="out"&&<>
        <Hdr emoji="🛒" title={`ناموجود (${allOut.length})`} onBack={back}/>
        <div style={BODY}>
          {!allOut.length
            ? <div style={{textAlign:"center",padding:"3.5rem 0"}}><div style={{fontSize:46}} className="hm-fab">✅</div><div style={{fontSize:14,color:"var(--color-text-secondary)",marginTop:12,fontWeight:600}}>همه اقلام موجود هستند</div></div>
            : allOut.map(({item,cat:c,priority,type,typeSec},idx)=><div key={item} className="hm-row" style={{...ROW,flexWrap:"wrap",animationDelay:`${idx*30}ms`}}>
                <span style={{fontSize:20}}>{ITEM_ICON[item]||"•"}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:700}}>{item}</div>
                  <div style={{fontSize:11,color:"var(--color-text-tertiary)"}}>{c}</div>
                </div>
                <span style={{fontSize:14}}>{PRIO[priority||"none"].icon}</span>
                <button className="hm-btn" onClick={()=>buyItem(item,type,typeSec)} style={{padding:"7px 14px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#34d399,#059669)",cursor:"pointer",fontSize:12,color:"#fff",fontWeight:700,whiteSpace:"nowrap",boxShadow:"0 4px 12px rgba(5,150,105,.3)"}}>✓ خریدم</button>
              </div>)
          }
        </div>
      </>}

      {/* ── LOW STOCK ── */}
      {page==="low"&&<>
        <Hdr emoji="⚠️" title={`رو به اتمام (${lowItems.length})`} onBack={back}/>
        <div style={BODY}>
          {!lowItems.length
            ? <div style={{textAlign:"center",padding:"3.5rem 0"}}><div style={{fontSize:46}} className="hm-fab">✅</div><div style={{fontSize:14,color:"var(--color-text-secondary)",marginTop:12,fontWeight:600}}>هیچ قلمی رو به اتمام نیست</div></div>
            : lowItems.map(({item,cat:c,avg,el,rem,finish,conf,type},idx)=>{
                const pct=Math.min(100,Math.round(el/avg*100));
                const bc=rem===0?"#ef4444":rem<=2?"#f97316":"#eab308";
                const confLabel=conf>=5?"دقیق":conf>=3?"متوسط":"تخمینی";
                const confColor=conf>=5?"#16a34a":conf>=3?"#ca8a04":"#9ca3af";
                const fd=finish?`${finish.getFullYear()}/${String(finish.getMonth()+1).padStart(2,"0")}/${String(finish.getDate()).padStart(2,"0")}`:"";
                const typeSec = type==="user" ? c : null;
                return <div key={item} className="hm-card" style={{animationDelay:`${idx*30}ms`,background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:18,padding:"14px 16px",marginBottom:12,boxShadow:"0 4px 14px rgba(0,0,0,.04)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                    <span style={{fontSize:24}}>{ITEM_ICON[item]||"•"}</span>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:14,fontWeight:700}}>{item}</span>
                        <span style={{fontSize:10,padding:"2px 8px",borderRadius:10,background:"var(--color-background-secondary)",color:confColor,fontWeight:700}}>{confLabel}</span>
                      </div>
                      <div style={{fontSize:11,color:"var(--color-text-tertiary)"}}>{c}</div>
                    </div>
                    <button className="hm-btn" onClick={()=>buyItem(item,type,typeSec)} style={{padding:"7px 14px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#34d399,#059669)",cursor:"pointer",fontSize:12,color:"#fff",fontWeight:700,whiteSpace:"nowrap",boxShadow:"0 4px 12px rgba(5,150,105,.3)"}}>🛍 خریدم</button>
                  </div>
                  <div style={{height:7,background:"var(--color-background-secondary)",borderRadius:6,overflow:"hidden",marginBottom:6}}>
                    <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${bc}aa,${bc})`,borderRadius:6,transition:"width .5s cubic-bezier(.22,1,.36,1)"}}/>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:11}}>
                    <span style={{color:"var(--color-text-tertiary)",fontWeight:600}}>{el} از {avg} روز ({conf} چرخه)</span>
                    <span style={{color:bc,fontWeight:800}}>{rem===0?"امروز تموم می‌شه":`${rem} روز مانده`}</span>
                  </div>
                  {fd&&<div style={{fontSize:11,color:"var(--color-text-tertiary)",marginTop:5,fontWeight:500}}>📅 تاریخ تخمینی اتمام: {fd}</div>}
                </div>;
              })
          }
          <div style={{background:"linear-gradient(135deg,var(--color-background-secondary),var(--color-background-primary))",borderRadius:18,padding:"1.1rem",marginTop:10,border:"0.5px solid var(--color-border-tertiary)"}}>
            <div style={{fontSize:12,color:"var(--color-text-secondary)",lineHeight:1.8}}>💡 هر بار که ماده‌ای تمام می‌شه و دوباره می‌خری، سیستم چرخه مصرفت رو یاد می‌گیره و پیش‌بینی دقیق‌تری می‌ده.</div>
          </div>
        </div>
      </>}

      {/* ── RECIPES ── */}
      {page==="recipes"&&<>
        <Hdr emoji="👨‍🍳" title="پیشنهاد رسپی" onBack={back}/>
        <div style={BODY}><RecipesTab allInStock={allInStock} lowItems={lowItems}/></div>
      </>}

      {/* ── CUSTOM ── */}
      {page==="custom"&&<>
        <Hdr emoji="📝" title="یادداشت" onBack={back}/>
        <div style={BODY}>
          <AddRow val={newC} onChange={setNewC} onAdd={addC} placeholder="افزودن یادداشت..." grad="linear-gradient(135deg,#fde047,#ca8a04)"/>
          <div style={{marginTop:14}}>
            {cust.map((c,idx)=><div key={c.name} className="hm-row" style={{...ROW,animationDelay:`${idx*30}ms`}}>
              <span style={{fontSize:20}}>📌</span>
              <input className="hm-checkbox" type="checkbox" checked={c.inStock} onChange={()=>togC(c.name)} style={{accentColor:"#854d0e"}}/>
              <span style={{flex:1,fontSize:14,color:c.inStock?"#854d0e":"var(--color-text-secondary)",fontWeight:c.inStock?700:400}}>{c.name}</span>
              <button className="hm-btn" onClick={()=>delC(c.name)} style={{background:"none",border:"none",cursor:"pointer",color:"#ef4444",fontSize:16,opacity:.6}}>✕</button>
            </div>)}
          </div>
        </div>
      </>}

      {/* ── SYNC ── */}
      {page==="sync"&&<>
        <Hdr emoji="🔗" title="همگام‌سازی" onBack={back}/>
        <div style={BODY}>
          <div className="hm-grad-anim" style={{background:"linear-gradient(120deg,#22d3ee,#0ea5e9,#2563eb,#0ea5e9)",borderRadius:22,padding:"1.8rem",textAlign:"center",marginBottom:18,boxShadow:"0 14px 30px -10px rgba(14,165,233,.5)"}}>
            <div style={{fontSize:13,color:"rgba(255,255,255,.9)",marginBottom:10,fontWeight:600}}>کد اشتراک خانوار شما</div>
            <div style={{fontSize:30,fontWeight:800,letterSpacing:9,color:"#fff",fontFamily:"monospace",textShadow:"0 2px 8px rgba(0,0,0,.2)"}}>{SHARE_CODE}</div>
          </div>
          <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:18,padding:"1.2rem",boxShadow:"0 4px 14px rgba(0,0,0,.04)"}}>
            <div style={{fontSize:13,fontWeight:700,marginBottom:12}}>اتصال به خانوار دیگر</div>
            <div style={{display:"flex",gap:8}}>
              <input className="hm-input" placeholder="کد خانوار..." style={{flex:1,padding:"11px 14px",borderRadius:14,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:13}}/>
              <button className="hm-btn" style={{padding:"11px 20px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#22d3ee,#0369a1)",cursor:"pointer",fontSize:13,color:"#fff",fontWeight:700}}>اتصال</button>
            </div>
          </div>
        </div>
      </>}

    </div>
  </div>;
}
