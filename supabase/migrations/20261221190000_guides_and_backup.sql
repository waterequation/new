-- Buying guides on category and brand pages, and a copy of everything as it was before the rewrite.
alter table public.site_categories add guide text not null default ''; alter table public.brands add guide text not null default '';
create table private.products_before_rewrite as select * from public.products; alter table private.products_before_rewrite enable row level security;
create table private.content_before_merge as select * from public.content; alter table private.content_before_merge enable row level security;
