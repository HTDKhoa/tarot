-- Nạp tiền, trừ dần (chủ dự án chọn 2026-12-27) thay cho gói tháng và gói năm. Gói cũ vẫn dùng tới ngày hết hạn.
-- Mỗi lần gọi AI là một dòng trong wallet_entries: giữ chỗ một khoản trước khi gọi, gọi xong thì đổi thành số tiền thật.
-- Mọi hàm đều khóa dòng ví trước, nên mở nhiều tab hay gửi nhiều câu cùng lúc cũng không tiêu quá số dư.
-- Chạy file này rồi deploy bản mã mới ngay sau đó: bản mã cũ không tạo được phiên đọc bài sau khi chạy file này.

create table public.wallets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  balance integer not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table public.wallet_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- nap: tiền khách nạp; doc, dap, rut, gom: Nguyệt đọc bài, đáp câu khách gõ, đọc lá rút thêm, gom lại
  what text not null check (what in ('nap', 'doc', 'dap', 'rut', 'gom')),
  -- đồng; nạp là số dương, trừ là số âm; lượt thử, gói cũ và lần hỏng ghi 0 để vẫn biết đã tốn bao nhiêu token
  amount integer not null,
  -- false: đang giữ chỗ, chưa biết số thật
  settled boolean not null default true,
  -- số đã trả lại cho khách (buổi dừng vì khủng hoảng)
  refunded integer not null default 0,
  -- không trỏ khóa ngoài: khách xóa phiên thì sổ tiền vẫn còn. Không chứa câu hỏi hay lá bài.
  reading_id uuid,
  order_code bigint unique,
  -- số token và mẫu AI, để đo chi phí thật; khách không đọc được cột này
  usage jsonb,
  created_at timestamptz not null default now()
);
create index wallet_entries_user_idx on public.wallet_entries (user_id, id desc);
create index wallet_entries_reading_idx on public.wallet_entries (reading_id);
create index wallet_entries_open_idx on public.wallet_entries (user_id) where not settled;

