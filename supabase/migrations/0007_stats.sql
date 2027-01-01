-- Số liệu cho chủ web (trang /so-lieu): chỉ trả về con số, không có tên, email hay câu hỏi của khách.

-- Mỗi dòng là một khoảng ngày theo giờ Việt Nam: p_days ngày gần nhất, rồi 7 ngày, 30 ngày và từ đầu.
-- p_skip: tài khoản của chủ web, không tính vào.
create function public.site_stats(p_skip uuid, p_days integer)
returns table (span text, accounts bigint, readers bigint, readings bigint, tea bigint)
language sql stable security definer set search_path = public as $$
  with today as (select (now() at time zone 'Asia/Ho_Chi_Minh')::date as d),
  spans as (
    select to_char(d - n, 'YYYY-MM-DD') as span, d - n as first, d - n as last, n as ord from today, generate_series(0, p_days - 1) n
    union all select '7', d - 6, d, 1000 from today
    union all select '30', d - 29, d, 1001 from today
    union all select 'all', '-infinity'::date, d, 1002 from today
  ),
  people as (select (created_at at time zone 'Asia/Ho_Chi_Minh')::date as d from auth.users where id <> p_skip),
  -- đọc từ sổ tiền trà chứ không từ readings: khách xóa nhật ký thì bài đã trải vẫn được đếm
  entries as (
    select user_id, reading_id, amount, what, (created_at at time zone 'Asia/Ho_Chi_Minh')::date as d
    from wallet_entries
    where user_id <> p_skip and (what = 'nap' or (what = 'doc' and usage ->> 'done' = 'true'))
  )
  select s.span,
    (select count(*) from people p where p.d between s.first and s.last),
    (select count(distinct e.user_id) from entries e where e.what = 'doc' and e.d between s.first and s.last),
    (select count(distinct e.reading_id) from entries e where e.what = 'doc' and e.d between s.first and s.last),
    (select coalesce(sum(e.amount), 0) from entries e where e.what = 'nap' and e.d between s.first and s.last)
  from spans s order by s.ord;
$$;

-- Chỉ server (secret key) được gọi.
revoke all on function public.site_stats(uuid, integer) from public, anon, authenticated;
grant execute on function public.site_stats(uuid, integer) to service_role;
