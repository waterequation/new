alter table public.products add family text check (length(family)<=80), add variant_label text check (length(variant_label)<=40); create index on public.products(family) where family is not null;
