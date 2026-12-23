(() => {
"use strict";
const START = new Date(2026,11,24,12,0,0), DAYS = 90, KEY = "roteen90_safia_v1";
const quotes = [
"لا تنتظري الحماس، ابدئي وسيأتيك في الطريق.",
"الانضباط أن تفعلي ما ينفعك ولو لم تكوني راغبة.",
"كل يوم فرصة جديدة للنمو.",
"لا تجعلي تعثر يوم يسرق منك بقية الرحلة.",
"ازرعي اليوم عادة، واحصدي غداً شخصية.",
"أعمال صغيرة بإخلاص، تصنع أثراً عظيماً.",
"ليس المطلوب أن تكوني مثالية، بل أن تعودي وتواصلي.",
"الثبات لا يعني ألا تتعثري؛ بل ألا تجعلي التعثر نهاية الطريق.",
"ساعة صادقة خير من يوم مزدحم بلا تركيز.",
"ما تبنينه بهدوء اليوم سيصبح قوتك غداً.",
"ابدئي بما تستطيعين، وباركي الخطوة الصغيرة.",
"احفظي وقتك؛ فهو وعاء عمرك.",
"كل مرة تختارين فيها النافع، تقوين إرادتك."
];
const $ = s => document.querySelector(s);
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseDate = s => {const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d,12)};
const dayIndex = d => Math.floor((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(START.getFullYear(),START.getMonth(),START.getDate()))/86400000);
const fmt = d => new Intl.DateTimeFormat("ar-LY",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(d);
const emptyData = () => ({days:{},weeks:{},months:{},notes:{},exceptions:{},quoteOffset:0});
let data = load(), activeView="home", installPrompt=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||emptyData()}catch{return emptyData()}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderHomeStats()}
function today(){const n=dayIndex(new Date());return Math.max(0,Math.min(89,n))}
function getDay(i){const d=new Date(START);d.setDate(d.getDate()+i);return d}
function record(i){const k=dateKey(getDay(i));return data.days[k]||(data.days[k]={morning:false,focus:false,hobby:false,subtasks:{adhkar:false,body:false,mind:false}})}
function quoteFor(i){return quotes[(i+data.quoteOffset)%quotes.length]}
function showToast(s){const t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function currentQuote(){return quoteFor(today())}
function dayDone(i){const r=record(i);return r.morning&&r.focus&&r.hobby}
function totalCompleted(){let n=0;for(let i=0;i<DAYS;i++)if(dayDone(i))n++;return n}
function rate(){let c=0;for(let i=0;i<DAYS;i++){const r=record(i);c+=Number(r.morning)+Number(r.focus)+Number(r.hobby)}return Math.round(c/(DAYS*3)*100)}
function renderHomeStats(){const i=today(),r=record(i),d=getDay(i);$("#dayNumber").textContent=i+1;$("#todayDate").textContent=fmt(d);$("#daysDone").textContent=totalCompleted();$("#overallRate").textContent=rate()+"%";$("#dailyQuote").textContent=currentQuote();$("#dailyCounter").textContent=[r.morning,r.focus,r.hobby].filter(Boolean).length+" / 3";$("#welcomeTitle").textContent=i===0?"رحلتك تبدأ اليوم":`أهلاً بك في اليوم ${i+1}`;document.querySelectorAll(".habit-card").forEach(el=>{const done=!!r[el.dataset.habit];el.classList.toggle("done",done);el.querySelector(".check-btn").setAttribute("aria-pressed",String(done))});document.querySelectorAll("[data-subtask]").forEach(el=>el.checked=!!r.subtasks[el.dataset.subtask]);}
function toggleHabit(key){const r=record(today());r[key]=!r[key];save();renderHomeStats();showToast(r[key]?"أحسنتِ، خطوة أخرى نحو الثبات 🌱":"تم تحديث إنجاز اليوم");}
document.querySelectorAll(".habit-card").forEach(el=>el.querySelector(".check-btn").addEventListener("click",()=>toggleHabit(el.dataset.habit)));
document.querySelectorAll("[data-subtask]").forEach(el=>el.addEventListener("change",()=>{record(today()).subtasks[el.dataset.subtask]=el.checked;save()}));
$("#subtasksToggle").addEventListener("click",()=>{$("#morningSubtasks").hidden=!$("#morningSubtasks").hidden});
$("#quickNote").value=data.notes[dateKey(getDay(today()))]||"";
$("#quickNote").addEventListener("input",e=>{data.notes[dateKey(getDay(today()))]=e.target.value;save();$("#noteSaveHint").textContent="حُفظت الملاحظة ✓"});
$("#quoteBtn").addEventListener("click",()=>{data.quoteOffset++;save();$("#dailyQuote").textContent=currentQuote();showToast("رسالة جديدة لقلبك ✨")});
$("#settingsBtn").addEventListener("click",()=>$("#settingsDialog").showModal());
$("#exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});download(blob,"roteen90-backup.json");showToast("تم تجهيز النسخة الاحتياطية")});
$("#importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const v=JSON.parse(await f.text());if(!v.days||!v.weeks||!v.months)throw Error();data=v;save();renderHomeStats();showToast("تم استيراد بياناتك بنجاح");$("#settingsDialog").close()}catch{showToast("الملف غير صالح أو ليس نسخة من التطبيق")}e.target.value=""});
$("#resetBtn").addEventListener("click",()=>{if(confirm("هل أنت متأكدة من مسح جميع بيانات الرحلة؟ لا يمكن التراجع عن ذلك.")){data=emptyData();save();renderHomeStats();$("#settingsDialog").close();showToast("بدأ سجل جديد") }});
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function switchView(v){activeView=v;$("#mainContent").hidden=v!=="home";$("#secondaryContent").hidden=v==="home";document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===v));if(v!=="home")renderView(v);window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
function pageHead(title,sub){return `<div class="eyebrow">روتين التسعين</div><h2 class="page-title">${title}</h2><p class="page-subtitle">${sub}</p>`}
function panel(title,body){return `<section class="panel"><h3>${title}</h3>${body}</section>`}
function renderView(v){const el=$("#secondaryContent");if(v==="journey")el.innerHTML=journeyView();if(v==="calendar")el.innerHTML=calendarView();if(v==="weekly")el.innerHTML=weeklyView();if(v==="monthly")el.innerHTML=monthlyView();if(v==="reports")el.innerHTML=reportsView();if(v==="notes")el.innerHTML=notesView();bindPageEvents()}
function journeyView(){return pageHead("رحلتي","90 يوماً من البناء الهادئ")+
panel("نية الرحلة",`<p>بناء شخصية منضبطة، ثابتة، متعلمة، تستثمر وقتها فيما ينفعها، وتجعل أعمالها وسيلة لرضا الله.</p>`) +
panel("مراحل الرحلة",`<div class="week-row"><b>الانطلاق · الأيام 1–30</b><span class="pill">بناء الالتزام</span></div><div class="week-row"><b>التثبيت · الأيام 31–60</b><span class="pill">تقوية الاستمرارية</span></div><div class="week-row"><b>الترسخ · الأيام 61–90</b><span class="pill">أسلوب حياة</span></div>`) +
panel("مؤشر التقدم",`<p>${totalCompleted()} يوماً مكتملاً من 90 · إنجاز العادات ${rate()}%</p><div class="progress-track"><div class="progress-fill" style="width:${rate()}%"></div></div>`) +
panel("تذكير الرحلة",`<p>لا أبحث عن الكمال، ولا أسمح ليوم متعثر أن يجعلني أتوقف. أعود وأواصل، وأحتسب جهدي عند الله.</p><p><b>كل يوم فرصة جديدة للنمو.</b></p>`)+
panel("العبارات المحفزة",`<div class="quote-list">${quotes.map(q=>`<div class="quote-line">“${q}”</div>`).join("")}</div>`)}
function calendarView(){const i=today();let cells="";for(let n=0;n<DAYS;n++){const d=getDay(n),k=dateKey(d),r=data.days[k],done=r&&r.morning&&r.focus&&r.hobby,skip=!!data.exceptions[k];cells+=`<button class="calendar-cell ${done?"completed":""} ${skip?"skipped":""} ${n===i?"today":""}" data-day="${n}" title="${fmt(d)}">${n+1}${done?"<small>✿</small>":skip?"<small>—</small>":""}</button>`}
return pageHead("تقويم التسعين","كل يوم له مكان في رحلتك، والتعثر لا يمحو ما سبق.")+
panel("دليل التقويم",`<p>🌿 يوم مكتمل　 ◌ يوم عادي　 — يوم مستثنى</p><div class="calendar-grid">${cells}</div><p class="muted">اضغطي على أي يوم لعرضه أو تسجيل استثناء عند الحاجة.</p>`) +
`<div id="calendarDetail"></div>`}
function weeklyView(){let html=pageHead("التحديات الأسبوعية","لكل أسبوع اختيار واعٍ ومراجعة هادئة.");for(let w=0;w<13;w++){const start=w*7,end=Math.min(89,start+6),obj=data.weeks[w]||{};html+=`<section class="panel"><h3>الأسبوع ${w+1} <span class="pill">الأيام ${start+1}–${end+1}</span></h3><label class="field">الشيء الاختياري الذي سأتركه هذا الأسبوع<input data-week="${w}" data-field="leave" value="${esc(obj.leave||"")}" placeholder="مثلاً: التصفح العشوائي"></label><label class="field">مراجعة الأسبوع وترتيب القادم<textarea data-week="${w}" data-field="review" rows="3" placeholder="ما الذي نجح؟ وما الذي يحتاج تحسيناً؟">${esc(obj.review||"")}</textarea></label><label><input type="checkbox" data-week="${w}" data-field="maintenance" ${obj.maintenance?"checked":""}> أنجزت جلسة الصيانة الأسبوعية</label></section>`}return html}
function monthlyView(){let html=pageHead("المشاركة الشهرية","مشاركة علم أو تجربة تعلمتِ منها.");for(let m=0;m<3;m++){const obj=data.months[m]||{};html+=`<section class="panel"><h3>الشهر ${m+1} <span class="pill">${["24 ديسمبر – 23 يناير","24 يناير – 22 فبراير","23 فبراير – 23 مارس"][m]}</span></h3><label class="field">الفائدة أو التجربة التي سأشاركها<input data-month="${m}" data-field="topic" value="${esc(obj.topic||"")}" placeholder="عنوان المشاركة"></label><label class="field">تفاصيل المشاركة<textarea data-month="${m}" data-field="details" rows="4" placeholder="اكتبي الفائدة أو التجربة هنا...">${esc(obj.details||"")}</textarea></label><label><input type="checkbox" data-month="${m}" data-field="done" ${obj.done?"checked":""}> أتممت المشاركة</label></section>`}return html}
function reportsView(){let weeks=[];for(let w=0;w<13;w++){let count=0,total=0;for(let i=w*7;i<Math.min(90,w*7+7);i++){const r=record(i);count+=Number(r.morning)+Number(r.focus)+Number(r.hobby);total+=3}weeks.push(`<div class="week-row"><span>الأسبوع ${w+1}</span><b>${count} / ${total}</b></div>`)}return pageHead("التقارير والتقييم","شاهدي التقدم كما هو، دون جلد للذات.")+
panel("ملخص الرحلة",`<div class="stats-grid"><article class="stat-card"><strong>${totalCompleted()}</strong><small>أيام مكتملة</small></article><article class="stat-card"><strong>${rate()}%</strong><small>إنجاز العادات</small></article><article class="stat-card"><strong>${DAYS-totalCompleted()}</strong><small>أيام لم تكتمل</small></article></div>`) +
panel("التقدم الأسبوعي",weeks.join(""))+
panel("تقييم ذاتي",`<p>ما العادة التي أصبحت أسهل؟ وما الذي أحتاج إلى تعديله في طريقتي؟ اكتبي إجابتك في دفتر الملاحظات.`)}
function notesView(){let html=pageHead("دفتر الملاحظات","مساحة للتجارب والأفكار وما تريدين تذكره.");for(let i=0;i<DAYS;i++){const k=dateKey(getDay(i)),val=data.notes[k];if(val)html+=`<section class="panel"><h3>اليوم ${i+1} · ${fmt(getDay(i))}</h3><p>${esc(val).replace(/\n/g,"<br>")}</p></section>`}return html+(html.includes("section class")?"":`<div class="empty">لم تُسجّل ملاحظات بعد. أضيفي ملاحظة من الصفحة الرئيسية.</div>`)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function bindPageEvents(){document.querySelectorAll("[data-week]").forEach(el=>el.addEventListener("change",()=>{const w=el.dataset.week;data.weeks[w] ||= {};data.weeks[w][el.dataset.field]=el.type==="checkbox"?el.checked:el.value;save()}));document.querySelectorAll("[data-month]").forEach(el=>el.addEventListener("change",()=>{const m=el.dataset.month;data.months[m] ||= {};data.months[m][el.dataset.field]=el.type==="checkbox"?el.checked:el.value;save()}));document.querySelectorAll("[data-day]").forEach(el=>el.addEventListener("click",()=>showCalendarDay(Number(el.dataset.day))))}
function showCalendarDay(i){const d=getDay(i),k=dateKey(d),r=record(i),target=$("#calendarDetail");if(!target)return;target.innerHTML=panel(`اليوم ${i+1} · ${fmt(d)}`,`<p>الإنجاز: ${[r.morning,r.focus,r.hobby].filter(Boolean).length} من 3</p><div class="action-row"><button id="markSkip">${data.exceptions[k]?"إلغاء الاستثناء":"استثناء هذا اليوم"}</button><button id="markTodayDone">تحديد العادات الثلاث مكتملة</button></div><p class="muted">الاستثناء مخصص للظروف الضرورية، ولا يحذف بيانات اليوم.</p>`);$("#markSkip").onclick=()=>{if(data.exceptions[k])delete data.exceptions[k];else data.exceptions[k]=true;save();switchView("calendar");showCalendarDay(i)};$("#markTodayDone").onclick=()=>{r.morning=r.focus=r.hobby=true;save();switchView("calendar");showCalendarDay(i)}}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
renderHomeStats();
})();