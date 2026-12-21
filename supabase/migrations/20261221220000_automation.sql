/* Automatic SKUs, stock and publishing. No Vercel. */

-- "merged" keeps old duplicates, whose addresses redirect, apart from real drafts.
alter table public.products drop constraint products_status_check, add constraint products_status_check check (status in ('publish','draft','merged'));
alter table public.content drop constraint content_status_check, add constraint content_status_check check (status in ('publish','draft','merged'));
update public.products set status='merged' where status='draft' and id<100000;
update public.content set status='merged' where status='draft';

/* ---------- products ---------- */
create function private.sku(p_type text, p_id bigint) returns text language sql stable set search_path='' as $$
  select 'WE-'||coalesce(case d.slug when 'water-pumps' then 'PMP' when 'solar-panels' then 'PNL' when 'solar-inverters' then 'INV' when 'solar-batteries' then 'BAT' when 'solar-water-heater' then 'HTR' when 'borehole-supplies' then 'BOR'
    when 'cable-management' then 'CBL' when 'steel-water-tanks' then 'TNK' when 'irrigation-equipment' then 'IRR' when 'water-purification-systems' then 'WTR' when 'dam-liners' then 'LNR' when 'greenhouses-and-dryers' then 'GRN' when 'solar-lights' then 'LGT' end,
    nullif(upper(left(regexp_replace(d.slug,'[^a-z]','','g'),3)),''),'GEN')||'-'||lpad(p_id::text,greatest(4,length(p_id::text)),'0')
  from (select coalesce((select coalesce(c.parent_slug,c.slug) from public.site_categories c where c.slug=p_type),'') slug) d $$;
create function private.product_auto() returns trigger language plpgsql security definer set search_path='' as $$
begin
  new.name := trim(new.name);
  -- Given once and never changed, even when the product moves to another category.
  if tg_op='UPDATE' and old.sku<>'' then new.sku := old.sku; else new.sku := private.sku(new.type_slug,new.id); end if;
  if new.stock_qty is not null then new.stock_qty := greatest(new.stock_qty,0); new.in_stock := new.stock_qty>0; end if;
  new.on_sale := coalesce(new.regular_price>new.price,false);
  -- A product without a photo stays a draft.
  if new.status='publish' and jsonb_array_length(new.images)=0 then new.status := 'draft'; end if;
  return new;
end $$;
create trigger auto before insert or update on public.products for each row execute function private.product_auto();
update public.products set sku='' where true;
create unique index products_sku_key on public.products(sku);

/* ---------- stock follows orders ---------- */
alter table public.orders add column stock_taken boolean not null default false;
create function private.order_stock() returns trigger language plpgsql security definer set search_path='' as $$
declare take boolean := new.status in ('confirmed','shipped','completed');
begin
  if tg_op='UPDATE' then new.stock_taken := old.stock_taken; else new.stock_taken := false; end if;
  if take = new.stock_taken then return new; end if;
  update public.products p set stock_qty=greatest(p.stock_qty+case when take then -i.q else i.q end,0)
    from (select x->>'slug' slug,sum(greatest(coalesce((x->>'qty')::int,1),1))::int q from jsonb_array_elements(new.items) x group by 1) i where p.slug=i.slug and p.stock_qty is not null;
  new.stock_taken := take; return new;
end $$;
create trigger stock before insert or update of status, stock_taken on public.orders for each row execute function private.order_stock();

/* ---------- which edits reach the website ---------- */
alter table public.activity add column live boolean not null default false;
create or replace function private.log() returns trigger language plpgsql security definer set search_path='' as $$
declare r jsonb := to_jsonb(coalesce(new,old)); who text := (select auth.jwt()->>'email');
begin
  if who is not null and public.is_staff() then insert into public.activity(email,action,area,label,live) values (who,lower(tg_op),tg_table_name,left(coalesce(r->>'name',r->>'title',r->>'reference',r->>'number',r->>'key',r->>'from_path',r->>'email',r->>'id',''),160),
    case when tg_table_name in ('products','content') then 'publish' in (coalesce(to_jsonb(new)->>'status',''),coalesce(to_jsonb(old)->>'status','')) else tg_table_name in ('site_categories','brands','redirects','settings') end); end if;
  return null;
end $$;
revoke all on function private.sku(text,bigint), private.product_auto(), private.order_stock() from public;

/* ---------- Vercel is not used ---------- */
drop function public.publish_site(), public.set_deploy_hook(text), public.deploy_status();
drop table private.deploy;
