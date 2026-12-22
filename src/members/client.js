import {createClient} from '@supabase/supabase-js';

const url=import.meta.env.VITE_SUPABASE_URL?.trim();
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const db=/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url||'') &&
  /^sb_publishable_[a-zA-Z0-9_-]+$/.test(key||'')
  ?createClient(url,key,{auth:{flowType:'pkce'}}):null;

export async function directory(){
  const all=[];
  for(let start=0;;){
    const {data,error}=await db.from('amj_members').select('*')
      .order('joined_at',{ascending:false}).order('id').range(start,start+249);
    if(error)throw error;
    if(!data.length)return all;
    all.push(...data);
    start+=data.length;
  }
}
