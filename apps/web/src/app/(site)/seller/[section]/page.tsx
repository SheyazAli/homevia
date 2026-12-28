import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ComingSoon } from '@/components/coming-soon';

// Parts of the seller menu that are not built yet.
const TITLES: Record<string, string> = {
  tickets: 'Tickets',
  chat: 'Chat',
  revenue: 'Revenue',
};

export const metadata: Metadata = { title: 'Coming soon' };

export default async function ComingSoonPage({
  params,
}: PageProps<'/seller/[section]'>) {
  const title = TITLES[(await params).section];

  if (!title) {
    notFound();
  }

  return <ComingSoon title={title} />;
}
