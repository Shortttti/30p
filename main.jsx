import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Flame, Egg, Droplet, Ban, Coffee, Cookie, Dumbbell, Footprints, Check, Plus, Minus, Zap, Home, Droplets, CalendarDays, BookMarked, Trophy, Settings, Lock, Smile, Meh, Frown, Sparkles, RotateCcw} from 'lucide-react';
import './styles.css';

const DAYS=30, WATER_GOAL=4000, STEPS_GOAL=20000, KEY='juri30-state-v3';
const THEMES={sakura:{bg:'#FFF3F6',card:'#FFF',text:'#3A2A2E',sub:'#A98D93',accent:'#E8879F',soft:'#FDE1E9',border:'#F7DCE3'},minimal:{bg:'#FAFAF8',card:'#FFF',text:'#2B2B2B',sub:'#8A8580',accent:'#D88BA4',soft:'#F7E4EA',border:'#EDEAE4'},latte:{bg:'#F6EFE4',card:'#FFFCF7',text:'#3B322A',sub:'#9C8C78',accent:'#C89A6C',soft:'#EFDFC7',border:'#E8DAC4'},dark:{bg:'#18161C',card:'#221F27',text:'#F1EEF7',sub:'#948FA3',accent:'#B8A6E8',soft:'#332C45',border:'#332E3D'},lavender:{bg:'#F4F1FC',card:'#FFF',text:'#2E2A3D',sub:'#8B85A3',accent:'#9A82E8',soft:'#E9E2FB',border:'#E5DFF7'}};
const ICONS={calories:Flame,protein:Egg,water:Droplet,no_sugar:Coffee,no_bread:Ban,gym:Dumbbell,steps:Footprints};
const TASKS=[
 {id:'calories',en:'Calories Goal',ar:'هدف السعرات',xp:15},
 {id:'protein',en:'Protein Goal',ar:'هدف البروتين',xp:15},
 {id:'water',en:'4L Water',ar:'4 لتر ماء',xp:15,auto:true},
 {id:'no_sugar',en:'No Sugar',ar:'بدون سكر',xp:20},
 {id:'no_bread',en:'No Bread',ar:'بدون خبز',xp:20},
 {id:'gym',en:'Workout',ar:'تمرين النادي',xp:35},
 {id:'steps',en:'20,000+ Steps',ar:'20,000+ خطوة',xp:30,auto:true}
];
const QUOTES={en:['You do not need to be extreme. You need to be consistent.','Small steps become a completely different life.','Discipline is choosing what you want most.','Show up for yourself today.'],ar:['لا تحتاجين إلى المثالية، تحتاجين إلى الاستمرارية.','الخطوات الصغيرة تصنع حياة مختلفة تمامًا.','الانضباط هو أن تختاري ما تريدينه أكثر.','اثبتي لنفسك اليوم أنك قادرة.']};
const moods=[['great',Smile],['okay',Meh],['rough',Frown]];
const empty=()=>({tasks:{},water:0,steps:0,journal:'',mood:null});
const pad=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const start=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const effective=d=>({...d.tasks,water:d.water>=WATER_GOAL,steps:d.steps>=STEPS_GOAL});
const pct=d=>Math.round(TASKS.filter(t=>effective(d)[t.id]).length/TASKS.length*100);
const xp=d=>TASKS.reduce((s,t)=>s+(effective(d)[t.id]?t.xp:0),0);

