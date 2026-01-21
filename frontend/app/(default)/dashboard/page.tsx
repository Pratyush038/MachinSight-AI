import { PageHeader } from '@/components/ui/page-header';
import DashboardClientWrapper from '@/components/dashboard/dashboard-client-wrapper';

export default async function DashboardPage() {

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A real-time overview of machine insights"
      >
      </PageHeader>
      <div className="mt-8">
        <DashboardClientWrapper />
      </div>
    </>
  );
}

