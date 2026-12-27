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
  // A future moderation rule change needs both a new migration and a matching client.
  const dress = readFileSync('village-art/ddalba/dress.js','utf8');
  const wish = readFileSync('village-art/ddalba/wish.js','utf8');
  const [,rude,fake] = dress.match(/const RUDE=\/(.+?)\/,FAKE=\/(.+?)\//);
  const [,contact] = wish.match(/const contact=t=>\/(.+?)\/\.test/);
  for (const pattern of [rude,fake,contact]) assert(migration.includes(pattern), 'Review server input rules');
  await db.exec(migration);
  await as('');
  await assert.rejects(save(), /permission denied/);
  await as(a, false);
  await assert.rejects(save(), /wish_auth/);
  await as(a);
  for (const sql of ['select * from public.wishes', 'update public.wishes set visibility=\'public\'',
    'delete from public.wishes','insert into public.wishes default values','select * from wish_private.writers']) {
    await assert.rejects(db.exec(sql), /permission denied/);
  }
  for (const body of ['','  ','1'.repeat(21),'가'.repeat(21),'시 발','시1발','010-1234-5678','hTTps://a','아이디 abc','@foo','<script>','카 톡 abc','id:tester','hello.xyz','a b c . c o m','\u200d\ufe0f','abc12']) {
    await assert.rejects(save(null, body), /wish_/);
  }
  for (const nick of ['운 영자','AD1MIN','시 발','카 톡','abc12','이름12345','별'.repeat(11),'']) {
    await assert.rejects(save(null,'좋은 하루',nick), /wish_/);
  }
  for (const color of [-1,6,null]) await assert.rejects(save(null,'좋은 하루','하늘',color), /wish_color/);
  const first = await save(null,' 자지 않기  ♥🙂 ');
  assert.equal((await board()).mine.body,'자지 않기 ♥🙂');
  await as(b);
  await assert.rejects(remove(first.id),/wish_conflict/);
  await assert.rejects(save(first.id),/wish_conflict/);
  const visible = (await board()).items[0];
  assert.deepEqual(Object.keys(visible).sort(),['body','color','created_at','id','nickname']);
  await as(a);
  // Fail AFTER retirement, not at input validation.
  await db.exec("reset role; alter table public.wishes add constraint simulate_failure check (body <> '실패'); set role authenticated");
  await assert.rejects(save(first.id,'실패'),/simulate_failure/);
  assert.equal((await board()).mine.id,first.id);
  const next = await save(first.id);
  assert.equal(next.action,'replaced');
  assert.notEqual(first.id,next.id);
  await assert.rejects(remove(first.id), /wish_conflict/);
  await db.exec("reset role; update public.wishes set visibility='hidden' where deleted_at is null;");
  await as('');
  assert.deepEqual(await board(),{items:[],mine:null,more:false});
  await as(a);
  assert.deepEqual((await board()).mine,{id:next.id,hidden:true});
  await remove(next.id);
  assert.equal((await board()).mine,null);
  let last = await save();
  for (let i=4;i<9;i++) last=await save(last.id);
  await assert.rejects(save(last.id),/wish_rate/);
  await remove(last.id);
  await assert.rejects(save(),/wish_rate/);
  await db.exec("reset role; update wish_private.writers set recent=array[now()-interval '61 seconds'];");
  await as(a);
  await save();
  await db.exec(`reset role;
    insert into auth.users select gen_random_uuid() from generate_series(1,33);
    insert into public.wishes(campaign_id,author_id,nickname,body,color)
    select 'laneige-popup',id,'하늘','소원',0 from auth.users where id not in ('${a}','${b}');`);
  await as(a);
  const page = await board(), cursor = page.items.at(-1);
  const tail = await query('select public.wish_board($1,$2) result',[cursor.created_at,cursor.id]);
  assert.equal(page.more,true);
  assert.equal(tail.more,false);
  assert.equal(new Set([...page.items,...tail.items].map(row=>row.id)).size,33);
  console.log('PASS permissions, validation, atomic rollback, stale writes, hidden records, deletion, limits and pagination');
} finally { await db.close(); }