-- Lượt thử: mỗi tài khoản một lần duy nhất.
create table public.trials (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index trials_created_idx on public.trials (created_at);

alter table public.wallets enable row level security;
alter table public.wallet_entries enable row level security;
alter table public.trials enable row level security;
create policy "wallets: xem của mình" on public.wallets for select using (auth.uid() = user_id);
create policy "wallet_entries: xem của mình" on public.wallet_entries for select using (auth.uid() = user_id);
revoke all on public.wallets, public.wallet_entries, public.trials from anon, authenticated;
grant select on public.wallets to authenticated;
grant select (id, user_id, what, amount, settled, refunded, reading_id, created_at) on public.wallet_entries to authenticated;

-- Buổi đọc bài trả bằng gì: goi (gói cũ), thu (lượt thử), vi (số dư), dev (tài khoản phát triển).
-- Buổi đang mở dở từ trước được tính là goi, không trừ tiền.
alter table public.readings add column pay text not null default 'goi' check (pay in ('goi', 'thu', 'vi', 'dev'));
-- Chỉ server tạo phiên: để khách tự chèn thì họ chọn được cột pay và gọi AI không mất tiền.
drop policy if exists "readings: tạo của mình" on public.readings;
revoke insert on public.readings from anon, authenticated;

alter table public.payments drop constraint payments_plan_check;
alter table public.payments add constraint payments_plan_check check (plan in ('month', 'year', 'nap'));

-- Khóa ví của khách, tạo nếu chưa có. Trả lại luôn các khoản giữ chỗ bị bỏ quên (máy chủ chết giữa chừng).
create function public.wallet_lock(p_user uuid)
returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_balance integer;
  v_back integer;
begin
  insert into wallets (user_id) values (p_user) on conflict (user_id) do nothing;
  select balance into v_balance from wallets where user_id = p_user for update;

  with stale as (
    select id, amount from wallet_entries
    where user_id = p_user and not settled and created_at < now() - interval '10 minutes'
  ), cleared as (
    update wallet_entries e set amount = 0, settled = true from stale s where e.id = s.id
  )
  select coalesce(-sum(amount), 0) into v_back from stale;
  if v_back > 0 then
    update wallets set balance = balance + v_back, updated_at = now() where user_id = p_user returning balance into v_balance;
  end if;
  return v_balance;
end $$;

-- Giữ chỗ trước khi gọi AI. Số dư chưa tới p_need thì trả về null và không giữ gì.
create function public.wallet_hold(p_user uuid, p_reading uuid, p_what text, p_hold integer, p_need integer)
returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_balance integer := wallet_lock(p_user);
  v_hold integer;
  v_id bigint;
begin
  if p_hold < 0 or p_need < 0 then
    raise exception 'wallet_hold: số tiền không hợp lệ';
  end if;
  if v_balance < p_need then
    return null;
  end if;
  v_hold := least(p_hold, v_balance);
  update wallets set balance = balance - v_hold, updated_at = now() where user_id = p_user;
  insert into wallet_entries (user_id, what, amount, settled, reading_id)
  values (p_user, p_what, -v_hold, false, p_reading)
  returning id into v_id;
  return v_id;
end $$;

-- Gọi AI xong: đổi khoản giữ chỗ thành số tiền thật. Tốn hơn số dư còn lại thì trừ về 0, web chịu phần thiếu.
create function public.wallet_settle(p_entry bigint, p_cost integer, p_usage jsonb)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid;
  v_entry wallet_entries%rowtype;
  v_balance integer;
  v_charge integer;
begin
  if p_cost < 0 then
    raise exception 'wallet_settle: số tiền không hợp lệ (%)', p_cost;
  end if;
  select user_id into v_user from wallet_entries where id = p_entry;
  if not found then
    raise exception 'wallet_settle: không có khoản %', p_entry;
  end if;
  select balance into v_balance from wallets where user_id = v_user for update;
  select * into v_entry from wallet_entries where id = p_entry for update;
  -- đã trả lại rồi (khủng hoảng, hay quá 10 phút): chỉ ghi số token
  if v_entry.settled then
    update wallet_entries set usage = p_usage where id = p_entry;
    return;
  end if;
  v_charge := least(p_cost, v_balance - v_entry.amount);
  update wallet_entries set amount = -v_charge, settled = true, usage = p_usage where id = p_entry;
  update wallets set balance = v_balance - v_entry.amount - v_charge, updated_at = now() where user_id = v_user;
end $$;

-- Buổi dừng vì khủng hoảng: trả lại mọi khoản đã trừ của buổi ấy, kể cả khoản đang giữ chỗ. Gọi lại nhiều lần vẫn đúng.
create function public.wallet_refund(p_user uuid, p_reading uuid)
returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_back integer;
begin
  perform wallet_lock(p_user);
  select coalesce(-sum(amount), 0) into v_back from wallet_entries
  where user_id = p_user and reading_id = p_reading and amount < 0;
  update wallet_entries set refunded = refunded - amount, amount = 0, settled = true
  where user_id = p_user and reading_id = p_reading and amount < 0;
  update wallets set balance = balance + v_back, updated_at = now() where user_id = p_user;
  return v_back;
end $$;

-- Webhook payOS báo tiền về: đánh dấu đơn đã trả và cộng số dư trong một transaction, mỗi đơn chỉ cộng một lần.
create function public.wallet_topup(p_order_code bigint, p_raw jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_payment payments%rowtype;
begin
  select * into v_payment from payments where order_code = p_order_code for update;
  if not found then
    return 'not_found';
  end if;
  if v_payment.status = 'paid' then
    return 'already_paid';
  end if;
  if v_payment.plan <> 'nap' or v_payment.amount <= 0 then
    raise exception 'wallet_topup: đơn % không phải đơn nạp tiền', p_order_code;
  end if;
  update payments set status = 'paid', paid_at = now(), raw = p_raw where id = v_payment.id;
  perform wallet_lock(v_payment.user_id);
  update wallets set balance = balance + v_payment.amount, updated_at = now() where user_id = v_payment.user_id;
  insert into wallet_entries (user_id, what, amount, order_code) values (v_payment.user_id, 'nap', v_payment.amount, p_order_code);
  return 'activated';
end $$;

-- Lấy lượt thử: mỗi tài khoản một lần, cả web nhiều nhất p_max lượt từ p_since (đầu ngày, giờ Việt Nam).
create function public.trial_take(p_user uuid, p_since timestamptz, p_max integer)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('trial_take'));
  if (select count(*) from trials where created_at >= p_since) >= p_max then
    return false;
  end if;
  insert into trials (user_id) values (p_user) on conflict (user_id) do nothing;
  return found;
end $$;

-- Mọi thứ cần để biết khách trả bằng gì, trong một truy vấn: gói cũ còn hạn, lượt đã dùng từ đầu tháng, số dư (kể cả
-- khoản đang giữ chỗ, vì chưa phải tiền đã trừ), lượt thử.
create function public.wallet_status(p_user uuid, p_month timestamptz, p_day timestamptz, p_trials integer)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'plan', s.plan,
    'expires_at', s.expires_at,
    'used', case when s.plan is null then 0 else (select count(*) from reading_usage where user_id = p_user and created_at >= p_month) end,
    'balance', coalesce((select balance from wallets where user_id = p_user), 0)
      - coalesce((select sum(amount) from wallet_entries where user_id = p_user and not settled), 0),
    'tried', exists (select 1 from trials where user_id = p_user),
    'trials_left', (select count(*) from trials where created_at >= p_day) < p_trials
  )
  from (select 1) one
  left join subscriptions s on s.user_id = p_user and s.expires_at > now();
$$;

-- Chỉ server (secret key) được gọi.
revoke all on function public.wallet_lock(uuid), public.wallet_hold(uuid, uuid, text, integer, integer), public.wallet_settle(bigint, integer, jsonb),
  public.wallet_refund(uuid, uuid), public.wallet_topup(bigint, jsonb), public.trial_take(uuid, timestamptz, integer), public.wallet_status(uuid, timestamptz, timestamptz, integer)
  from public, anon, authenticated;
grant execute on function public.wallet_hold(uuid, uuid, text, integer, integer), public.wallet_settle(bigint, integer, jsonb),
  public.wallet_refund(uuid, uuid), public.wallet_topup(bigint, jsonb), public.trial_take(uuid, timestamptz, integer), public.wallet_status(uuid, timestamptz, timestamptz, integer)
  to service_role;
