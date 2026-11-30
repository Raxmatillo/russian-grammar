import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import Syntax from './Syntax.jsx';
import Admin from './Admin.jsx';
import Punctuation from './Punctuation.jsx';
import Orthography from './Orthography.jsx';
import Lexicology from './Lexicology.jsx';
import Morphology from './Morphology.jsx';

const modules=[
  ['m','◈','Морфемика','Строение слова, морфемы и игры.'],
  ['p','≋','Фонетика','Звуки, буквы и их характеристики.'],
  ['s','⌘','Синтаксис','Члены предложения и грамматическая основа.'],
  ['u','!?','Пунктуация','Знаки препинания и правила их постановки.'],
  ['o','Аа','Орфография','Правописание слов и орфографические правила.'],
  ['l','↔','Лексикология','Значения слов, синонимы, антонимы и лексические связи.'],
  ['g','Гр','Морфология','Части речи и грамматические признаки.']
];

const routes={home:'/',m:'/morfemika',p:'/fonetika',s:'/sintaksis',u:'/punktuatsiya',o:'/orfografiya',l:'/leksikologiya',g:'/morfologiya',admin:'/bank'};
const reactLabs=['s','u','o','l','g'];

const ICONS={
  home:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" fill="#6bb7e8"/></svg>,
  back:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5 6 12l8 7" fill="none" stroke="#6bb7e8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  redo:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2-5M17 2v5h-5" fill="none" stroke="#2fb37c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  set:<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="#9b78e0" strokeWidth="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke="#9b78e0" strokeWidth="3" strokeLinecap="round"/></svg>,
  on:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="#f59e0b"/><path d="M16 8a5 5 0 0 1 0 8" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  off:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="#a8b5c4"/><path d="m16 9 5 6m0-6-5 6" stroke="#a8b5c4" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  full:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" fill="none" stroke="#6bb7e8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
};

function currentPage(){
  const path=window.location.pathname.replace(/\/+$/,'')||'/';
  return Object.keys(routes).find(k=>routes[k]===path)||'404';
}

function readInitialMuted(){
  try{
    const saved=localStorage.getItem('slovo.sound');
    if(saved!==null)return saved==='0';
    const morf=JSON.parse(localStorage.getItem('morf.settings')||'{}');
    if(typeof morf.sound==='boolean')return !morf.sound;
  }catch{}
  return false;
}

function syncSoundStorage(soundOn){
  try{
    localStorage.setItem('slovo.sound',soundOn?'1':'0');
    const morf=JSON.parse(localStorage.getItem('morf.settings')||'{}');
    morf.sound=soundOn;
    localStorage.setItem('morf.settings',JSON.stringify(morf));
    const fon=JSON.parse(localStorage.getItem('fon')||'{}');
    fon.snd=soundOn;
    localStorage.setItem('fon',JSON.stringify(fon));
  }catch{}
}

