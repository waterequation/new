import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Header, { Footer, MobileNav } from '@/components/Header';
import { Ld } from '@/components/Ui';
import { SERVICES } from '@/lib/taxonomy';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url), title: { default: 'Water Pumps, Solar Panels & Installation in Kenya | Water Equation Solar', template: '%s | Water Equation Solar' },
  verification: { google: '_cut76svPcLWbMLy1XJyytCFbpK1RY5BbpoNyNpnfiI' },
  openGraph: { siteName: SITE.name, locale: 'en_KE', type: 'website', images: ['/og.jpg'] }, twitter: { card: 'summary_large_image' }, robots: { index: true, follow: true, 'max-image-preview': 'large' },
};
export const viewport: Viewport = { themeColor: '#12146b' };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en-KE" data-wa={SITE.wa}><head><link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /><script src="/site.js" defer /></head><body><a className="skip" href="#main">Skip to content</a><Header /><main id="main">{children}</main><Footer /><MobileNav />
    <Ld data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': ['Organization', 'Store'], '@id': SITE.url + '/#org', name: SITE.name, legalName: SITE.legal, url: SITE.url + '/', logo: SITE.url + '/logo.webp', image: SITE.url + '/og.jpg', telephone: SITE.tel, email: SITE.email, slogan: SITE.tagline, address: { '@type': 'PostalAddress', streetAddress: 'Avon Business Park, Industrial Area', addressLocality: 'Nairobi', addressCountry: 'KE' }, openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' }, areaServed: { '@type': 'Country', name: 'Kenya' }, sameAs: [SITE.facebook, SITE.tiktok, SITE.youtube], hasMap: SITE.map, currenciesAccepted: 'KES', contactPoint: { '@type': 'ContactPoint', telephone: SITE.tel, email: SITE.email, contactType: 'sales', areaServed: 'KE', availableLanguage: 'en' }, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Installation services', itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${SITE.url}/${s.slug}/` } })) },
        hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'KE', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 30, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility', merchantReturnLink: SITE.url + '/refund_returns/' } },
      { '@type': 'WebSite', '@id': SITE.url + '/#web', url: SITE.url + '/', name: SITE.name, publisher: { '@id': SITE.url + '/#org' } }] }} /></body></html>;
}
