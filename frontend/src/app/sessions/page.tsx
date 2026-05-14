import { Header } from '@/components/layout/Header';
import { SessionsTable } from '@/components/sessions/SessionsTable';

export default function SessionsPage() {
  return (
    <div>
      <Header title="Sessions" subtitle="Browse and analyze user sessions" />
      <div className="p-6">
        <SessionsTable />
      </div>
    </div>
  );
}
