import React,{useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowUpRight,Download,Plus,Pencil,Trash2,X,Users,Wallet,MapPin,Target} from 'lucide-react';
import Header from '../components/ui/Header';
import {useProjects,amounts,labels,fields,states,fmt,percent,totals,unique,download,validate} from './store';
import './board.css';

function Editor({item,commit,close}){
  const dialog=useRef(null);
  const [error,setError]=useState('');
  React.useEffect(()=>{dialog.current.showModal();},[]);
  function submit(e){
    e.preventDefault();
    const values=Object.fromEntries(new FormData(e.currentTarget));
    for(const k of amounts)values[k]=Number(values[k]);
    for(const k of ['title','city','description'])values[k]=values[k].trim();
    try{
      commit({...values,id:item.id||Date.now().toString(36),demo:!!item.demo});
      close();
    }catch(err){setError(err.message);}
  }
  return <dialog ref={dialog} onCancel={close} aria-label="Édition du projet">
    <form onSubmit={submit}>
      <div className="ma-row"><h2>{item.id?'Modifier le projet':'Nouveau projet'}</h2><button type="button" aria-label="Fermer" onClick={close}><X/></button></div>
      <div className="ma-form">
        {[['title','Nom du projet'],['city','Ville au Maroc'],['field','Domaine',fields],['status','État',states],['date','Date de début']].map(([k,label,options])=>
          <label key={k}>{label}{options?<select name={k} defaultValue={item[k]}>{options.map(o=><option key={o}>{o}</option>)}</select>:
          <input name={k} type={k==='date'?'date':'text'} required maxLength={80} defaultValue={item[k]}/>}</label>)}
        {amounts.map((k,i)=><label key={k}>{labels[i]}<input name={k} required type="number" min={i?0:1} max={1e10} defaultValue={item[k]??(i?0:'')}/></label>)}
      </div>
      <label>Description<textarea name="description" defaultValue={item.description} maxLength={2000} required/></label>
      {item.demo&&<p>Ce projet restera identifié comme exemple.</p>}
      <p role="alert">{error}</p><button className="ma-primary">Enregistrer</button>
    </form>
  </dialog>;
}

