-- =====================================================================
-- حلّ: نسخة إنشاء قاعدة البيانات الكاملة
--
-- متى تستخدمينها: على مشروع Supabase جديد وفاضي فقط (مثلًا نقل لمنطقة
-- ثانية أو إعادة بناء). لا تشغلينها على القاعدة الحالية، لأن الجداول
-- موجودة فيها أصلًا.
--
-- الطريقة: Supabase ← SQL Editor ← New query ← الصقي الملف كامل ← Run.
--
-- إعدادات المشروع الجديد وقت الإنشاء:
--   Enable Data API: مفعّل
--   Grant API access to new tables automatically: فاضي
--   Enable RLS on new tables automatically: مفعّل
--
-- ملاحظة: الملف ينشئ الهيكل فقط، بدون بيانات. النسخ الاحتياطي
-- للبيانات شي منفصل.
--
-- عدّلي هذا الملف كل ما تغير الهيكل في القاعدة.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) الجداول
-- ---------------------------------------------------------------------

-- المشاكل (عامة): رقمها يبدأ من 1 ويزيد تلقائيًا
create table public.problems (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 5 and 100),
  category text not null check (char_length(category) between 1 and 40),
  description text not null check (char_length(description) between 20 and 2000),
  status text not null default 'published'
    check (status in ('published', 'hidden', 'solved')),
  agree_count integer not null default 0,
  benefit_count integer not null default 0,
  report_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index problems_status_created_idx
  on public.problems (status, created_at desc);
create index problems_category_idx on public.problems (category);

-- وسائل تواصل أصحاب المشاكل (خاصة، تنحذف مع المشكلة)
create table public.problem_contacts (
  problem_id bigint primary key
    references public.problems (id) on delete cascade,
  method text not null check (method in ('phone', 'email', 'x')),
  value text not null check (char_length(value) between 3 and 120),
  created_at timestamptz not null default now()
);

-- عروض الحلول (للإدارة فقط)
create table public.solution_offers (
  id bigint generated always as identity primary key,
  problem_id bigint not null
    references public.problems (id) on delete cascade,
  description text not null check (char_length(description) between 20 and 2000),
  contact_method text not null check (contact_method in ('phone', 'email', 'x')),
  contact_value text not null check (char_length(contact_value) between 3 and 120),
  status text not null default 'new'
    check (status in ('new', 'connected', 'closed')),
  created_at timestamptz not null default now()
);

create index solution_offers_problem_idx
  on public.solution_offers (problem_id);

-- ملاحظات «استفدت منها» (للإدارة فقط)
create table public.benefit_notes (
  id bigint generated always as identity primary key,
  problem_id bigint not null
    references public.problems (id) on delete cascade,
  note text not null check (char_length(note) between 3 and 300),
  created_at timestamptz not null default now()
);

-- البلاغات
create table public.reports (
  id bigint generated always as identity primary key,
  problem_id bigint not null
    references public.problems (id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 300),
  created_at timestamptz not null default now()
);

-- الاقتراحات
create table public.suggestions (
  id bigint generated always as identity primary key,
  area text not null check (char_length(area) between 1 and 40),
  message text not null check (char_length(message) between 10 and 1000),
  email text check (email is null or char_length(email) <= 120),
  created_at timestamptz not null default now()
);

-- سجل المحاولات لتحديد الاستخدام
create table public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null,
  action text not null,
  created_at timestamptz not null default now()
);

create index rate_limits_lookup_idx
  on public.rate_limits (key, action, created_at desc);


-- ---------------------------------------------------------------------
-- 2) الدوال
-- ---------------------------------------------------------------------

-- إخفاء المشكلة تلقائيًا بعد 3 بلاغات
create function public.handle_new_report()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.problems
  set report_count = report_count + 1,
      status = case
        when report_count + 1 >= 3 and status = 'published' then 'hidden'
        else status
      end
  where id = new.problem_id;
  return new;
end;
$$;

create trigger on_report_created
  after insert on public.reports
  for each row execute function public.handle_new_report();

-- حد الاستخدام: true إذا مسموح، false إذا تجاوز الحد
create function public.check_rate_limit(
  p_key text,
  p_action text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  used integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_key || ':' || p_action));

  delete from public.rate_limits
  where created_at < now() - interval '1 day';

  select count(*) into used
  from public.rate_limits
  where key = p_key
    and action = p_action
    and created_at > now() - make_interval(secs => p_window_seconds);

  if used >= p_limit then
    return false;
  end if;

  insert into public.rate_limits (key, action) values (p_key, p_action);
  return true;
end;
$$;

-- تواجهني: +1 أو -1، ما ينزل تحت صفر
create function public.adjust_agree(p_problem_id bigint, p_delta integer)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  new_count integer;
begin
  if p_delta not in (1, -1) then
    raise exception 'invalid delta';
  end if;

  update public.problems
  set agree_count = greatest(agree_count + p_delta, 0)
  where id = p_problem_id
    and status in ('published', 'solved')
  returning agree_count into new_count;

  return new_count;
end;
$$;

-- استفدت منها: يزيد العداد ويحفظ الملاحظة (اختيارية)
create function public.record_benefit(p_problem_id bigint, p_note text)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  new_count integer;
begin
  update public.problems
  set benefit_count = benefit_count + 1
  where id = p_problem_id
    and status in ('published', 'solved')
  returning benefit_count into new_count;

  if new_count is null then
    return null;
  end if;

  if p_note is not null and char_length(p_note) > 0 then
    insert into public.benefit_notes (problem_id, note)
    values (p_problem_id, p_note);
  end if;

  return new_count;
end;
$$;


-- ---------------------------------------------------------------------
-- 3) القفل: RLS مفعّل بدون أي سياسة = ما أحد يوصل من المتصفح
-- ---------------------------------------------------------------------

alter table public.problems enable row level security;
alter table public.problem_contacts enable row level security;
alter table public.solution_offers enable row level security;
alter table public.benefit_notes enable row level security;
alter table public.reports enable row level security;
alter table public.suggestions enable row level security;
alter table public.rate_limits enable row level security;


-- ---------------------------------------------------------------------
-- 4) الصلاحيات: الزوار ممنوعون، الخادم (المفتاح السري) فقط
-- ---------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

revoke execute on function public.handle_new_report()
  from public, anon, authenticated;
revoke execute on function public.check_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
revoke execute on function public.adjust_agree(bigint, integer)
  from public, anon, authenticated;
revoke execute on function public.record_benefit(bigint, text)
  from public, anon, authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant execute on function public.check_rate_limit(text, text, integer, integer)
  to service_role;
grant execute on function public.adjust_agree(bigint, integer) to service_role;
grant execute on function public.record_benefit(bigint, text) to service_role;


-- وسم المشاكل الأولية «نموذج تجريبي» (أضيف بعد الإنشاء الأول)
alter table public.problems
  add column if not exists is_sample boolean not null default false;