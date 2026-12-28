import type { Metadata } from 'next';
import { ComingSoon } from '@/components/coming-soon';

export const metadata: Metadata = { title: 'About us' };

export default function Page() {
  return <ComingSoon title="About us" />;
}
