import { AccountPage } from '@/components/account-page';

export default function BuyerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountPage side="buyer">{children}</AccountPage>;
}
