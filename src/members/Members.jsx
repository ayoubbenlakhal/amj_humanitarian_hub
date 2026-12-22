import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,Users,Clock,UserCheck,UserX,LogOut,RefreshCw} from 'lucide-react';
import Header from '../components/ui/Header';
import {db,directory} from './client';
import './members.css';

const roles={member:'Membre',secretary:'Secrétaire',treasurer:'Trésorier',president:'Président'};
const states={pending:'En attente',active:'Actif',suspended:'Suspendu'};
const samples=[
  ['Présidence AMJ','Rabat','president','active'],
  ['Salma A.','Marrakech','member','pending'],
  ['Amine B.','Casablanca','member','active'],
  ['Nora C.','Fès','secretary','active'],
  ['Ali D.','Agadir','member','suspended'],
  ['Yasmine E.','Tanger','treasurer','active']
].map(([full_name,city,member_role,state],i)=>({full_name,city,member_role,state,id:String(i),revision:0}));

function SignIn(){
  const [message,set]=useState('');
  const [busy,wait]=useState(false);
  async function send(e){
    e.preventDefault();
    const email=e.currentTarget.elements.email.value.trim();
    wait(true);
    try{
      const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:window.location.origin+'/membres'}});
      if(error)throw error;
      set('Consultez votre boîte mail. Ouvrez le lien dans ce navigateur pour continuer.');
    }catch{set('Envoi impossible. Patientez un instant et vérifiez la configuration de Supabase.');}
    finally{wait(false);}
  }
  return <form className="ma-panel" onSubmit={send}>
    <h2>Connexion ou première inscription</h2>
    <p>Un lien personnel permet de vous connecter sans mot de passe.</p>
    <label>Adresse e-mail<input name="email" type="email" autoComplete="email" required/></label>
    <button disabled={busy} className="ma-primary">{busy?'Envoi…':'Recevoir mon lien'} <ArrowRight size={16}/></button>
    <p role="status">{message}</p>
  </form>;
}

