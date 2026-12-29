-- A round belongs to one anonymous Supabase user. Only the RPCs can access it.
create table public.lip_rounds (
  id uuid primary key default gen_random_uuid(),
  player uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 10),
  started_at timestamptz not null default clock_timestamp(),
  achieved_at timestamptz,
  score integer check (score between 0 and 512),
  layers jsonb,
  check ((achieved_at is null and score is null and layers is null) or
         (achieved_at is not null and score is not null and layers is not null and
          jsonb_array_length(layers) = score + 1))
);
alter table public.lip_rounds enable row level security;
revoke all on public.lip_rounds from public, anon, authenticated;
create index lip_rank on public.lip_rounds
  (((achieved_at at time zone 'Asia/Seoul')::date),score desc,achieved_at,id) where score>0;
create index lip_recent on public.lip_rounds(player,started_at desc);

create function public.lip_begin(p_nickname text) returns uuid
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); ticket uuid;
begin
  if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
    raise exception 'lip_auth';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text, 84));
  if exists(select 1 from public.lip_rounds where player=actor and started_at>clock_timestamp()-interval '1 second') then
    raise exception 'lip_rate';
  end if;
  insert into public.lip_rounds(player,nickname) values(actor,wish_private.clean(p_nickname,true))
    returning id into ticket;
  return ticket;
end $$;

create function public.lip_finish(p_id uuid,p_score integer,p_layers jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
  ts timestamptz:=clock_timestamp();
  started timestamptz;
  item jsonb;
  xs float8[]:=array[0::float8];
  x float8; delta float8; total float8; center_x float8;
begin
  if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
    raise exception 'lip_auth';
  end if;
  select started_at into started from public.lip_rounds
    where id=p_id and player=auth.uid() and achieved_at is null for update;
  if not found or p_score is null or p_score not between 0 and 512
    or ts-started < interval '0.75 seconds'*p_score
    or jsonb_typeof(p_layers) is distinct from 'array' or pg_column_size(p_layers)>131072
    or jsonb_array_length(p_layers)<>p_score+1 or p_layers->0 <> '[0,0,0,0,0,0]'::jsonb
    then raise exception 'lip_round'; end if;

  -- Local [x,y,z,rx,ry,rz], including the fixed base. At rest only X varies.
  -- Replay perfect snapping, contact and the center of mass at EVERY landing.
  for i in 1..p_score loop
    item:=p_layers->i;
    if jsonb_typeof(item->0) is distinct from 'number' or jsonb_typeof(item->1) is distinct from 'number'
      or jsonb_array_length(item)<>6 or item-0-0 <> '[0,0,0,0]'::jsonb
      or abs((item->>1)::float8-i*1.13)>0.000001 then raise exception 'lip_pose'; end if;
    x:=(item->>0)::float8;
    delta:=abs(x-xs[i]);
    if abs(x)>1.18 or delta>0.378000001 or (delta>0 and delta<=0.042000001)
      then raise exception 'lip_contact'; end if;
    xs[i+1]:=x;
    total:=0;
    for j in reverse i..1 loop
      total:=total+xs[j+1];
      center_x:=total/(i-j+1);
      if abs(center_x-xs[j])>0.570800001 or abs(center_x-xs[j+1])>0.520800001
        then raise exception 'lip_balance'; end if;
    end loop;
  end loop;
  update public.lip_rounds set score=p_score,layers=p_layers,achieved_at=ts where id=p_id;
end $$;

-- No mutable winner row or channel key. Each statement sees a consistent ranking.
create function public.lip_today(p_known uuid default null) returns jsonb
language sql stable security definer set search_path='' as $$
  select case when id=p_known then '{"unchanged":true}'::jsonb
    else jsonb_build_object('id',id,'nickname',nickname,'score',score,'layers',layers) end
  from public.lip_rounds
  where auth.uid() is not null and auth.jwt()->>'is_anonymous'='true'
    and score>0 and (achieved_at at time zone 'Asia/Seoul')::date =
                    (statement_timestamp() at time zone 'Asia/Seoul')::date
  order by score desc,achieved_at,id limit 1
$$;
revoke all on function public.lip_begin(text),public.lip_finish(uuid,integer,jsonb),public.lip_today(uuid)
  from public,anon,authenticated;
grant execute on function public.lip_begin(text),public.lip_finish(uuid,integer,jsonb),public.lip_today(uuid)
  to authenticated;
