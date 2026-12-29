// Offline integration test. Run with @electric-sql/pglite available on NODE_PATH.
// The DB and simulated JWT claims exist only in this process, never on Supabase.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');
const db = new PGlite();
const migration = readFileSync('supabase/migrations/20261227112500_wish_board.sql', 'utf8');
const a = '11111111-1111-4111-8111-111111111111', b = '22222222-2222-4222-8222-222222222222';
const query = async (sql, params = []) => (await db.query(sql, params)).rows[0]?.result;
const as = (id, guest = true) => db.exec(`reset role; set test.uid='${id}'; set test.guest='${guest}';
  set role ${id ? 'authenticated' : 'anon'};`);
const board = () => query('select public.wish_board() result');
const save = (id = null, body = '새해 행복 가득', nick = '딸기', color = 2) =>
  query('select public.wish_save($1,$2,$3,$4) result', [id, nick, body, color]);
const remove = id => query('select public.wish_delete($1) result', [id]);

try {
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',current_setting('test.guest',true)::boolean)$$;
    insert into auth.users values ('${a}'),('${b}');`);
  const c='33333333-3333-4333-8333-333333333333', d='44444444-4444-4444-8444-444444444444';
  await db.exec(`insert into auth.users values ('${c}'),('${d}');`);
  await db.exec(migration);
  await as(a);
  const {id}=await save();
  await db.exec('reset role');
  await db.exec(readFileSync('supabase/migrations/20261227115300_wish_interactions.sql','utf8'));
  const cheer=(kind,expected,target=id)=>query('select public.wish_cheer($1,$2,$3) result',[target,kind,expected]);
  const report=(target=id)=>query('select public.wish_report($1) result',[target]);
  const notices=(seen=null)=>query('select public.wish_notices($1) result',[seen]);
  const totals=async()=>{await db.exec('reset role');return query(`select jsonb_build_array(
    (select count(*) from public.wish_cheers),(select count(*) from public.wish_reports)) result`)};
  await as('');
  for(const task of [()=>cheer(1,0),()=>report(),()=>notices()])await assert.rejects(task(),/permission denied/);
  await as(a,false);
  await assert.rejects(report(),/wish_auth/);
  await as(a);
  assert.deepEqual((await board()).mine.counts,[0,0,0]);
  for(const t of ['wish_cheers','wish_reports']){
    for(const sql of [`select * from public.${t}`,`insert into public.${t} default values`,
      `delete from public.${t}`,`update public.${t} set actor_id='${b}'`])
      await assert.rejects(db.exec(sql),/permission denied/);
  }
  await assert.rejects(cheer(1,0),/wish_unavailable/);
  await assert.rejects(report(),/wish_unavailable/);
  await as(b);
  for(const pair of [[0,0],[null,0],[4,0],[1,null],[1,4]])await assert.rejects(cheer(...pair),/wish_invalid/);
  assert.deepEqual((await cheer(1,0)).counts,[1,0,0]);
  await assert.rejects(cheer(1,0),/wish_conflict/);
  assert.equal((await board()).items[0].choice,1);
  assert.deepEqual((await notices()).entries,[]);
  await as(a);
  const old=(await notices()).entries[0];
  assert.equal(old.kind,1);
  await as(b);
  assert.deepEqual((await cheer(2,1)).counts,[0,1,0]);
  await as(a);
  await notices([old.receipt]);
  const next=(await notices()).entries[0];
  assert.equal(next.kind,2);
  await as(b);
  await notices([next.receipt]);
  await as(a);
  assert.deepEqual((await notices()).entries,[next]);
  await notices([next.receipt]);
  assert.deepEqual((await notices()).entries,[]);
  await as(b);
  assert.deepEqual((await cheer(2,2)).counts,[0,0,0]);
  await as(a);
  assert.deepEqual((await notices()).entries,[]);
  await as(b);
  await cheer(3,0);
  await report();
  await assert.rejects(report(),/wish_reported/);
  await assert.rejects(cheer(1,3),/wish_reported/);
  assert.equal((await board()).items.length,0);
  assert.equal((await board()).reported_count,1);
  await as(c);
  assert.deepEqual((await board()).items[0].counts,[0,0,1]);
  await report();
  await as('');
  assert.equal((await board()).items.length,1);
  await as(d);
  await report();
  await as('');
  assert.equal((await board()).items.length,0);
  await as(a);
  assert.deepEqual((await board()).mine,{id,hidden:true});
  assert.deepEqual((await notices()).entries,[]);
  const fresh=await save(id);
  assert.notEqual(fresh.id,id);
  assert.deepEqual((await board()).mine.counts,[0,0,0]);
  assert.deepEqual(await totals(),[0,3]);
  await as(b);
  await assert.rejects(report(),/wish_unavailable/);
  await assert.rejects(cheer(1,0),/wish_unavailable/);
  assert.equal((await board()).items[0].choice,0);
  await cheer(2,0,fresh.id);
  await report(fresh.id);
  await as(a);
  await remove(fresh.id);
  assert.deepEqual(await totals(),[0,4]);
  await as(a);
  const posted=await save();
  await db.exec(`reset role;
    insert into auth.users select gen_random_uuid() from generate_series(1,33);
    insert into public.wishes(campaign_id,author_id,nickname,body,color,created_at)
    select 'laneige-popup',id,'별','하루',0,now()-interval '20 seconds' from auth.users
      where id not in ('${a}','${b}','${c}','${d}');`);
  await as(b);
  assert.equal((await board()).items[0].id,posted.id);
  await cheer(2,0,posted.id);
  const page=await board(),cursor=page.items.at(-1);
  const tail=await query('select public.wish_board($1,$2) result',[cursor.rank_at,cursor.id]);
  assert.equal(tail.items.at(-1).id,posted.id);
  assert.equal(new Set([...page.items,...tail.items].map(r=>r.id)).size,34);
  assert(!JSON.stringify(page).includes(a));
  assert(!JSON.stringify(tail).includes(b));
  console.log('PASS upgrade, ACL, identity, toggles, receipts, reports, isolation, replacement, deletion, ranking and pagination');
} catch(e) {console.error(e.message.slice(0,300),e.where?.slice(0,200),e.stack?.split('\n').find(x=>x.includes('scripts/tests')));process.exitCode=1}
finally {await db.close()}
