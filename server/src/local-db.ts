import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import type {Express} from 'express';

// In-memory only. No URL, API key, Supabase client, or arbitrary SQL endpoint.
const methods:Record<string,string[]>={
  wish_board:['p_before','p_before_id'],wish_save:['p_expected','p_nickname','p_body','p_color'],
  wish_delete:['p_expected'],wish_cheer:['p_wish','p_kind','p_expected'],wish_report:['p_wish'],
  wish_notices:['p_seen'],lip_begin:['p_nickname'],lip_finish:['p_id','p_score','p_layers'],lip_today:['p_known']
};
export async function localDB(app:Express){
  const db=new PGlite();
  await db.exec(`create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid')::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as $$select '{"is_anonymous":true}'::jsonb$$;`);
  for(const file of ['20261227112500_wish_board','20261227115300_wish_interactions','20261228090000_lip_stack'])
    await db.exec(await readFile(new URL('../../supabase/migrations/'+file+'.sql',import.meta.url),'utf8'));
  const users=new Map<string,string>();
  app.use((req,res,next)=>{
    let token=req.headers.cookie?.match(/(?:^|; *)villageLocal=([a-f0-9-]{36})/)?.[1];
    if(!token||!users.has(token)){
      token=randomUUID();users.set(token,randomUUID());
      res.cookie('villageLocal',token,{httpOnly:true,sameSite:'strict'});
    }
    res.locals.user=users.get(token);
    next();
  });
  app.post('/local-rpc',async(req,res)=>{
    const {name,args}=req.body??{};
    if(typeof name!=='string'||!Object.hasOwn(methods,name)||!args){res.sendStatus(400);return}
    const keys=methods[name],uid=res.locals.user;
    try{
      const result=await db.transaction(async t=>{
        await t.query('insert into auth.users values($1) on conflict do nothing',[uid]);
        await t.query("select set_config('test.uid',$1,true)",[uid]);
        await t.exec('set local role authenticated');
        const sql='select public.'+name+'('+keys.map((_,i)=>'$'+(i+1)).join(',')+') as result';
        return (await t.query<{result:unknown}>(sql,keys.map(k=>k==='p_layers'?JSON.stringify(args[k]):args[k]??null))).rows[0].result;
      });
      res.json(result??null);
    }catch(e){
      const message=e instanceof Error?e.message:'';
      res.status(400).json({error:/^(wish|lip)_[a-z_]+$/.test(message)?message:'invalid'});
    }
  });
  return db;
}
