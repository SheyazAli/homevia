import { AccountPage } from '@/components/account-page';

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountPage side="seller">{children}</AccountPage>;
}
