import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { FloatingWhatsapp } from '@/components/floating-whatsapp';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingWhatsapp />
    </div>
  );
}
