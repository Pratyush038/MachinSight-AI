/**
 * FL Experiment Detail Page
 * Shows real-time progress and metrics for a specific experiment
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  Activity,
  Users,
  Layers,
  Clock,
  TrendingUp,
  Shield,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import MetricsChart from '@/components/fl/MetricsChart';
import { formatDistanceToNow } from 'date-fns';

interface ExperimentData {
  experiment_id: string;
  status: string;
  config: Record<string, any>;
  current_round: number;
  total_rounds: number;
  progress_percent: number;
  start_time?: string;
  end_time?: string;
  duration?: number;
}

interface RoundMetrics {
  round_id: number;
  global_metrics?: {
    mae?: number;
    rmse?: number;
    loss?: number;
  };
  dp_noise_multiplier?: number;
}

export default function ExperimentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const expId = params.id as string;

  const [experiment, setExperiment] = useState<ExperimentData | null>(null);
  const [rounds, setRounds] = useState<RoundMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get experiment status
        const expResponse = await fetch(`http://localhost:8000/experiments/${expId}`);
        const expData = await expResponse.json();
        setExperiment(expData);

        // Get rounds data
        const roundsResponse = await fetch(`http://localhost:8000/experiments/${expId}/rounds`);
        const roundsData = await roundsResponse.json();
        setRounds(roundsData);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching experiment data:', error);
        setLoading(false);
      }
    };

    fetchData();

    // Poll for updates every 3 seconds
    const interval = setInterval(fetchData, 3000);

    return () => clearInterval(interval);
  }, [expId]);

  // WebSocket connection for real-time updates
  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/experiments/${expId}`);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'update' && message.data) {
        setExperiment((prev) => prev ? { ...prev, ...message.data } : null);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setWsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [expId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!experiment) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Experiment not found</p>
        <Link href="/fl-experiments">
          <Button className="mt-4">Back to Experiments</Button>
        </Link>
      </div>
    );
  }

  const statusColor = {
    pending: 'bg-yellow-500',
    running: 'bg-green-500',
    completed: 'bg-blue-500',
    failed: 'bg-red-500',
  }[experiment.status] || 'bg-gray-500';

  const statusText = {
    pending: 'Pending',
    running: 'Running',
    completed: 'Completed',
    failed: 'Failed',
  }[experiment.status] || 'Unknown';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/fl-experiments">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              {experiment.config.experiment_name}
            </h1>
            <Badge variant="outline" className="gap-1.5">
              <div className={`w-2 h-2 rounded-full ${statusColor}`}></div>
              {statusText}
            </Badge>
            {wsConnected && (
              <Badge variant="outline" className="gap-1.5 bg-green-50">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                Live
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            ID: {experiment.experiment_id} • Started{' '}
            {experiment.start_time && formatDistanceToNow(new Date(experiment.start_time), { addSuffix: true })}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      {experiment.status === 'running' && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">
                  Round {experiment.current_round} of {experiment.total_rounds}
                </span>
                <span className="text-muted-foreground">
                  {experiment.progress_percent.toFixed(1)}%
                </span>
              </div>
              <Progress value={experiment.progress_percent} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Rounds"
          value={experiment.total_rounds.toString()}
          icon={<Layers className="w-4 h-4" />}
        />
        <StatCard
          title="Clients"
          value={experiment.config.num_clients?.toString() || '0'}
          icon={<Users className="w-4 h-4" />}
        />
        <StatCard
          title="Algorithm"
          value={experiment.config.algorithm?.toUpperCase() || 'N/A'}
          icon={<Activity className="w-4 h-4" />}
        />
        <StatCard
          title="Duration"
          value={
            experiment.duration
              ? `${Math.round(experiment.duration / 60)}m`
              : experiment.start_time
              ? formatDistanceToNow(new Date(experiment.start_time))
              : 'N/A'
          }
          icon={<Clock className="w-4 h-4" />}
        />
      </div>

      {/* Configuration Details */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ConfigRow label="Local Epochs" value={experiment.config.local_epochs} />
            <ConfigRow
              label="Participation"
              value={`${(experiment.config.participation_fraction * 100).toFixed(0)}%`}
            />
            <ConfigRow label="Heterogeneity" value={experiment.config.heterogeneity_mode} />
            {experiment.config.algorithm === 'fedprox' && (
              <ConfigRow label="FedProx μ" value={experiment.config.fedprox_mu} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Privacy Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {experiment.config.enable_dp ? (
              <>
                <ConfigRow label="DP Enabled" value="Yes" />
                <ConfigRow label="Privacy Budget (ε)" value={experiment.config.dp_epsilon} />
                <ConfigRow label="DP Mode" value={experiment.config.dp_mode} />
                {experiment.config.dp_mode === 'adaptive' && (
                  <ConfigRow label="Schedule Type" value={experiment.config.dp_schedule_type} />
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Differential privacy not enabled</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Metrics Charts */}
      {rounds.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Training Metrics
            </CardTitle>
            <CardDescription>Round-by-round performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <MetricsChart rounds={rounds} config={experiment.config} />
          </CardContent>
        </Card>
      )}

      {/* Round History Table */}
      {rounds.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Round History</CardTitle>
            <CardDescription>Detailed metrics for each training round</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4">Round</th>
                    <th className="text-left py-2 px-4">MAE</th>
                    <th className="text-left py-2 px-4">RMSE</th>
                    <th className="text-left py-2 px-4">Loss</th>
                    {experiment.config.enable_dp && (
                      <th className="text-left py-2 px-4">Noise Mult</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rounds.map((round) => (
                    <tr key={round.round_id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-4 font-medium">{round.round_id}</td>
                      <td className="py-2 px-4">
                        {round.global_metrics?.mae?.toFixed(2) || '-'}
                      </td>
                      <td className="py-2 px-4">
                        {round.global_metrics?.rmse?.toFixed(2) || '-'}
                      </td>
                      <td className="py-2 px-4">
                        {round.global_metrics?.loss?.toFixed(4) || '-'}
                      </td>
                      {experiment.config.enable_dp && (
                        <td className="py-2 px-4">
                          {round.dp_noise_multiplier?.toFixed(4) || '-'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {icon}
        </div>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

function ConfigRow({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