export function Ring({data}){
  const n=percent(data.raised,data.goal);
  return <div className="ma-ring" style={{'--progress':Math.min(100,n)+'%'}}><div><b>{n}%</b>collectés</div></div>;
}
export function Cards({list}){
  return <div className="ma-cards">{list.map(p=><Link key={p.id} to={'/projects-gallery?project='+p.id}>
    <small>{p.city} · {p.field}{p.demo?' · Exemple':''}</small>
    <h3>{p.title} <ArrowUpRight size={18}/></h3>
    <p>{p.description}</p><progress value={p.raised} max={p.goal}/>
    <b>{fmt(p.raised)} / {fmt(p.goal)} MAD</b><span>{p.status}</span>
  </Link>)}</div>;
}
export default function Board({gallery=false}){
  const {list,save,error}=useProjects();
  const [params,setParams]=useSearchParams();
  const [editing,edit]=useState(null);
  const [filters,filter]=useState({});
  const [tab,setTab]=useState('Projets');
  const [message,notify]=useState('');
  const [sort,order]=useState('date');
  const selected=list.find(p=>p.id===params.get('project'));
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const rows=list.filter(p=>['city','field','status'].every(k=>!filters[k]||filters[k]===p[k])&&
    normalize([p.title,p.description,p.city].join(' ')).includes(normalize(filters.q||'')))
    .sort((a,b)=>sort==='date'?b.date.localeCompare(a.date):b[sort]-a[sort]);
  const total=totals(rows);
  function update(next){
    save(next);filter({});notify('Modifications enregistrées dans ce navigateur.');
  }
  function remove(ids){
    if(!confirm('Retirer '+ids.length+' projet(s) de ce navigateur ?'))return;
    try{update(list.filter(p=>!ids.includes(p.id)));}catch(e){notify(e.message);}
  }
  async function restore(e){
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      const incoming=validate(JSON.parse(await file.text()));
      if(confirm('Remplacer les projets locaux par les '+incoming.length+' projets du fichier ?'))update(incoming);
    }catch{notify('Import impossible. Utilisez une sauvegarde JSON AMJ valide.');}
  }
  const demos=list.filter(p=>p.demo);
  const group=tab==='Villes'?'city':'field';
  return <><Header/><main className="ma">
    <div className="ma-wrap">
      <small>AMJ &nbsp; / &nbsp; Maroc</small>
      {!gallery&&<Link to="/membres" className="ma-primary" style={{marginLeft:18}}>Espace membres <ArrowUpRight size={16}/></Link>}
      <div className="ma-row"><h1>{gallery?'Nos projets':'Tableau de bord'}</h1>
        {gallery?<Link className="ma-primary" to="/contact-connect?type=project">Proposer un projet <ArrowUpRight size={18}/></Link>:
        <div className="ma-buttons"><button onClick={()=>download(rows,true)}><Download size={17}/>CSV</button>
          <Link className="ma-primary" to="/tresorerie">Trésorerie <ArrowUpRight size={16}/></Link>
          <Link className="ma-primary" to="/agenda">Agenda <ArrowUpRight size={16}/></Link>
          <Link className="ma-primary" to="/cartes">Cartes de membre <ArrowUpRight size={16}/></Link>
          <button className="ma-primary" onClick={()=>edit({})}><Plus size={18}/>Nouveau projet</button></div>}
      </div>
      <p>{gallery?'Découvrez nos actions au Maroc.':'Espace local · Les modifications restent dans ce navigateur.'} {demos.length>0&&'Les chiffres incluent des exemples fictifs.'}</p>
      <p role="status">{error||message}</p>
      {params.has('project')&&!selected&&<p>Projet introuvable sur cet appareil. <button onClick={()=>setParams({})}>Retour</button></p>}
      {selected&&<article className="ma-panel">
        <div className="ma-row"><small>{selected.city} · {selected.date} · {selected.status} {selected.demo?'· Exemple':''}</small>
          <button onClick={()=>setParams({})} aria-label="Fermer"><X/></button></div>
        <h2>{selected.title}</h2><p>{selected.description}</p>
        <div className="ma-form">{amounts.map((k,i)=><div key={k}>{labels[i]} <b>{fmt(selected[k])}</b></div>)}</div>
        <div className="ma-buttons">{[['volunteer','Devenir bénévole'],['donation','Soutenir ce projet']].map(([type,label])=>
          <Link className="ma-primary" key={type} to={'/contact-connect?type='+type+'&subject='+encodeURIComponent(selected.title)}>{label}</Link>)}</div>
      </article>}
      <div className="ma-tools">
        <input type="search" placeholder="Chercher un projet…" aria-label="Chercher" value={filters.q||''} onChange={e=>filter({...filters,q:e.target.value})}/>
        {[['city','Toutes les villes'],['field','Tous les domaines'],['status','Tous les états']].map(([k,label])=>
          <select key={k} aria-label={label} value={filters[k]||''} onChange={e=>filter({...filters,[k]:e.target.value})}>
            <option value="">{label}</option>{unique(list,k).map(v=><option key={v}>{v}</option>)}
          </select>)}
        <select aria-label="Trier" value={sort} onChange={e=>order(e.target.value)}><option value="date">Plus récents</option><option value="raised">Collecte</option><option value="people">Bénéficiaires</option></select>
        <button onClick={()=>filter({})}>Effacer</button>
      </div>
      {!rows.length&&<p>Aucun projet. Effacez les filtres ou ajoutez une action dans le tableau de bord.</p>}
      {gallery?<Cards list={rows}/>:<>
        <div className="ma-kpis">{[[Target,'Projets en cours',rows.filter(p=>p.status==='En cours').length],[Users,'Bénéficiaires',total.people],[MapPin,'Villes',unique(rows,'city').length],[Wallet,'Collecte en MAD',total.raised]].map(([Icon,label,n])=>
          <div key={label}><Icon size={21}/><b>{fmt(n)}</b>{label}</div>)}</div>
        <div className="ma-charts">
          <section><h2>Financement</h2><div className="ma-row"><Ring data={total}/><div>
            {['goal','raised','spent'].map((k,i)=><p key={k}>{labels[i]} <b>{fmt(total[k])}</b></p>)}
            <p>Solde <b>{fmt(total.raised-total.spent)} MAD</b></p></div></div></section>
          <section><h2>Bénéficiaires par ville</h2>
            {unique(rows,'city').map(city=>{
              const n=totals(rows.filter(p=>p.city===city)).people;
              return <button className="ma-bar" key={city} onClick={()=>filter({...filters,city:filters.city?'':city})}>
                <span>{city}</span><progress max={total.people||1} value={n}/><b>{fmt(n)}</b></button>;
            })}</section>
        </div>
        <div className="ma-buttons">{['Projets','Finances','Bénévolat','Villes','Domaines'].map(t=>
          <button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div>
        <div className="ma-panel">
          <h2>{tab} · {rows.length} projet(s)</h2>
          {tab==="Finances"&&<p>Les budgets des projets sont distincts du journal de caisse. <Link className="underline" to="/tresorerie">Consulter la trésorerie</Link></p>}
          {tab==='Bénévolat'&&<p>{fmt(total.hours)} heures · {fmt(total.volunteers)} participations, une même personne peut intervenir sur plusieurs projets.</p>}
          {['Villes','Domaines'].includes(tab)?unique(rows,group).map(name=>{
            const items=rows.filter(p=>p[group]===name),t=totals(items);
            return <div className="ma-entry" key={name}><b>{name}</b><span>{items.length} projet(s)</span><span>{fmt(t.people)} bénéficiaires</span><span>{fmt(t.raised)} MAD</span></div>;
          }):rows.map(p=><div key={p.id} className="ma-entry">
            <Link to={'/projects-gallery?project='+p.id}><b>{p.title}</b><p>{p.city} · {p.date} {p.demo?'· Exemple':''}</p></Link>
            {tab==='Projets'?<><span>{p.status}</span><span>{p.people} bénéficiaires</span></>:
              tab==='Finances'?<><span>{fmt(p.raised)} / {fmt(p.goal)} MAD</span><span>Solde {fmt(p.raised-p.spent)} MAD</span></>:
              <><span>{p.volunteers} bénévoles</span><span>{p.hours} h</span></>}
            <div className="ma-buttons"><button aria-label={'Modifier '+p.title} onClick={()=>edit(p)}><Pencil size={16}/></button>
              <button aria-label={'Retirer '+p.title} onClick={()=>remove([p.id])}><Trash2 size={16}/></button></div>
          </div>)}
        </div>
        <div className="ma-buttons">
          <button onClick={()=>download(list)}>Sauvegarder tout en JSON</button>
          <label>Restaurer une sauvegarde <input type="file" accept=".json" onChange={restore}/></label>
          {!!demos.length&&<button onClick={()=>remove(demos.map(p=>p.id))}>Retirer les exemples</button>}
        </div>
        {editing&&<Editor item={editing} close={()=>edit(null)} commit={p=>update(editing.id?list.map(v=>v.id===p.id?p:v):[p,...list])}/>}
      </>}
    </div>
  </main></>;
}