function Space({user,demo,exit}){
  const [rows,setRows]=useState(demo?samples:null);
  const [note,say]=useState('');
  const [busy,wait]=useState(false);
  const [q,search]=useState('');
  const [filter,choose]=useState('');
  const me=rows?.find(r=>r.id===user.id);
  const office=me?.state==='active'?me.member_role:null;
  const canList=office&&office!=='member';
  const visible=(rows||[]).filter(r=>(!filter||filter===r.state)&&
    [r.full_name,r.city,roles[r.member_role]].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  async function refresh(){
    if(demo)return;
    wait(true);
    try{setRows(await directory());say('');}
    catch{setRows(null);say('Chargement impossible. Vérifiez la connexion, la session et le script SQL.');}
    finally{wait(false);}
  }
  useEffect(()=>{refresh();},[]);
  async function save(fn,args){
    wait(true);say('');
    try{
      const {error}=await db.rpc(fn,args);
      if(error)throw error;
      setRows(await directory());
      say('Registre actualisé.');
    }catch{setRows(null);say('Vérification nécessaire. Actualisez le registre avant de réessayer.');}
    finally{wait(false);}
  }
  function review(row,state,role){
    if(!window.confirm(row.full_name+' · '+roles[role]+' · '+states[state]+' — Confirmer ?'))return;
    if(demo){
      setRows(rows.map(r=>r.id===row.id?{...r,state,member_role:role}:r));
      return;
    }
    save('amj_review',{p_id:row.id,p_state:state,p_role:role,p_revision:row.revision});
  }
  function profile(e){
    e.preventDefault();
    const values=new FormData(e.currentTarget);
    const p_name=values.get('full_name').trim(),p_city=values.get('city').trim();
    if(Math.min(p_name.length,p_city.length)<2){say('Précisez votre nom et votre ville.');return;}
    save('amj_profile',{p_name,p_city});
  }
  return <>
    <div className="ma-row">
      <p>{demo?'Simulation · Profils fictifs, modifications temporaires.':user.email}</p>
      <div className="ma-buttons">
        {!demo&&<button disabled={busy} onClick={refresh}><RefreshCw size={16}/>Actualiser</button>}
        <button onClick={exit}><LogOut size={16}/>{demo?'Fermer la démo':'Déconnexion'}</button>
      </div>
    </div>
    <p role="status">{busy?'Chargement…':note}</p>
    {rows&&<>
      {me&&<div className="member-band"><div><small>{roles[me.member_role]} · {states[me.state]}</small>
        <h2>{me.full_name}</h2>{me.city} · Maroc</div>
        {office&&<Link to="/impact-dashboard">Tableau de bord →</Link>}
      </div>}
      {me?.state==='pending'&&<p>Votre demande doit être validée par le bureau de l’association.</p>}
      {me?.state==='suspended'&&<p>Accès suspendu. Contactez le bureau AMJ.</p>}
      {!demo&&me?.state!=='suspended'&&<details open={!me} className="ma-panel">
        <summary>{me?'Modifier mon profil':'Demander mon adhésion'}</summary>
        <form onSubmit={profile} key={me?.revision??'new'}>
          <div className="ma-form">
            <label>Nom complet<input name="full_name" required minLength={2} maxLength={90} defaultValue={me?.full_name}/></label>
            <label>Ville au Maroc<input name="city" required minLength={2} maxLength={70} defaultValue={me?.city}/></label>
          </div>
          <p>Votre nom et votre ville seront visibles par les responsables autorisés de l’association.</p>
          <button className="ma-primary" disabled={busy}>{me?'Enregistrer':'Envoyer ma demande'}</button>
        </form>
      </details>}
      {canList&&<>
        <div className="ma-kpis">{[['',Users,'Profils visibles'],['active',UserCheck,'Actifs'],['pending',Clock,'En attente'],['suspended',UserX,'Suspendus']].filter(([s])=>office!=='treasurer'||!s||s==='active').map(([s,Icon,label])=>
          <button key={s} aria-pressed={filter===s} onClick={()=>choose(s)}><Icon/><b>{rows.filter(r=>!s||r.state===s).length}</b>{label}</button>)}</div>
        <section className="ma-panel">
          <div className="ma-row"><h2>Registre des membres</h2>
            <input aria-label="Recherche" type="search" placeholder="Nom, ville ou rôle" value={q} onChange={e=>search(e.target.value)}/></div>
          {!visible.length&&<p>Aucun profil pour cette sélection.</p>}
          {visible.map(r=>{
            const manage=r.id!==me.id&&r.member_role!=='president'&&
              (office==='president'||(office==='secretary'&&r.member_role==='member'));
            return <div key={r.id} className="member-line">
              <div><b>{r.full_name}</b><p>{r.city}</p></div>
              <span data-state={r.state}>{states[r.state]}</span>
              {manage&&office==='president'&&r.state==='active'?
                <select aria-label={'Rôle de '+r.full_name} disabled={busy} value={r.member_role}
                  onChange={e=>review(r,r.state,e.target.value)}>
                  {Object.keys(roles).filter(k=>k!=='president').map(k=><option key={k} value={k}>{roles[k]}</option>)}
                </select>:<span>{roles[r.member_role]}</span>}
              <div className="ma-buttons">{manage&&<>
                {r.state!=='active'&&<button disabled={busy} className="ma-primary" onClick={()=>review(r,'active',r.member_role)}>{r.state==='pending'?'Valider':'Réactiver'}</button>}
                {r.state!=='suspended'&&<button disabled={busy} onClick={()=>review(r,'suspended',r.member_role)}>Suspendre</button>}
              </>}</div>
            </div>;
          })}
        </section>
      </>}
    </>}
  </>;
}

export default function Members(){
  const [user,set]=useState(undefined);
  const [demo,show]=useState(false);
  const [notice,alertUser]=useState('');
  useEffect(()=>{
    if(!db)return;
    const {data}=db.auth.onAuthStateChange((event,session)=>{
      set(session?.user||null);
      if(event==='INITIAL_SESSION'&&!session&&window.location.hash.includes('error'))alertUser('Lien invalide ou expiré.');
    });
    return ()=>data.subscription.unsubscribe();
  },[]);
  async function logout(){
    const {error}=await db.auth.signOut({scope:'local'});
    if(error)alertUser('Déconnexion impossible. Réessayez.');
  }
  return <><Header/><main className="ma amj-members"><div className="ma-wrap">
    <small>AMJ / MAROC</small><h1>Espace membres</h1>
    <p role="alert">{notice}</p>
    {!db?demo?<Space user={{id:'0'}} demo exit={()=>show(false)}/>:
      <section className="ma-panel"><h2>Découvrez le registre</h2>
        <p>La connexion Supabase reste à configurer. Consultez AMJ-MEMBRES.md dans le projet.</p>
        <button className="ma-primary" onClick={()=>show(true)}>Essayer avec des profils fictifs <ArrowRight size={16}/></button>
      </section>:user===undefined?<p>Vérification de la session…</p>:user?<Space key={user.id} user={user} exit={logout}/>:<SignIn/>}
  </div></main></>;
}
