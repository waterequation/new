import { GROUPS, groupXml } from '@/lib/sitemaps';
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(GROUPS).map((k) => ({ file: `${k}.xml` }));
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) { return groupXml((await params).file.replace('.xml', '')); }
