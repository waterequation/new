import type { Metadata } from 'next';
import { SITE } from '@/lib/site';
export const metadata: Metadata = { title: 'My Account', robots: { index: false, follow: true } };
/** Filled in by panel/account.js, which scripts/panel.mjs adds to this page only. */
export default function Page() { return <div className="wrap"><nav className="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <b aria-current="page">My account</b></nav><div id="account" data-phone={SITE.phone}><h1 className="h1">My account</h1><p className="muted" aria-live="polite">Loading your account…</p></div></div>; }