function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}}
function App(){
 const [state,setState]=useState(load); const [tab,setTab]=useState('home'); const [selected,setSelected]=useState(null); const [lang,setLang]=useState('ar'); const [toast,setToast]=useState('');
 const today=start(new Date()), todayKey=key(today);
 useEffect(()=>{if(state)localStorage.setItem(KEY,JSON.stringify(state))},[state]);
 const t=THEMES[state?.theme||'sakura'];
 const keys=useMemo(()=>state?Array.from({length:DAYS},(_,i)=>key(add(start(new Date(state.startDate)),i))):[],[state]);
 const dayIndex=state?Math.min(DAYS,Math.max(1,Math.floor((today-start(new Date(state.startDate)))/86400000)+1)):1;
 const get=k=>state?.days?.[k]||empty(); const todayDay=get(todayKey);
 const stats=useMemo(()=>{if(!state)return null;let total=0,perfect=0,longest=0,run=0,water=0,noSugar=0;keys.forEach(k=>{const d=get(k),p=pct(d);total+=xp(d);if(p===100){perfect++;run++;longest=Math.max(longest,run)}else run=0;if(d.water>=WATER_GOAL)water++;if(d.tasks.no_sugar)noSugar++});let cur=0;for(let i=keys.indexOf(todayKey);i>=0;i--){if(pct(get(keys[i]))===100)cur++;else break}return{total,level:Math.floor(total/100)+1,perfect,longest,cur,water,noSugar}},[state,keys,todayKey]);
 if(!state)return <Onboard lang={lang} setLang={setLang} onStart={name=>setState({name,theme:'sakura',startDate:todayKey,days:{}})} t={t}/>;
 const update=(k,fn)=>setState(s=>({...s,days:{...s.days,[k]:fn({...get(k),tasks:{...get(k).tasks}})}}));
 const toggle=id=>update(todayKey,d=>({...d,tasks:{...d.tasks,[id]:!d.tasks[id]}}));
 const water=ml=>update(todayKey,d=>({...d,water:Math.max(0,d.water+ml)}));
 const steps=v=>update(todayKey,d=>({...d,steps:Math.max(0,Number(v)||0)}));
 const tr=(en,ar)=>lang==='ar'?ar:en; const quote=QUOTES[lang][(dayIndex-1)%4];
 const nav=[['home',Home,tr('Home','الرئيسية')],['tasks',Check,tr('Tasks','المهام')],['water',Droplets,tr('Water','الماء')],['calendar',CalendarDays,tr('Calendar','التقويم')],['journal',BookMarked,tr('Journal','اليوميات')],['badges',Trophy,tr('Badges','الإنجازات')],['settings',Settings,tr('Settings','الإعدادات')]];
 return <div className="app" style={{background:t.bg,color:t.text,dir:lang==='ar'?'rtl':'ltr'}}>
  <header><div><b>Juri's 30 Day</b><small>{new Date().toLocaleDateString(lang==='ar'?'ar-SA':'en-US',{weekday:'long',month:'long',day:'numeric'})}</small></div><span className="level"><Zap size={13}/> {tr('Lvl','المستوى')} {stats.level}</span></header>
  <main>
   {tab==='home'&&<HomeTab t={t} lang={lang} tr={tr} dayIndex={dayIndex} p={pct(todayDay)} stats={stats} quote={quote}/>} 
   {tab==='tasks'&&<Tasks t={t} lang={lang} day={todayDay} toggle={toggle} tr={tr}/>} 
   {tab==='water'&&<Water t={t} day={todayDay} add={water} tr={tr}/>} 
   {tab==='calendar'&&<Calendar t={t} keys={keys} days={state.days} todayKey={todayKey} selected={selected} setSelected={setSelected}/>} 
   {tab==='journal'&&<Journal t={t} day={todayDay} save={(text,mood)=>update(todayKey,d=>({...d,journal:text===undefined?d.journal:text,mood:mood===undefined?d.mood:mood}))} tr={tr}/>} 
   {tab==='badges'&&<Badges t={t} stats={stats} dayIndex={dayIndex} tr={tr}/>} 
   {tab==='settings'&&<SettingsTab t={t} state={state} setState={setState} lang={lang} setLang={setLang} tr={tr} reset={()=>setState({...state,startDate:todayKey,days:{}})}/>} 
  </main>
  <nav>{nav.map(([id,I,label])=><button key={id} className={tab===id?'active':''} style={{color:tab===id?t.accent:t.sub,background:tab===id?t.soft:'transparent'}} onClick={()=>setTab(id)}><I size={19}/><span>{label}</span></button>)}</nav>
  <div className="toast" style={{display:toast?'block':'none',background:t.accent}}>{toast}</div>
 </div>
}
function Onboard({onStart,lang,setLang,t}){const[n,setN]=useState('');return <div className="onboard" style={{background:t.bg}}><div className="card intro"><button className="lang" onClick={()=>setLang(lang==='ar'?'en':'ar')}>{lang==='ar'?'EN':'عربي'}</button><div className="logo"><Sparkles/></div><h1>Juri's 30 Day</h1><p>{lang==='ar'?'تحدي 30 يوم لبناء الانضباط والاستمرارية.':'A 30-day challenge to build discipline and consistency.'}</p><input value={n} onChange={e=>setN(e.target.value)} placeholder={lang==='ar'?'اسمك؟':'Your name?'}/><button className="primary" onClick={()=>onStart(n.trim()||'Juri')}>{lang==='ar'?'ابدئي اليوم الأول':'Start Day 1'}</button></div></div>}
function Ring({p,t}){return <div className="ring" style={{background:`conic-gradient(${t.accent} ${p}%, ${t.border} 0)`}}><div style={{background:t.card}}><b>{p}%</b><small>today</small></div></div>}
function HomeTab({t,tr,dayIndex,p,stats,quote}){return <><section className="card hero"><Ring p={p} t={t}/><h2>{tr('Day','اليوم')} {dayIndex} / {DAYS}</h2><small>{DAYS-dayIndex} {tr('days remaining','يوم متبقي')}</small></section><div className="stats"><Stat t={t} icon={Flame} v={stats.cur} l={tr('Streak','التتابع')}/><Stat t={t} icon={Trophy} v={stats.level} l={tr('Level','المستوى')}/><Stat t={t} icon={Zap} v={stats.total} l="XP"/></div><section className="quote" style={{background:t.soft,color:t.text}}><b>{tr("TODAY'S THOUGHT",'فكرة اليوم')}</b><p>{quote}</p></section><div className="card info"><b>{tr('Your 30-day rules','قواعد تحدي 30 يوم')}</b><ul><li>{tr('No sugar','بدون سكر')}</li><li>{tr('No bread','بدون خبز')}</li><li>{tr('20,000+ steps daily','20,000+ خطوة يوميًا')}</li><li>{tr('Stay hydrated','الالتزام بالماء')}</li></ul></div></>}
function Stat({t,icon:I,v,l}){return <div className="card stat"><I size={17} color={t.accent}/><b>{v}</b><small>{l}</small></div>}
function Tasks({t,day,toggle,tr}){return <><div className="sectionTitle"><h2>{tr("Today's Tasks",'مهام اليوم')}</h2><small>{TASKS.filter(x=>effective(day)[x.id]).length}/{TASKS.length}</small></div>{TASKS.map(x=>{const I=ICONS[x.id],c=effective(day)[x.id];return <button key={x.id} disabled={x.auto} className="task" style={{background:c?t.soft:t.card,borderColor:c?t.accent:t.border}} onClick={()=>toggle(x.id)}><span className="taskIcon" style={{background:c?t.accent:t.soft,color:c?'#fff':t.accent}}>{c?<Check size={18}/>:<I size={17}/>}</span><span><b>{tr(x.en,x.ar)}</b>{x.auto&&<small>{tr('auto-tracked','تلقائي')}</small>}</span><em>+{x.xp}</em></button>})}</>}
function Water({t,day,add,tr}){const p=Math.min(100,Math.round(day.water/WATER_GOAL*100));return <div className="center"><div className="bottle" style={{borderColor:t.accent}}><div className="fill" style={{height:`${p}%`,background:t.accent}}/><div><b>{(day.water/1000).toFixed(2)}L</b><small>{tr('of 4L','من 4 لتر')}</small></div></div><p>{day.water>=WATER_GOAL?tr('Goal reached 💧','تم الوصول للهدف 💧'):`${((WATER_GOAL-day.water)/1000).toFixed(2)}L ${tr('to go','متبقي')}`}</p><div className="waterBtns">{[250,500,1000].map(x=><button key={x} style={{background:t.soft,color:t.accent}} onClick={()=>add(x)}><Plus size={14}/>{x}ml</button>)}</div><button className="undo" onClick={()=>add(-250)}><Minus size={12}/> {tr('undo 250ml','تراجع 250 مل')}</button></div>}
function Calendar({t,keys,days,todayKey,selected,setSelected}){return <><div className="sectionTitle"><h2>30-Day Calendar</h2></div><div className="calendar">{keys.map((k,i)=>{const d=days[k]||empty(),p=pct(d),future=k>todayKey;return <button key={k} onClick={()=>setSelected(k)} style={{background:future?t.border:p===100?t.accent:p?t.soft:'#f2c9c9',color:future?t.sub:p===100?'#fff':p?t.accent:'#8a3f3f',outline:k===todayKey?`2px solid ${t.text}`:'none'}}>{i+1}</button>})}</div>{selected&&<div className="card detail"><b>{selected}</b><p>{pct(days[selected]||empty())}% complete · {xp(days[selected]||empty())} XP</p></div>}</>}
function Journal({t,day,save,tr}){const[text,setText]=useState(day.journal||'');return <><div className="sectionTitle"><h2>{tr("Today's Journal",'يوميات اليوم')}</h2></div><div className="moods">{moods.map(([id,I])=><button key={id} className={day.mood===id?'sel':''} style={{borderColor:day.mood===id?t.accent:t.border}} onClick={()=>save(undefined,id)}><I/><span>{tr(id==='great'?'Great':id==='okay'?'Okay':'Rough',id==='great'?'ممتاز':id==='okay'?'جيد':'متعب')}</span></button>)}</div><textarea value={text} onChange={e=>setText(e.target.value)} onBlur={()=>save(text,undefined)} placeholder={tr('One sentence about today…','اكتبي جملة عن يومك…')}/><button className="primary" onClick={()=>save(text,undefined)}>{tr('Save entry','حفظ')}</button></>}
function Badges({t,stats,dayIndex,tr}){const a=[['First Day',stats.total>0],['Perfect Day',stats.perfect>0],['7-Day Streak',stats.longest>=7],['Hydration 7 Days',stats.water>=7],['No Sugar 14 Days',stats.noSugar>=14],['30 Days',dayIndex>=30]];return <><div className="sectionTitle"><h2>{tr('Achievements','الإنجازات')}</h2></div><div className="badges">{a.map(([n,u])=><div className="card badge" key={n}><div className="badgeIcon" style={{background:u?t.accent:t.border}}>{u?<Trophy color="#fff" size={18}/>:<Lock color={t.sub} size={16}/>}</div><b>{tr(n,n)}</b><small>{u?tr('Unlocked','تم الفتح'):tr('Keep going','استمري')}</small></div>)}</div></>}
function SettingsTab({t,state,setState,lang,setLang,tr,reset}){const[confirm,setConfirm]=useState(false);return <><div className="sectionTitle"><h2>{tr('Settings','الإعدادات')}</h2></div><label>{tr('Name','الاسم')}</label><input value={state.name} onChange={e=>setState(s=>({...s,name:e.target.value}))}/><label>{tr('Language','اللغة')}</label><div className="seg"><button className={lang==='ar'?'on':''} onClick={()=>setLang('ar')}>العربية</button><button className={lang==='en'?'on':''} onClick={()=>setLang('en')}>English</button></div><label>{tr('Theme','الثيم')}</label><div className="themes">{Object.entries(THEMES).map(([k,v])=><button key={k} onClick={()=>setState(s=>({...s,theme:k}))} style={{borderColor:state.theme===k?v.accent:'transparent',background:v.bg}}><span style={{background:v.accent}}/><small>{k}</small></button>)}</div><label>{tr('Challenge','التحدي')}</label>{!confirm?<button className="danger" onClick={()=>setConfirm(true)}><RotateCcw size={15}/> {tr('Reset Challenge','إعادة التحدي')}</button>:<div className="confirm card"><p>{tr('This clears all progress. Continue?','سيتم حذف كل التقدم. هل تريدين المتابعة؟')}</p><button className="danger" onClick={()=>{reset();setConfirm(false)}}>Yes</button><button onClick={()=>setConfirm(false)}>Cancel</button></div>}</>}
createRoot(document.getElementById('root')).render(<App/>);