function App(){
  const [page,setPage]=useState(currentPage);
  const [nav,Nav]=useState(false);
  const [adminModule,AM]=useState('m');
  const [muted,setMuted]=useState(readInitialMuted);
  const [dark,D]=useState(()=>localStorage.getItem('slovo.theme')==='dark');
  const [subTitle,setSubTitle]=useState('');
  const iframeRef=useRef(null);
  const labControlRef=useRef(null);

  function goDirect(id){
    if(window.location.pathname!==routes[id])window.history.pushState(null,'',routes[id]);
    setPage(id);
    setSubTitle('');
    Nav(false);
    window.scrollTo(0,0);
  }

  async function P(id){
    if(id===page){
      if(id==='m'||id==='p')sendIframe('home');
      Nav(false);
      return;
    }
    if(reactLabs.includes(page)&&labControlRef.current?.confirmLeave){
      const ok=await labControlRef.current.confirmLeave();
      if(!ok)return;
    }
    goDirect(id);
  }

  function sendIframe(cmd){
    iframeRef.current?.contentWindow?.postMessage({type:'slovo:cmd',cmd},'*');
  }

  useEffect(()=>{
    const handler=()=>{setPage(currentPage());setSubTitle('');Nav(false)};
    window.addEventListener('popstate',handler);
    return()=>window.removeEventListener('popstate',handler);
  },[]);

  useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light';
    localStorage.setItem('slovo.theme',dark?'dark':'light');
  },[dark]);

  useEffect(()=>{
    const soundOn=!muted;
    syncSoundStorage(soundOn);
    iframeRef.current?.contentWindow?.postMessage({type:'slovo:sound',sound:soundOn},'*');
  },[muted,page]);

  useEffect(()=>{
    const onMsg=e=>{
      if(!e.data||typeof e.data!=='object')return;
      if(e.data.type==='slovo:root-back')goDirect('home');
      else if(e.data.type==='slovo:title')setSubTitle(String(e.data.title||''));
      else if(e.data.type==='slovo:sound'&&typeof e.data.sound==='boolean')setMuted(!e.data.sound);
    };
    window.addEventListener('message',onMsg);
    return()=>window.removeEventListener('message',onMsg);
  },[]);

  const isLab=['m','p',...reactLabs].includes(page);
  const canHome=page!=='home';
  const canBack=page!=='home';
  const canRedo=isLab;
  const canSettings=isLab;

  function onBack(){
    if(page==='m'||page==='p')sendIframe('back');
    else if(reactLabs.includes(page)&&labControlRef.current?.back)labControlRef.current.back();
    else if(page!=='home')goDirect('home');
  }

  function onRedo(){
    if(page==='m'||page==='p')sendIframe('redo');
    else if(reactLabs.includes(page)&&labControlRef.current?.redo)labControlRef.current.redo();
  }

  function onSettings(){
    if(page==='m'||page==='p')sendIframe('settings');
    else if(reactLabs.includes(page)&&labControlRef.current?.settings)labControlRef.current.settings();
  }

  const pageTitle=page==='home'?'Главная':page==='admin'?'Банк заданий':modules.find(m=>m[0]===page)?.[2]||'Страница не найдена';

  return (
    <div className="app-layout">
      {nav&&<button className="nav-overlay" aria-label="Закрыть меню" onClick={()=>Nav(false)}/>}
      <aside className={'app-sidebar '+(nav?'open':'')}>
        <button className="brand" onClick={()=>P('home')}>
          <span className="brand-mark">С.</span>
          <span><b>слово.</b><small>Лаборатория языка</small></span>
        </button>
        <nav aria-label="Навигация">
          <div className="nav-caption">ПЛАТФОРМА</div>
          <button className={'nav-link '+(page==='home'?'active':'')} onClick={()=>P('home')}>
            <span className="nav-icon">⌂</span>Главная
          </button>
          <div className="nav-caption">ЛАБОРАТОРИИ · {modules.length}</div>
          {modules.map(([id,icon,title])=>(
            <button key={id} className={'nav-link '+(page===id?'active':'')} aria-current={page===id?'page':undefined} onClick={()=>P(id)}>
              <span className={'symbol '+id}>{icon}</span>{title}
            </button>
          ))}
          <div className="nav-caption">ПРЕПОДАВАТЕЛЮ</div>
          <button className={'nav-link '+(page==='admin'?'active':'')} onClick={()=>{AM('m');P('admin')}}>
            <span className="nav-icon">▤</span>Банк заданий
          </button>
        </nav>
        <div className="sidebar-bottom">СЛОВО · Русский язык</div>
      </aside>
      <div className="app-workspace">
        <header className="app-topbar">
          <button className="mobile-menu" aria-label="Открыть меню" aria-expanded={nav} onClick={()=>Nav(!nav)}>☰</button>
          <div className="page-heading">
            <small>{subTitle?`СЛОВО · ${pageTitle.toUpperCase()}`:'СЛОВО / ПЛАТФОРМА'}</small>
            <b>{subTitle||pageTitle}</b>
          </div>
          <span className="space"/>
          <div className="top-controls">
            <button type="button" className="ico" disabled={!canHome} title="Главная" aria-label="Главная" onClick={()=>P('home')}>
              {ICONS.home}<span>Главная</span>
            </button>
            <button type="button" className="ico" disabled={!canBack} title="Назад" aria-label="Назад" onClick={onBack}>
              {ICONS.back}<span>Назад</span>
            </button>
            <button type="button" className="ico" disabled={!canRedo} title="Заново" aria-label="Заново" onClick={onRedo}>
              {ICONS.redo}<span>Заново</span>
            </button>
            <button type="button" className="ico" disabled={!canSettings} title="Настройки" aria-label="Настройки" onClick={onSettings}>
              {ICONS.set}<span>Настройки</span>
            </button>
            <button type="button" className="ico ico-only" title={muted?'Включить звук':'Выключить звук'} aria-label={muted?'Включить звук':'Выключить звук'} aria-pressed={!muted} onClick={()=>setMuted(!muted)}>
              {muted?ICONS.off:ICONS.on}
            </button>
            <button type="button" className="ico ico-only" title="Тема" aria-label="Тема" onClick={()=>D(!dark)}>
              <span className="theme-glyph" aria-hidden="true">{dark?'☀':'☾'}</span>
            </button>
            <button type="button" className="ico ico-only" title="Во весь экран" aria-label="Во весь экран" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}>
              {ICONS.full}
            </button>
          </div>
        </header>
        <div className={'app-content '+(['m','p'].includes(page)?'embedded':'')}>
          {page==='404'?<main className="not-found"><section className="panel"><div className="error-code">404</div><h1>Страница не найдена</h1><p>Возможно, адрес введён неверно или страница была удалена.</p><button className="active" onClick={()=>P('home')}>← На главную</button></section></main>:page==='home'?<main className="home-main"><div className="hero"><small>ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ</small><h1>Русский язык.<br/>Открывай. Исследуй.</h1><p>Исследуйте русский язык: от звуков и строения слова до смысла и грамотной речи.</p></div><div className="home-section-title"><div><small>УЧИТЕСЬ В СВОЁМ ТЕМПЕ</small><h2>Выберите лабораторию</h2></div><span>{modules.length} лабораторий</span></div><div className="cards">{modules.map(([id,icon,title,desc])=><button type="button" className="lab-card" key={id} onClick={()=>P(id)}><span className={'symbol '+id}>{icon}</span><h2>{title}</h2><p>{desc}</p><span className="card-arrow" aria-hidden="true">↗</span></button>)}</div></main>:page==='m'||page==='p'?<iframe ref={iframeRef} key={page} src={page==='m'?'/morfemika.html':'/fonetika.html'} title={page==='m'?'Морфемная лаборатория':'Фонетическая лаборатория'} allowFullScreen onLoad={()=>iframeRef.current?.contentWindow?.postMessage({type:'slovo:sound',sound:!muted},'*')}/>:page==='admin'?<Admin initialModule={adminModule}/>:page==='g'?<Morphology muted={muted} onHome={()=>P('home')} controlRef={labControlRef}/>:page==='l'?<Lexicology muted={muted} onHome={()=>P('home')} controlRef={labControlRef}/>:page==='o'?<Orthography muted={muted} onHome={()=>P('home')} controlRef={labControlRef}/>:page==='u'?<Punctuation muted={muted} onHome={()=>P('home')} controlRef={labControlRef}/>:<Syntax muted={muted} onBank={()=>{AM("s");P("admin")}} onHome={()=>P('home')} controlRef={labControlRef}/>}
        </div>
        <footer className="platform-credit">Разработчик платформы: <a href="https://t.me/rakhmatulloshermatov">@rakhmatulloshermatov</a> <span> · Преподаватель: <a href="https://t.me/domla56">@domla56</a></span></footer>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(console.error));
