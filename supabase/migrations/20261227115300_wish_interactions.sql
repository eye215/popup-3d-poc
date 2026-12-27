-- Each wish ID represents exactly one version of the author's text.
alter table public.wishes
  add column cheer_counts integer[] not null default '{0,0,0}'
    check (array_dims(cheer_counts) = '[1:3]' and array_position(cheer_counts,null) is null
           and 0 <= all(cheer_counts)),
  add column ranked_at timestamptz;
create index wishes_rank on public.wishes(campaign_id, (coalesce(ranked_at,created_at)) desc, id desc)
  where deleted_at is null and visibility='public';

create table public.wish_cheers (
  wish_id uuid not null references public.wishes(id),
  actor_id uuid not null references auth.users(id),
  kind smallint not null check (kind between 1 and 3),
  changed_at timestamptz not null default clock_timestamp(),
  -- Opaque receipt for just this version of the reaction. NULL after acknowledgement.
  receipt uuid default gen_random_uuid(),
  primary key (wish_id,actor_id)
);
create index wish_cheers_pending on public.wish_cheers(wish_id,changed_at) where receipt is not null;
create table public.wish_reports (
  wish_id uuid not null references public.wishes(id),
  actor_id uuid not null references auth.users(id),
  reported_at timestamptz not null default clock_timestamp(),
  primary key (wish_id,actor_id)
);
create index wish_reports_actor on public.wish_reports(actor_id,wish_id);
alter table public.wish_cheers enable row level security;
alter table public.wish_reports enable row level security;
revoke all on public.wish_cheers, public.wish_reports from public, anon, authenticated;

-- STEP 3 already retires the previous row under lock, within the save/delete transaction.
-- Visibility changes alone do not retire it. Keep the original reports for review.
create function wish_private.retire_cheers() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.wish_cheers where wish_id=old.id;
  new.cheer_counts := array[0,0,0];
  new.ranked_at := null;
  return new;
end;
$$;
revoke all on function wish_private.retire_cheers() from public,anon,authenticated;
create trigger retire_wish_cheers before update of deleted_at on public.wishes
  for each row when (old.deleted_at is null and new.deleted_at is not null)
  execute function wish_private.retire_cheers();

