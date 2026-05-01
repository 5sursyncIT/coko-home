import { redirect } from 'next/navigation';
import { Toaster } from 'sonner';
import { getCurrentAdmin } from '@/lib/auth-server';
import { AdminSidebar } from '@/components/admin/sidebar';

export const dynamic = 'force-dynamic';

export default async function AdminWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');

  return (
    <div className="flex min-h-screen bg-paper">
      <AdminSidebar admin={admin} />
      <main className="flex-1 overflow-x-auto px-6 py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0E0E0E',
            color: '#F4F1EC',
            border: '1px solid #2A2A2A',
            fontSize: '13px',
          },
        }}
      />
    </div>
  );
}
