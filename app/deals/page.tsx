import { DealsView, dealsMeta } from '@/components/DealsView';
export const metadata = dealsMeta(1);
export default function Page() { return <DealsView page={1} />; }
