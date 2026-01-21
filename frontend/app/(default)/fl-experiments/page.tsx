/**
 * FL Experiments Dashboard
 * Shows all federated learning experiments with their status
 */

import { Suspense } from 'react';
import ExperimentsList from '@/components/fl/ExperimentsList';
import DashboardStats from '@/components/dashboard/dashboard-stats';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'FL Experiments | Dashboard',
  description: 'Manage federated learning experiments',
};

export default function FLExperimentsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Federated Learning Experiments
          </h1>
          <p className="text-muted-foreground mt-2">
            Monitor and manage your federated learning experiments with adaptive differential privacy
          </p>
        </div>
        <Link href="/fl-experiments/new">
          <Button size="lg" className="gap-2">
            <Plus className="w-4 h-4" />
            New Experiment
          </Button>
        </Link>
      </div>

      {/* Stats Cards - Fetched from database */}
      <DashboardStats />

      {/* Experiments List */}
      <Suspense fallback={<ExperimentsListSkeleton />}>
        <ExperimentsList />
      </Suspense>
    </div>
  );
}

function ExperimentsListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border bg-card p-6 animate-pulse">
          <div className="h-4 bg-muted rounded w-1/4 mb-4"></div>
          <div className="h-3 bg-muted rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );
}
