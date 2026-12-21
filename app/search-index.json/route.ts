import { docs, products } from '@/lib/catalog';
import { ksh } from '@/lib/site';
export const dynamic = 'force-static';
export const GET = () => Response.json([...products.map((p) => ({ n: p.name, u: p.href, k: p.type.name, c: `${p.type.slug} ${p.dept.slug}`, p: p.price ? ksh(p.price) : 'Ask for price' })), ...docs.map((d) => ({ n: d.title, u: `/${d.slug}/`, k: d.type === 'post' ? 'Guide' : 'Service', c: '', p: '' }))]);
