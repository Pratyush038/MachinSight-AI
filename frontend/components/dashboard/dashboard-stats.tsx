'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, CheckCircle2, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Stats {
  total: number;
  running: number;
  completed: number;
  failed: number;
  pending: number;
}

export default function DashboardStats() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    running: 0,
    completed: 0,
    failed: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Use the dedicated /stats endpoint that reads from SQLite database
        const response = await fetch('http://localhost:8000/stats');
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching stats:', error);
        // Fallback: calculate from experiments list
        try {
          const response = await fetch('http://localhost:8000/experiments');
          const experiments = await response.json();
          const statsData = experiments.reduce((acc: Stats, exp: any) => {
            acc.total++;
            if (exp.status === 'running') acc.running++;
            if (exp.status === 'completed') acc.completed++;
            if (exp.status === 'failed') acc.failed++;
            if (exp.status === 'pending') acc.pending++;
            return acc;
          }, { total: 0, running: 0, completed: 0, failed: 0, pending: 0 });
          setStats(statsData);
        } catch (fallbackError) {
          console.error('Fallback stats fetch failed:', fallbackError);
        }
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Experiments
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{loading ? '...' : stats.total}</div>
          <p className="text-xs text-muted-foreground">
            All time experiments
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Running
          </CardTitle>
          <Activity className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{loading ? '...' : stats.running}</div>
          <p className="text-xs text-muted-foreground">
            Currently active
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Pending
          </CardTitle>
          <Clock className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{loading ? '...' : stats.pending}</div>
          <p className="text-xs text-muted-foreground">
            Queued to run
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Completed
          </CardTitle>
          <CheckCircle2 className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{loading ? '...' : stats.completed}</div>
          <p className="text-xs text-muted-foreground">
            Successfully finished
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Failed
          </CardTitle>
          <AlertCircle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{loading ? '...' : stats.failed}</div>
          <p className="text-xs text-muted-foreground">
            With errors
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
