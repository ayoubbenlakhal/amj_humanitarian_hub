import {useEffect,useState} from 'react';

const key='amj.maroc.v1';
export const fields=['Éducation','Santé','Solidarité','Environnement','Culture'];
export const states=['Planifié','En cours','Terminé'];
export const amounts=['goal','raised','spent','people','volunteers','hours'];
export const labels=['Objectif (MAD)','Collecté (MAD)','Dépensé (MAD)','Bénéficiaires','Bénévoles','Heures de bénévolat'];
export const example=[
  ['Cartables solidaires','Marrakech',0,1,'2026-09-02',30000,22400,14300,160,24,180,'Préparer des kits scolaires et les distribuer aux familles.'],
  ['Caravane santé','Taroudant',1,1,'2026-11-15',45000,31200,19300,310,17,238,'Organiser des consultations de proximité avec des professionnels de santé.'],
  ['Hiver solidaire','Azilal',2,0,'2027-01-10',24000,9500,0,0,12,32,'Collecter des vêtements chauds et des couvertures.'],
  ['Littoral propre','Agadir',3,2,'2026-06-06',8000,8000,7650,85,36,144,'Nettoyer la plage et sensibiliser les visiteurs au tri des déchets.'],
  ['Lecture de quartier','Rabat',4,1,'2026-10-14',12000,8600,5100,96,9,84,'Animer des ateliers de lecture et constituer une petite bibliothèque.'],
  ['Paniers solidaires','Casablanca',2,2,'2026-03-08',20000,20000,20000,240,20,160,'Préparer des paniers alimentaires avec les associations de quartier.']
].map(([title,city,field,status,date,goal,raised,spent,people,volunteers,hours,description],i)=>({
  id:String(i+1),title,city,field:fields[field],status:states[status],date,goal,raised,spent,people,volunteers,hours,description,demo:true
}));
export const fmt=n=>n.toLocaleString('fr-FR');
export const percent=(a,b)=>b?Math.round(100*a/b):0;
export const totals=list=>Object.fromEntries(amounts.map(k=>[k,list.reduce((n,p)=>n+p[k],0)]));
export const unique=(list,k)=>[...new Set(list.map(p=>p[k]))].sort((a,b)=>a.localeCompare(b,'fr'));
export function validate(data){
  if(!Array.isArray(data)||new Set(data.map(p=>p.id)).size!==data.length||!data.every(p=>
    typeof p.id==='string'&&/^[a-z0-9-]+$/i.test(p.id)&&
    ['title','city','description'].every(k=>typeof p[k]==='string'&&p[k].trim())&&
    typeof p.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&Number.isFinite(Date.parse(p.date))&&
    fields.includes(p.field)&&states.includes(p.status)&&typeof p.demo==='boolean'&&
    amounts.every(k=>Number.isSafeInteger(p[k])&&p[k]>=0&&p[k]<=1e10)&&p.goal>0
  ))throw Error('Données non valides. Vérifiez les champs et le fichier de sauvegarde.');
  return data;
}
function read(){
  try {return {list:validate(JSON.parse(localStorage.getItem(key)??JSON.stringify(example)))};}
  catch{return {list:[],error:'Lecture impossible. Vérifiez le stockage de ce navigateur avant de modifier les données.'};}
}
export function useProjects(){
  const [data,set]=useState(read);
  useEffect(()=>{
    const sync=e=>{if(e.key===key||!e.key)set(read());};
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  function save(list){
    validate(list);
    if(data.error)throw Error(data.error);
    if(JSON.stringify(read().list)!==JSON.stringify(data.list))throw Error('Actualisez la page avant de continuer.');
    try{localStorage.setItem(key,JSON.stringify(list));}
    catch{throw Error('Enregistrement impossible. Vérifiez le stockage local.');}
    set({list});
  }
  return {...data,save};
}
export function download(list,csv=false){
  const rows=[['Projet','Ville','Domaine','État','Date',...labels,'Description','Exemple'],...list.map(p=>
    [p.title,p.city,p.field,p.status,p.date,...amounts.map(k=>p[k]),p.description,p.demo?'Oui':'Non'])];
  const quote=v=>'"'+String(v).replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"';
  const text=csv?'\ufeff'+rows.map(row=>row.map(quote).join(';')).join('\r\n'):JSON.stringify(list,null,2);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type:csv?'text/csv;charset=utf-8':'application/json'}));
  link.download='AMJ-Maroc-'+new Date().toISOString().slice(0,10)+(csv?'.csv':'.json');
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
