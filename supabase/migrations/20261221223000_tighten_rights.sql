/* Tables staff can edit never need these rights. */
revoke truncate, trigger, references on public.products, public.content, public.media, public.categories from anon, authenticated;
