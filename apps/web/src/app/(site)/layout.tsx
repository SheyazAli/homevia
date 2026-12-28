import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-5 py-8">{children}</main>
      <Footer />
    </>
  );
}
