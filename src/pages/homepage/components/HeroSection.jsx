import {useLanguage} from "../../../explore/Language";
import React, {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, ArrowUpRight, Pause, Play, Globe2} from 'lucide-react';
import {useReducedMotion} from 'framer-motion';
import Atlas from './Atlas';
import {useProjects,totals} from '../../../maroc/store';
import './hero.css';

const stories=[
  ['Ensemble,','pour le Maroc.','Avec AMJ, les jeunes bénévoles se mobilisent près de chez eux pour l’éducation, la santé et la solidarité au Maroc.'],
  ['Apprendre','ensemble.','Des fournitures scolaires aux ateliers de lecture, les bénévoles peuvent aider les élèves de leur quartier à apprendre ensemble.'],
  ['La santé','pour tous.','Au Maroc, vous pouvez aider à préparer une caravane médicale ou accompagner les familles lors de leur visite.']
];

function Impact({value,label,paused}){
  const [count,setCount]=useState(paused?value:0);
  useEffect(()=>{
    if(paused){setCount(value);return;}
    const start=performance.now();
    let frame;
    function tick(now){
      const t=Math.min(1,Math.max(0,(now-start)/1350));
      setCount(Math.round(value*(1-(1-t)**3)));
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value,paused]);
  return <div><b>{count.toLocaleString('fr-FR')}</b>{label}</div>;
}

export default function HeroSection(){
  const {ar}=useLanguage();
  const {list}=useProjects();
  const sum=totals(list);
  const reduced=useReducedMotion();
  const [paused,setPaused]=useState(Boolean(reduced));
  const [index,setIndex]=useState(0);
  useEffect(()=>{if(reduced)setPaused(true);},[reduced]);
  useEffect(()=>{
    if(paused)return;
    const timer=setInterval(()=>setIndex(i=>(i+1)%stories.length),10000);
    return ()=>clearInterval(timer);
  },[paused]);
  const slides=ar?[
  ["معاً","من أجل المغرب","يجتمع شباب جمعية طموح الشباب لدعم التعليم والصحة والتضامن في مدنهم وقراهم."],
  ["نتعلّم","معاً","من تجهيز المحافظ المدرسية إلى تنظيم ورشات القراءة، يمكن لكل متطوع مساعدة تلاميذ حيّه."],
  ["الصحة","للجميع","ساهم في تنظيم قافلة طبية أو مرافقة الأسر أثناء الاستشارات في منطقتك."]
  ]:stories;
  const [first,second,body]=slides[index];
  return <section className="amj-hero" data-paused={paused} aria-label={ar?"مهمتنا":"Missions AMJ"}>
    <div className="amj-layout">
      <div className="amj-intro">
        <div className="amj-kicker"><Globe2 size={17}/> {ar?"جمعية طموح الشباب · المغرب":"Association Ambition Jeunes · Maroc"}</div>
        <div key={index} className="amj-story">
          <h1>{first}<br/><em>{second}</em></h1>
          <p>{body}</p>
        </div>
        <div className="amj-actions">
          <Link to="/projects-gallery">{ar?"مشاريعنا":"Nos projets"} <ArrowRight size={19}/></Link>
          <Link to="/contact-connect?type=volunteer">{ar?"تطوّع معنا":"Devenir bénévole"} <ArrowUpRight size={19}/></Link>
        </div>
        <div className="amj-slides">
          <button aria-label={paused?(ar?"تشغيل":"Lire le diaporama"):(ar?"إيقاف مؤقت":"Mettre en pause")} onClick={()=>setPaused(!paused)}>
            {paused?<Play size={15}/>:<Pause size={15}/>}
          </button>
          {slides.map(([a,b],i)=><button key={a} aria-label={a+' '+b} aria-pressed={i===index}
            onClick={()=>{setIndex(i);setPaused(true);}}><span/></button>)}
        </div>
      </div>
      <Atlas/>
    </div>
    <Link className="amj-impact" to="/explorer">
      <Impact value={sum.people} label={ar?"المستفيدون":"Personnes accompagnées"} paused={paused}/>
      <Impact value={list.filter(p=>p.status==='En cours').length} label={ar?"المشاريع الجارية":"Projets actifs"} paused={paused}/>
      <Impact value={sum.hours} label={ar?"ساعات التطوع":"Heures de bénévolat"} paused={paused}/>
      <strong>{list.some(p=>p.demo)?(ar?"أرقام تجريبية":"Impact · Démo"):(ar?"أثرنا":"Notre impact")} <ArrowUpRight size={18}/></strong>
    </Link>
  </section>;
}
