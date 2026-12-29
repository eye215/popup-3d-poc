-- One campaign for this deployment. Never accept campaign, owner, status or timestamps from the client.
create schema wish_private;
revoke all on schema wish_private from public, anon, authenticated;

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  campaign_id text not null check (length(campaign_id) between 1 and 64),
  author_id uuid not null references auth.users(id),
  nickname text not null check (char_length(nickname) between 1 and 10),
  body text not null check (char_length(body) between 1 and 20),
  color smallint not null check (color between 0 and 5),
  visibility text not null default 'public' check (visibility in ('public','hidden')),
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  deleted_at timestamptz,
  check (updated_at >= created_at and (deleted_at is null or deleted_at >= created_at))
);
-- A hidden wish still occupies the slot. A replacement gets a fresh primary key.
create unique index wishes_one_active on public.wishes (author_id, campaign_id)
  where deleted_at is null;
create index wishes_feed on public.wishes (campaign_id, created_at desc, id desc)
  where deleted_at is null and visibility = 'public';

-- No client table policies: RLS default deny, even if a direct grant is added later.
alter table public.wishes enable row level security;
revoke all on public.wishes from public, anon, authenticated;

-- Public projection and the caller's own slot are read in the same snapshot.
create function wish_private.board(p_before timestamptz, p_before_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  with viewer as (select auth.uid() as uid),
  page as (
    select w.id, w.nickname, w.body, w.color, w.created_at
    from public.wishes w
    where w.campaign_id = 'laneige-popup' and w.deleted_at is null and w.visibility = 'public'
      and w.author_id is distinct from (select uid from viewer)
      and (p_before is null or (w.created_at, w.id) < (p_before, p_before_id))
    order by w.created_at desc, w.id desc limit 31
  )
  select jsonb_build_object(
    'mine', (select case when visibility = 'hidden' then jsonb_build_object('id', id, 'hidden', true)
                       else jsonb_build_object('id', id, 'nickname', nickname, 'body', body,
                                               'color', color, 'created_at', created_at) end
             from public.wishes where campaign_id = 'laneige-popup' and deleted_at is null
               and author_id = (select uid from viewer)),
    'items', coalesce((select jsonb_agg(to_jsonb(p) order by created_at desc, id desc)
                       from (select * from page order by created_at desc, id desc limit 30) p), '[]'::jsonb),
    'more', (select count(*) > 30 from page)
  );
$$;

create function public.wish_board(p_before timestamptz default null, p_before_id uuid default null)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select wish_private.board(p_before, p_before_id);
$$;

-- Mirror wish.js and dress.js. NFC, JavaScript whitespace, Unicode code points.
-- Pictograph ranges are from Node 22 /\p{Extended_Pictographic}/u.
create function wish_private.clean(p_value text, p_name boolean)
returns text language plpgsql immutable set search_path = '' as $$
declare
  rude constant text := '시발|씨발|시팔|씨팔|씨바|시바알|쉬발|ㅅㅂ|ㅆㅂ|병신|븅신|ㅂㅅ|새끼|쉐끼|개새|개색|ㄱㅅㄲ|좆|존나|졸라|ㅈㄴ|지랄|ㅈㄹ|닥쳐|꺼져|미친놈|미친년|썅|쌍년|쌍놈|창녀|창놈|걸레년|섹스|쎅스|섹파|야동|보지|자지|강간|성매매|조건만남|자살|애미|애비|느금|엠창|한남충|김치녀|맘충|급식충|일베|fuck|fuk|shit|bitch|cunt|dick|pussy|porn|sex|nigg|fag|nazi';
  impersonation constant text := '운영자|관리자|라네즈|올리브영|공식|laneige|admin|official';
  v text;
  compact text;
  letters text;
  word text;
  run text := '';
  joined text := '';
begin
  if p_value is null or octet_length(p_value) > 320 then raise exception 'wish_invalid'; end if;
  if length(regexp_replace(p_value collate "C",U&'[\+010000-\+10FFFF]','xx','g')) >
    (case when p_name then 40 else 80 end) then raise exception 'wish_length'; end if;
  v := btrim(regexp_replace(normalize(p_value, NFC),
    U&'[\0009-\000D\0020\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]+', ' ', 'g'));
  if v = '' or char_length(v) > (case when p_name then 10 else 20 end) then
    raise exception 'wish_length';
  end if;
  compact := translate(lower(v collate "C"), U&' \200D\FE0F', '');
  if compact = '' then raise exception 'wish_length'; end if;
  if compact collate "C" ~ 'https?|www|카톡|카카오톡|오픈채팅|인스타|텔레그램|아이디|공일공|[a-z]{3,}[0-9.]{2,}|[.](com|net|kr|co|io|me)([^a-z0-9_]|$)|[a-z0-9-]+[.][a-z]{2,}([^a-z]|$)|(^|[^a-z])id[:.a-z0-9]|(^|[^0-9])01[016789][- .]?[0-9]{3,}' then
    if p_name then raise exception 'wish_nickname'; end if;
    raise exception 'wish_contact';
  end if;
  if p_name then
    if v collate "C" !~ '^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ]+$'
       or length(regexp_replace(v,'[^0-9]','','g')) >= 5
       or compact ~ (rude || '|' || impersonation)
       or regexp_replace(compact,'[0-9]','','g') ~ (rude || '|' || impersonation)
    then raise exception 'wish_nickname'; end if;
  else
    if v collate "C" !~ '^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 .,!?~():;^%+♥♡©®‼⁉™ℹ↔-↙↩-↪⌚-⌛⌨⎈⏏⏩-⏳⏸-⏺Ⓜ▪-▫▶◀◻-◾☀-★☇-☒☔-⚅⚐-✅✈-✒✔✖✝✡✨✳-✴❄❇❌❎❓-❕❗❣-❧➕-➗➡➰➿⤴-⤵⬅-⬇⬛-⬜⭐⭕〰〽㊗㊙🀀-🃿🄍-🄏🄯🅬-🅱🅾-🅿🆎🆑-🆚🆭-🇥🈁-🈏🈚🈯🈲-🈺🈼-🈿🉉-🏺🐀-🔽🕆-🙏🚀-🛿🝴-🝿🟕-🟿🠌-🠏🡈-🡏🡚-🡟🢈-🢏🢮-🣿🤌-🤺🤼-🥅🥇-🫿🰀-🿽‍️-]+$'
       then raise exception 'wish_characters'; end if;
    if length(regexp_replace(v,'[^0-9]','','g')) > 6
       or lower(v collate "C") ~ '[.](com|net|kr|co|io|me)([^a-z0-9_]|$)|[a-z]{3,}[0-9.]{2,}'
    then raise exception 'wish_contact'; end if;
    -- Join runs of single-letter words just like words() and preserve DR.rude's exceptions.
    letters := regexp_replace(lower(v collate "C"),'[^가-힣ㄱ-ㅎㅏ-ㅣa-z ]','','g');
    foreach word in array string_to_array(letters,' ') loop
      if length(word) = 1 then run := run || word;
      else
        if run <> '' then joined := joined || run || ' '; run := ''; end if;
        joined := joined || word || ' ';
      end if;
    end loop;
    if regexp_replace(joined || run,'[보자]지(?= ?(않|못|말|마|만|도))','','g') ~ rude
      then raise exception 'wish_rude'; end if;
  end if;
  return v;
end;
$$;

-- This row also serializes first inserts, when no active wish exists to lock.
create table wish_private.writers (
  author_id uuid not null references auth.users(id),
  campaign_id text not null,
  recent timestamptz[] not null default '{}',
  primary key (author_id, campaign_id)
);
alter table wish_private.writers enable row level security;
revoke all on wish_private.writers from public, anon, authenticated;

create function wish_private.change_wish(
  p_remove boolean, p_expected uuid, p_nickname text, p_body text, p_color integer
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
  campaign constant text := 'laneige-popup';
  active_id uuid;
  new_id uuid;
  ts timestamptz;
  times timestamptz[];
  nick text;
  message text;
begin
  if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
    raise exception 'wish_auth' using errcode = '42501';
  end if;
  if p_remove is null or (p_remove and p_expected is null) then raise exception 'wish_invalid'; end if;
  if not p_remove then
    if p_color is null or p_color not between 0 and 5 then raise exception 'wish_color'; end if;
    nick := wish_private.clean(p_nickname,true);
    message := wish_private.clean(p_body,false);
  end if;

  insert into wish_private.writers(author_id,campaign_id) values(actor,campaign)
    on conflict do nothing;
  select recent into times from wish_private.writers
    where author_id = actor and campaign_id = campaign for update;
  select id into active_id from public.wishes
    where author_id = actor and campaign_id = campaign and deleted_at is null for update;
  -- Stale tabs and replayed requests cannot remove or supersede a newer wish.
  if active_id is distinct from p_expected then raise exception 'wish_conflict'; end if;

  ts := clock_timestamp();
  times := array(select instant from unnest(times) instant where instant > ts - interval '1 minute');
  if cardinality(times) >= (case when p_remove then 10 else 9 end) then
    raise exception 'wish_rate';
  end if;
  update wish_private.writers set recent = array_append(times,ts)
    where author_id = actor and campaign_id = campaign;

  if active_id is not null then
    update public.wishes set deleted_at = ts, updated_at = ts
      where id = active_id and author_id = actor and campaign_id = campaign;
  end if;
  if p_remove then return jsonb_build_object('action','deleted','id',active_id); end if;
  -- No exception handler: an INSERT failure rolls back both updates above.
  insert into public.wishes(campaign_id,author_id,nickname,body,color,created_at,updated_at)
    values(campaign,actor,nick,message,p_color,ts,ts) returning id into new_id;
  return jsonb_build_object('action',case when active_id is null then 'created' else 'replaced' end,
                            'id',new_id);
end;
$$;

create function public.wish_save(p_expected uuid, p_nickname text, p_body text, p_color integer)
returns jsonb language sql security invoker set search_path = '' as $$
  select wish_private.change_wish(false,p_expected,p_nickname,p_body,p_color);
$$;

create function public.wish_delete(p_expected uuid)
returns jsonb language sql security invoker set search_path = '' as $$
  select wish_private.change_wish(true,p_expected,null,null,null);
$$;

revoke all on all functions in schema wish_private from public, anon, authenticated;
revoke all on function public.wish_board(timestamptz,uuid),
  public.wish_save(uuid,text,text,integer), public.wish_delete(uuid) from public, anon, authenticated;
grant usage on schema wish_private to anon, authenticated;
grant execute on function wish_private.board(timestamptz,uuid),
  public.wish_board(timestamptz,uuid) to anon, authenticated;
grant execute on function wish_private.change_wish(boolean,uuid,text,text,integer),
  public.wish_save(uuid,text,text,integer), public.wish_delete(uuid) to authenticated;
