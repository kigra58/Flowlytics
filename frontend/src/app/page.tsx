import { Header } from '@/components/layout/Header';
import { OverviewDashboard } from './OverviewDashboard';

export default function HomePage() {
  return (
    <div>
      <Header title="Overview" subtitle="Real-time analytics summary" />
      <div className="p-6">
        <OverviewDashboard />
      </div>
    </div>
  );
}
