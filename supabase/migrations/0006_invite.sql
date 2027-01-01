-- Link mời bạn bè (chủ dự án chọn 2027-01-01): mỗi người mới tới từ link và trải xong bài đầu thì người mời được một lượt,
-- mỗi tài khoản nhiều nhất ba lượt. Lượt ấy giống lượt thử (một hoặc ba lá) và tính chung vào mức 100 USD mỗi tháng.
-- Chạy file này rồi mới deploy bản mã mới. Bản mã cũ vẫn chạy bình thường sau khi chạy file này.

create table public.invite_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- 48 bit ngẫu nhiên: không đoán được, cũng không lộ mã tài khoản
  code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  created_at timestamptz not null default now()
);

-- Mỗi dòng là một người được mời. Dòng có rewarded_at cũng chính là một lượt tặng của người mời; used_at là lúc dùng lượt ấy.
create table public.invites (
  id bigint generated always as identity primary key,
  inviter uuid not null references auth.users (id) on delete cascade,
  -- mỗi tài khoản chỉ được mời một lần. Tài khoản ấy bị xóa thì dòng vẫn còn, để người mời không được tính lại từ đầu.
  invitee uuid unique references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  used_at timestamptz,
  used_reading uuid,
  check (inviter <> invitee)
);
create index invites_inviter_idx on public.invites (inviter);
create index invites_used_idx on public.invites (used_at);

-- Khách không đọc, không ghi thẳng được hai bảng này.
alter table public.invite_codes enable row level security;
alter table public.invites enable row level security;
revoke all on public.invite_codes, public.invites from anon, authenticated;

-- Mã mời của khách (tạo nếu chưa có).
create function public.invite_code(p_user uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_code text;
begin
  insert into invite_codes (user_id) values (p_user) on conflict (user_id) do nothing;
  select code into v_code from invite_codes where user_id = p_user;
  return v_code;
end $$;

-- Ghi nhận khách tới từ link. Chỉ tài khoản vừa tạo trong một ngày, chưa trải bài, chưa gửi tiền; không tự mời mình.
create function public.invite_claim(p_user uuid, p_code text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_inviter uuid;
begin
  select user_id into v_inviter from invite_codes where code = p_code;
  if v_inviter is null or v_inviter = p_user
    or not exists (select 1 from auth.users where id = p_user and created_at > now() - interval '1 day')
    or exists (select 1 from trials where user_id = p_user)
    or exists (select 1 from wallet_entries where user_id = p_user) then
    return false;
  end if;
  insert into invites (inviter, invitee) values (v_inviter, p_user) on conflict (invitee) do nothing;
  return found;
end $$;

-- Người được mời vừa trải xong một bài: tặng người mời một lượt, nhiều nhất p_max. Gọi lại nhiều lần vẫn chỉ tặng một lần.
create function public.invite_reward(p_invitee uuid, p_max integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_inviter uuid;
begin
  select inviter into v_inviter from invites where invitee = p_invitee and rewarded_at is null;
  if not found then
    return false;
  end if;
  -- hai người bạn trải xong cùng lúc cũng không vượt quá p_max
  perform 1 from invite_codes where user_id = v_inviter for update;
  if (select count(*) from invites where inviter = v_inviter and rewarded_at is not null) >= p_max then
    return false;
  end if;
  update invites set rewarded_at = now() where invitee = p_invitee and rewarded_at is null;
  return found;
end $$;

-- Lượt không mất tiền cả web đã dùng từ p_since: lượt thử và lượt tặng.
create function public.free_used(p_since timestamptz)
returns bigint
language sql stable security definer set search_path = public as $$
  select (select count(*) from trials where created_at >= p_since) + (select count(*) from invites where used_at >= p_since);
$$;

create or replace function public.trial_take(p_user uuid, p_since timestamptz, p_max integer)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('trial_take'));
  if free_used(p_since) >= p_max then
    return false;
  end if;
  insert into trials (user_id) values (p_user) on conflict (user_id) do nothing;
  return found;
end $$;

-- Dùng một lượt tặng cho buổi p_reading. Chung khóa với trial_take để hai bên cộng lại không vượt mức tháng.
create function public.invite_take(p_user uuid, p_reading uuid, p_since timestamptz, p_max integer)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('trial_take'));
  if free_used(p_since) >= p_max then
    return false;
  end if;
  update invites set used_at = now(), used_reading = p_reading
  where id = (select id from invites where inviter = p_user and rewarded_at is not null and used_at is null order by id limit 1);
  return found;
end $$;

-- Buổi không thành hay phải dừng: trả lại lượt tặng đã dùng cho buổi ấy. false là buổi ấy không dùng lượt tặng.
create function public.invite_back(p_user uuid, p_reading uuid)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update invites set used_at = null, used_reading = null where inviter = p_user and used_reading = p_reading;
  return found;
end $$;

-- Thêm `gifts` (lượt tặng còn lại) và `earned` (đã được tặng cả thảy); `trials_left` giờ tính cả lượt tặng.
create or replace function public.wallet_status(p_user uuid, p_month timestamptz, p_day timestamptz, p_trials integer)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'plan', s.plan,
    'expires_at', s.expires_at,
    'used', case when s.plan is null then 0 else (select count(*) from reading_usage where user_id = p_user and created_at >= p_month) end,
    'balance', coalesce((select balance from wallets where user_id = p_user), 0)
      - coalesce((select sum(amount) from wallet_entries where user_id = p_user and not settled), 0),
    'tried', exists (select 1 from trials where user_id = p_user),
    'trials_left', free_used(p_day) < p_trials,
    'gifts', (select count(*) from invites where inviter = p_user and rewarded_at is not null and used_at is null),
    'earned', (select count(*) from invites where inviter = p_user and rewarded_at is not null)
  )
  from (select 1) one
  left join subscriptions s on s.user_id = p_user and s.expires_at > now();
$$;

-- Chỉ server (secret key) được gọi.
revoke all on function public.invite_code(uuid), public.invite_claim(uuid, text), public.invite_reward(uuid, integer), public.free_used(timestamptz),
  public.invite_take(uuid, uuid, timestamptz, integer), public.invite_back(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.invite_code(uuid), public.invite_claim(uuid, text), public.invite_reward(uuid, integer),
  public.invite_take(uuid, uuid, timestamptz, integer), public.invite_back(uuid, uuid)
  to service_role;
