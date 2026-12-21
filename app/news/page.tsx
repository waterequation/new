import { NewsView, newsMeta } from '@/components/NewsView';
export const metadata = newsMeta(1);
export default function Page() { return <NewsView page={1} />; }
