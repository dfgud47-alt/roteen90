const START = new Date(2026, 11, 24, 0, 0, 0);
const DAYS = 90;
const KEY = "roteen90_royal_v1";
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
const tasks = [
{key:"morningDhikr",name:"أذكار الصباح"},{key:"physical",name:"التحدي البدني"},{key:"mental",name:"التحدي العقلي"},
{key:"deepFocus",name:"ساعة الانغماس"},{key:"offlineHobby",name:"هواية خارج الشاشة"}
];
const habits = [
{key:"investment",name:"الاستثمار بعد الفجر",parts:["morningDhikr","physical","mental"]},
{key:"focus",name:"ساعة الانغماس",parts:["deepFocus"]},
{key:"hobby",name:"هواية خارج الشاشة",parts:["offlineHobby"]}
];
const hobbies = [
{title:"فن الرسم",symbol:"✿",desc:"اكتشاف الألوان والخطوط والتعبير بالرسم.",ideas:["رسم زهرة أو ورقة نبات","تجربة تدرجات لونين","رسم منظر بسيط من الطبيعة","تلوين لوحة صغيرة"]},
{title:"الأشغال اليدوية",symbol:"✂",desc:"صناعة أشياء جميلة بيديك واستثمار الخامات المتاحة.",ideas:["صناعة وردة ورقية","تزيين دفتر أو علبة","تجربة تطريز بسيط أو خياطة","إعادة توظيف قطعة قديمة"]},
{title:"فن التصوير",symbol:"◎",desc:"ملاحظة الضوء والتفاصيل وتوثيق جمال الأشياء من حولك.",ideas:["تصوير زهرة بإضاءة طبيعية","تجربة زاويتين مختلفتين","تصوير الغيوم أو انعكاس الضوء","إنشاء ألبوم لأفضل اللقطات"]}
];
const emptyState=()=>({days:{},weeks:{},hobbyJournal:[],notes:"",finalReflection:"",exceptions:{},createdAt:new Date().toISOString()});
let state=loadState();
let selectedDayIndex=null;
function loadState(){try{return {...emptyState(),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return emptyState()}}
function persist(){localStorage.setItem(KEY,JSON.stringify(state));renderAll()}
function dayIndex(date=new Date()){const d=new Date(date.getFullYear(),date.getMonth(),date.getDate());return Math.floor((d-START)/86400000)+1}
function dateFor(n){return new Date(START.getFullYear(),START.getMonth(),START.getDate()+n-1)}
function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function currentKey(){return dateKey(new Date())}
function dayData(n){return state.days[dateKey(dateFor(n))]||{tasks:{},project:"",reflection:""}}
function countTasks(data){return tasks.filter(t=>data.tasks?.[t.key]).length}
function completedDayCount(){let c=0;for(let n=1;n<=90;n++){const d=dayData(n);if(countTasks(d)===5)c++}return c}
function validIndex(){return Math.max(1,Math.min(90,dayIndex()))}
function hobbyIndex(n=validIndex()){return n<=30?0:n<=60?1:2}
function fmt(d){return new Intl.DateTimeFormat("ar-LY",{day:"numeric",month:"long",year:"numeric"}).format(d)}
function showToast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function setView(name){document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));document.getElementById("view-"+name).classList.remove("hidden");document.querySelectorAll(".nav-card").forEach(b=>b.classList.toggle("active",b.dataset.view===name));if(name==="calendar")renderCalendar();if(name==="reports")renderReports();if(name==="weekly")renderWeekly();if(name==="hobbies")renderHobbies();window.scrollTo({top:0,behavior:"smooth"})}
function renderHome(){const now=new Date(),idx=dayIndex(now),started=idx>=1&&idx<=90,clamped=Math.max(0,Math.min(90,idx));document.getElementById("todayDate").textContent=fmt(now);document.getElementById("dayNumber").textContent=started?`${idx} / 90`:idx<1?"لم تبدأ":"اكتملت";document.getElementById("remainingDays").textContent=idx<1?"90 يوماً":idx>90?"0":" "+(90-idx)+" يوماً";document.getElementById("heroDay").textContent=idx<1?"الرحلة لم تبدأ بعد":idx>90?"أتممتِ التسعين يوماً":`اليوم ${idx} من 90`;document.getElementById("heroPercent").textContent=Math.round(completedDayCount()/90*100)+"%";document.getElementById("mainProgress").style.width=(completedDayCount()/90*100)+"%";document.getElementById("dailyQuote").textContent=quotes[(Math.max(0,idx-1))%quotes.length];const phase=idx<=30?"مرحلة الانطلاق":idx<=60?"مرحلة التثبيت":"مرحلة الترسخ";document.getElementById("phaseChip").textContent=idx>90?"اكتملت الرحلة":phase;const today=started?dayData(idx):{tasks:{}};document.getElementById("todayCount").textContent=`${habits.filter(h=>h.parts.every(k=>today.tasks?.[k])).length} / 3`;document.getElementById("completedDays").textContent=completedDayCount();document.getElementById("streakCount").textContent=streak();document.getElementById("homeTasks").innerHTML=habits.map(h=>{const done=h.parts.every(k=>today.tasks?.[k]);return `<div class="task-mini"><span>${h.name}</span><span class="task-status ${done?"done":""}">${done?"✓ مكتملة":"لم تكتمل بعد"}</span></div>`}).join("");const hi=hobbyIndex();document.getElementById("homeHobbyTitle").textContent=hobbies[hi].title;document.getElementById("homeHobbyDesc").textContent=hobbies[hi].desc;document.getElementById("homeHobbySymbol").textContent=hobbies[hi].symbol}
function streak(){let n=Math.min(90,dayIndex()),s=0;for(let i=n;i>=1;i--){if(countTasks(dayData(i))===5)s++;else break}return s}
function renderDaily(){const idx=selectedDayIndex||validIndex(),d=dayData(idx);document.getElementById("dailyDateLabel").textContent=`اليوم ${idx} · ${fmt(dateFor(idx))}`;document.querySelectorAll("[data-task]").forEach(el=>el.checked=!!d.tasks?.[el.dataset.task]);document.getElementById("focusProject").value=d.project||"";document.getElementById("dailyReflection").value=d.reflection||"";const h=hobbies[hobbyIndex(idx)];document.getElementById("dailyHobby").innerHTML=`<b>${h.symbol} ${h.title}</b><br>${h.desc}`;document.getElementById("saveDaily").onclick=()=>{saveCurrentDay();showToast("تم حفظ مهام اليوم")};document.getElementById("clearToday").onclick=()=>{if(confirm("هل تريدين إلغاء تحديد مهام هذا اليوم؟")){const k=dateKey(dateFor(idx));state.days[k]={...dayData(idx),tasks:{},project:document.getElementById("focusProject").value,reflection:document.getElementById("dailyReflection").value};persist();renderDaily();showToast("تم إلغاء تحديد المهام")}}}
function saveCurrentDay(){const idx=selectedDayIndex||validIndex(),k=dateKey(dateFor(idx)),d=dayData(idx);d.tasks={};document.querySelectorAll("[data-task]").forEach(el=>d.tasks[el.dataset.task]=el.checked);d.project=document.getElementById("focusProject").value;d.reflection=document.getElementById("dailyReflection").value;state.days[k]=d;persist()}
function renderWeekly(){document.getElementById("weeklyHistory").innerHTML=Object.keys(state.weeks).sort().reverse().map(k=>{const w=state.weeks[k];return `<div class="history-item"><b>${k}</b><small>ترك الاختياري: ${esc(w.abstain||"لم يحدد")} · جلسة الصيانة: ${w.maintenance?"منجزة":"غير منجزة"}</small>${esc(w.review||"")}</div>`}).join("")||'<p class="muted tiny">ستظهر مراجعاتك هنا بعد حفظها.</p>';const wk=weekNumber();const w=state.weeks[wk]||{};document.getElementById("weeklyAbstain").value=w.abstain||"";document.getElementById("weeklyReview").value=w.review||"";document.getElementById("abstainDone").checked=!!w.abstainDone;document.getElementById("maintenanceDone").checked=!!w.maintenance}
function weekNumber(){const n=Math.max(1,dayIndex());return "الأسبوع "+Math.ceil(n/7)}
function saveWeekly(){state.weeks[weekNumber()]={abstain:document.getElementById("weeklyAbstain").value,review:document.getElementById("weeklyReview").value,abstainDone:document.getElementById("abstainDone").checked,maintenance:document.getElementById("maintenanceDone").checked};persist();showToast("حُفظت مراجعة الأسبوع")}
function renderHobbies(){document.getElementById("hobbyCards").innerHTML=hobbies.map((h,i)=>`<article class="hobby-card"><div class="hobby-art">${h.symbol}</div><div><small>الأيام ${i*30+1}–${(i+1)*30}</small><h3>${h.title}</h3><p>${h.desc}</p><ul>${h.ideas.map(x=>`<li>${x}</li>`).join("")}</ul></div></article>`).join("");document.getElementById("hobbyJournal").innerHTML=state.hobbyJournal.slice().reverse().map(e=>`<div class="history-item"><b>${hobbies[e.month]?.title||"هواية"}</b><small>${new Date(e.date).toLocaleDateString("ar-LY")}</small>${esc(e.text)}</div>`).join("")||'<p class="muted tiny">لم تضيفي تجارب بعد. ابدئي بتوثيق أول تجربة.</p>'}
function renderCalendar(){const box=document.getElementById("calendarMonths");box.innerHTML="";for(let m=0;m<3;m++){const first=dateFor(m*30+1),monthName=new Intl.DateTimeFormat("ar-LY",{month:"long",year:"numeric"}).format(first);let html=`<div class="calendar-month"><h3>${monthName}</h3><div class="calendar-grid">`;["ح","ن","ث","ر","خ","ج","س"].forEach(x=>html+=`<div class="calendar-head">${x}</div>`);const offset=(first.getDay()+1)%7;for(let x=0;x<offset;x++)html+='<div class="calendar-empty"></div>';for(let j=1;j<=30;j++){const n=m*30+j,d=dateFor(n),k=dateKey(d),data=dayData(n),c=countTasks(data),ex=state.exceptions[k],cls=ex?"exception":c===5?"done":c>0?"partial":"";const label=ex?"استثناء":c===5?"مكتمل":c>0?"جزئي":"لم يكتمل";html+=`<button class="day-cell ${cls} ${dateKey(new Date())===k?"today":""}" title="${label}" data-day="${n}">${d.getDate()}</button>`}html+="</div></div>";box.insertAdjacentHTML("beforeend",html)}box.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{selectedDayIndex=+b.dataset.day;setView("daily");renderDaily()})}
function renderReports(){const total=Array.from({length:90},(_,i)=>countTasks(dayData(i+1))).reduce((a,b)=>a+b,0);document.getElementById("habitRate").textContent=Math.round(total/450*100)+"%";document.getElementById("reportDays").textContent=completedDayCount();document.getElementById("partialDays").textContent=Array.from({length:90},(_,i)=>countTasks(dayData(i+1))).filter(x=>x>0&&x<5).length;document.getElementById("monthlyReports").innerHTML=[0,1,2].map(i=>{const counts=Array.from({length:30},(_,j)=>countTasks(dayData(i*30+j+1)));const done=counts.filter(x=>x===5).length;const partial=counts.filter(x=>x>0&&x<5).length;return `<div class="report-row"><b>${["الشهر الأول — الانطلاق","الشهر الثاني — التثبيت","الشهر الثالث — الترسخ"][i]}</b><div>${done} أيام مكتملة · ${partial} أيام جزئية من 30</div><div class="report-bar"><i style="width:${done/30*100}%"></i></div></div>`}).join("");document.getElementById("finalReflection").value=state.finalReflection||""}
function addException(){const k=document.getElementById("exceptionDate").value;if(!k){showToast("اختاري التاريخ أولاً");return}const d=new Date(k+"T12:00:00"),n=dayIndex(d);if(n<1||n>90){showToast("اختاري يوماً ضمن مدة التسعين يوماً");return}state.exceptions[k]=document.getElementById("exceptionReason").value||"استثناء";persist();renderCalendar();showToast("تم تسجيل اليوم كاستثناء")}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderAll(){renderHome();if(!document.getElementById("view-daily").classList.contains("hidden"))renderDaily();if(!document.getElementById("view-weekly").classList.contains("hidden"))renderWeekly();if(!document.getElementById("view-hobbies").classList.contains("hidden"))renderHobbies();if(!document.getElementById("view-reports").classList.contains("hidden"))renderReports()}
document.querySelectorAll(".nav-card").forEach(b=>b.addEventListener("click",()=>{setView(b.dataset.view);if(b.dataset.view==="daily"){selectedDayIndex=null;renderDaily()}}));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{setView(b.dataset.go);if(b.dataset.go==="daily"){selectedDayIndex=null;renderDaily()}}));
document.getElementById("settingsShortcut").onclick=()=>setView("settings");
document.getElementById("notificationsBtn").onclick=()=>showToast("اجعلي لكل عادة موعداً يناسب يومك، وابدئي بهدوء.");
document.getElementById("saveWeekly").onclick=saveWeekly;
document.getElementById("addHobbyEntry").onclick=()=>{const text=document.getElementById("hobbyEntry").value.trim();if(!text){showToast("اكتبي وصف التجربة أولاً");return}state.hobbyJournal.push({text,month:+document.getElementById("hobbyMonth").value,date:new Date().toISOString()});document.getElementById("hobbyEntry").value="";persist();showToast("أضيفت تجربتك إلى السجل")};
document.getElementById("addException").onclick=addException;
document.getElementById("saveNotes").onclick=()=>{state.notes=document.getElementById("generalNotes").value;persist();showToast("حُفظت ملاحظاتك")};
document.getElementById("saveFinal").onclick=()=>{state.finalReflection=document.getElementById("finalReflection").value;persist();showToast("حُفظ تقييمك الختامي")};
document.getElementById("exportData").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="roteen90-backup.json";a.click();URL.revokeObjectURL(a.href);showToast("تم تجهيز النسخة الاحتياطية")};
document.getElementById("importData").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!data||typeof data!=="object"||!data.days)throw Error();state={...emptyState(),...data};persist();showToast("تم استيراد النسخة الاحتياطية")}catch(err){showToast("تعذر قراءة النسخة؛ تأكدي من الملف")}e.target.value=""};
document.getElementById("resetData").onclick=()=>{if(confirm("هل أنت متأكدة؟ سيُحذف كل تقدمك المحفوظ على هذا الجهاز.")){state=emptyState();persist();document.getElementById("generalNotes").value="";showToast("أعيد ضبط بيانات الرحلة")}};
document.getElementById("generalNotes").value=state.notes||"";
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;const b=document.getElementById("installBtn");b.disabled=false;b.onclick=async()=>{deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;b.disabled=true}});
renderAll();renderDaily();