-- Cursor is the effective timestamp (40 seconds per cheer) and UUID.
create or replace function wish_private.board(p_before timestamptz,p_before_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  with viewer as (select auth.uid() uid),
  page as (
    select w.id,w.nickname,w.body,w.color,w.created_at,w.cheer_counts counts,
      coalesce(w.ranked_at,w.created_at) rank_at,
      coalesce((select kind from public.wish_cheers c
                where c.wish_id=w.id and c.actor_id=(select uid from viewer)),0) choice
    from public.wishes w
    where w.campaign_id='laneige-popup' and w.deleted_at is null and w.visibility='public'
      and w.author_id is distinct from (select uid from viewer)
      and not exists(select from public.wish_reports r
                     where r.wish_id=w.id and r.actor_id=(select uid from viewer))
      and (p_before is null or (coalesce(w.ranked_at,w.created_at),w.id)<(p_before,p_before_id))
    order by rank_at desc,w.id desc limit 31
  )
  select jsonb_build_object(
    'mine',(select case when visibility='hidden' then jsonb_build_object('id',id,'hidden',true)
             else jsonb_build_object('id',id,'nickname',nickname,'body',body,'color',color,
                  'created_at',created_at,'counts',cheer_counts) end
            from public.wishes where campaign_id='laneige-popup' and deleted_at is null
              and author_id=(select uid from viewer)),
    'items',coalesce((select jsonb_agg(to_jsonb(p) order by rank_at desc,id desc)
                      from (select * from page order by rank_at desc,id desc limit 30) p),'[]'::jsonb),
    'reported_count',(select count(*) from public.wish_reports r join public.wishes w on w.id=r.wish_id
                      where r.actor_id=(select uid from viewer) and w.campaign_id='laneige-popup'
                        and w.deleted_at is null),
    'more',(select count(*)>30 from page)
  );
$$;

-- All mutations of one target use the same parent lock, including retirement.
create function wish_private.interact(p_wish uuid,p_report boolean,p_kind integer,p_expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
  target public.wishes%rowtype;
  prior integer;
  chosen integer;
  totals integer[];
begin
  if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
    raise exception 'wish_auth' using errcode='42501';
  end if;
  if p_report is null or (not p_report and
      (p_kind is null or p_kind not between 1 and 3 or p_expected is null or p_expected not between 0 and 3))
    then raise exception 'wish_invalid'; end if;
  select * into target from public.wishes where id=p_wish and campaign_id='laneige-popup'
    and deleted_at is null and visibility='public' for update;
  if not found or target.author_id=actor then raise exception 'wish_unavailable'; end if;
  if exists(select from public.wish_reports where wish_id=p_wish and actor_id=actor)
    then raise exception 'wish_reported'; end if;
  if p_report then
    insert into public.wish_reports(wish_id,actor_id) values(p_wish,actor);
    if (select count(*) from public.wish_reports where wish_id=p_wish)>=3 then
      update public.wishes set visibility='hidden',updated_at=clock_timestamp() where id=p_wish;
    end if;
    return jsonb_build_object('action','reported');
  end if;

  select kind into prior from public.wish_cheers where wish_id=p_wish and actor_id=actor;
  prior := coalesce(prior,0);
  -- Two clients that saw the same state cannot toggle it twice.
  if prior<>p_expected then raise exception 'wish_conflict'; end if;
  chosen := case when prior=p_kind then 0 else p_kind end;
  totals := target.cheer_counts;
  if prior>0 then totals[prior] := totals[prior]-1; end if;
  if chosen=0 then
    delete from public.wish_cheers where wish_id=p_wish and actor_id=actor;
  else
    insert into public.wish_cheers(wish_id,actor_id,kind) values(p_wish,actor,chosen)
      on conflict(wish_id,actor_id) do update set kind=excluded.kind,
        changed_at=excluded.changed_at,receipt=excluded.receipt;
    totals[chosen] := totals[chosen]+1;
  end if;
  update public.wishes set cheer_counts=totals,
    ranked_at=created_at-(totals[1]+totals[2]+totals[3])*interval '40 seconds'
    where id=p_wish;
  return jsonb_build_object('action','cheered','choice',chosen,'counts',totals);
end;
$$;

-- Fetch and acknowledge separately. A late ACK cannot consume a changed reaction.
create function wish_private.notices(p_seen uuid[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
  own_id uuid;
begin
  if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
    raise exception 'wish_auth' using errcode='42501';
  end if;
  if cardinality(p_seen)>50 then raise exception 'wish_invalid'; end if;
  select id into own_id from public.wishes where author_id=actor and campaign_id='laneige-popup'
    and deleted_at is null and visibility='public';
  if p_seen is not null then
    update public.wish_cheers set receipt=null where wish_id=own_id and receipt=any(p_seen);
    return jsonb_build_object('action','seen');
  end if;
  return jsonb_build_object('id',own_id,'entries',coalesce((
    select jsonb_agg(to_jsonb(n)) from (select receipt,kind from public.wish_cheers
      where wish_id=own_id and receipt is not null order by changed_at limit 50) n
  ),'[]'::jsonb));
end;
$$;

create function public.wish_cheer(p_wish uuid,p_kind integer,p_expected integer)
returns jsonb language sql security invoker set search_path = '' as $$
  select wish_private.interact(p_wish,false,p_kind,p_expected);
$$;
create function public.wish_report(p_wish uuid)
returns jsonb language sql security invoker set search_path = '' as $$
  select wish_private.interact(p_wish,true,null,null);
$$;
create function public.wish_notices(p_seen uuid[] default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select wish_private.notices(p_seen);
$$;
revoke all on function wish_private.interact(uuid,boolean,integer,integer),wish_private.notices(uuid[]),
  public.wish_cheer(uuid,integer,integer),public.wish_report(uuid),public.wish_notices(uuid[])
  from public,anon,authenticated;
grant execute on function wish_private.interact(uuid,boolean,integer,integer),wish_private.notices(uuid[]),
  public.wish_cheer(uuid,integer,integer),public.wish_report(uuid),public.wish_notices(uuid[])
  to authenticated;
