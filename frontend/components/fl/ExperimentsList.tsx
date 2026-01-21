/**
 * Experiments List Component
 * Displays all FL experiments with their status
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface Experiment {
  experiment_id: string;
  status: string;
  config: Record<string, any>;
  current_round: number;
  total_rounds: number;
  progress_percent: number;
  start_time?: string;
  end_time?: string;
}

export default function ExperimentsList() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExperiments = async () => {
      try {
        const response = await fetch('http://localhost:8000/experiments');
        const data = await response.json();
        setExperiments(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching experiments:', error);
        toast.error('Failed to load experiments');
        setLoading(false);
      }
    };

    fetchExperiments();
    
    // Poll every 5 seconds
    const interval = setInterval(fetchExperiments, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (expId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/experiments/${expId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete');

      toast.success('Experiment deleted');
      setExperiments(experiments.filter((exp) => exp.experiment_id !== expId));
    } catch (error) {
      toast.error('Failed to delete experiment');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (experiments.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground mb-4">No experiments yet</p>
          <Link href="/fl-experiments/new">
            <Button>Create Your First Experiment</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  // Sort experiments: running first, then by start time
  const sortedExperiments = [...experiments].sort((a, b) => {
    if (a.status === 'running' && b.status !== 'running') return -1;
    if (a.status !== 'running' && b.status === 'running') return 1;
    if (a.start_time && b.start_time) {
      return new Date(b.start_time).getTime() - new Date(a.start_time).getTime();
    }
    return 0;
  });

  return (
    <div className="space-y-4">
      {sortedExperiments.map((experiment) => (
        <ExperimentCard
          key={experiment.experiment_id}
          experiment={experiment}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

function ExperimentCard({
  experiment,
  onDelete,
}: {
  experiment: Experiment;
  onDelete: (id: string) => void;
}) {
  const statusConfig = {
    pending: { color: 'bg-yellow-500', label: 'Pending', variant: 'secondary' as const },
    running: { color: 'bg-green-500', label: 'Running', variant: 'default' as const },
    completed: { color: 'bg-blue-500', label: 'Completed', variant: 'outline' as const },
    failed: { color: 'bg-red-500', label: 'Failed', variant: 'destructive' as const },
  };

  const status = statusConfig[experiment.status as keyof typeof statusConfig] || statusConfig.pending;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              {experiment.config.experiment_name || 'Unnamed Experiment'}
              <Badge variant={status.variant} className="gap-1.5">
                <div className={`w-2 h-2 rounded-full ${status.color}`}></div>
                {status.label}
              </Badge>
              {experiment.status === 'running' && (
                <Badge variant="outline" className="bg-blue-50">
                  Round {experiment.current_round}/{experiment.total_rounds}
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="flex items-center gap-4 text-xs">
              <span>ID: {experiment.experiment_id}</span>
              {experiment.start_time && (
                <span>
                  Started {formatDistanceToNow(new Date(experiment.start_time), { addSuffix: true })}
                </span>
              )}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Link href={`/fl-experiments/${experiment.experiment_id}`}>
              <Button size="sm" variant="outline" className="gap-2">
                <Eye className="w-4 h-4" />
                View
              </Button>
            </Link>
            {experiment.status !== 'running' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDelete(experiment.experiment_id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Clients</p>
            <p className="font-medium">{experiment.config.num_clients || 'N/A'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Algorithm</p>
            <p className="font-medium">{experiment.config.algorithm?.toUpperCase() || 'N/A'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">DP Enabled</p>
            <p className="font-medium">
              {experiment.config.enable_dp ? (
                <span className="text-green-600">
                  Yes (ε={experiment.config.dp_epsilon})
                </span>
              ) : (
                'No'
              )}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">DP Mode</p>
            <p className="font-medium">
              {experiment.config.enable_dp
                ? experiment.config.dp_mode === 'adaptive'
                  ? '🔄 Adaptive'
                  : 'Static'
                : 'N/A'}
            </p>
          </div>
        </div>

        {experiment.status === 'running' && (
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${experiment.progress_percent}%` }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground mt-1 text-right">
              {experiment.progress_percent.toFixed(1)}% complete
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
