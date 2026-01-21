/**
 * New FL Experiment Page
 * Form to create and start a new federated learning experiment
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Play, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function NewExperimentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const [config, setConfig] = useState({
    experiment_name: 'fl_experiment',
    num_clients: 10,
    num_rounds: 50,
    participation_fraction: 1.0,
    local_epochs: 5,
    heterogeneity_mode: 'uniform',
    enable_dp: false,
    dp_epsilon: 120.0,
    dp_mode: 'static',
    dp_schedule_type: 'exponential',
    algorithm: 'fedavg',
    fedprox_mu: 0.01,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/experiments/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error('Failed to start experiment');
      }

      const data = await response.json();
      toast.success('Experiment started successfully!');
      router.push(`/fl-experiments/${data.experiment_id}`);
    } catch (error) {
      console.error('Error starting experiment:', error);
      toast.error('Failed to start experiment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/fl-experiments">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New FL Experiment</h1>
          <p className="text-muted-foreground mt-1">
            Configure and start a new federated learning experiment
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Configuration</CardTitle>
            <CardDescription>
              Configure the fundamental parameters of your FL experiment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="experiment_name">Experiment Name</Label>
                <Input
                  id="experiment_name"
                  value={config.experiment_name}
                  onChange={(e) => setConfig({ ...config, experiment_name: e.target.value })}
                  placeholder="my_fl_experiment"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="num_clients">Number of Clients</Label>
                <Input
                  id="num_clients"
                  type="number"
                  min="2"
                  max="100"
                  value={config.num_clients}
                  onChange={(e) => setConfig({ ...config, num_clients: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="num_rounds">Number of Rounds</Label>
                <Input
                  id="num_rounds"
                  type="number"
                  min="1"
                  max="200"
                  value={config.num_rounds}
                  onChange={(e) => setConfig({ ...config, num_rounds: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="local_epochs">Local Epochs</Label>
                <Input
                  id="local_epochs"
                  type="number"
                  min="1"
                  max="20"
                  value={config.local_epochs}
                  onChange={(e) => setConfig({ ...config, local_epochs: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="participation">Participation Fraction</Label>
                <Input
                  id="participation"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="1.0"
                  value={config.participation_fraction}
                  onChange={(e) => setConfig({ ...config, participation_fraction: parseFloat(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="heterogeneity">Data Heterogeneity</Label>
                <Select
                  value={config.heterogeneity_mode}
                  onValueChange={(value) => setConfig({ ...config, heterogeneity_mode: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="uniform">Uniform (IID)</SelectItem>
                    <SelectItem value="dirichlet">Dirichlet (Non-IID)</SelectItem>
                    <SelectItem value="extreme">Extreme (Highly Non-IID)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Algorithm Selection */}
        <Card>
          <CardHeader>
            <CardTitle>FL Algorithm</CardTitle>
            <CardDescription>Choose the aggregation algorithm</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="algorithm">Algorithm</Label>
                <Select
                  value={config.algorithm}
                  onValueChange={(value) => setConfig({ ...config, algorithm: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fedavg">FedAvg</SelectItem>
                    <SelectItem value="fedprox">FedProx</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {config.algorithm === 'fedprox' && (
                <div className="space-y-2">
                  <Label htmlFor="fedprox_mu">FedProx Mu (μ)</Label>
                  <Input
                    id="fedprox_mu"
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={config.fedprox_mu}
                    onChange={(e) => setConfig({ ...config, fedprox_mu: parseFloat(e.target.value) })}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Differential Privacy */}
        <Card>
          <CardHeader>
            <CardTitle>Differential Privacy</CardTitle>
            <CardDescription>
              Configure privacy-preserving mechanisms with adaptive scheduling
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="enable_dp">Enable Differential Privacy</Label>
                <p className="text-sm text-muted-foreground">
                  Add noise to protect client data privacy
                </p>
              </div>
              <Switch
                id="enable_dp"
                checked={config.enable_dp}
                onCheckedChange={(checked) => setConfig({ ...config, enable_dp: checked })}
              />
            </div>

            {config.enable_dp && (
              <div className="grid gap-4 md:grid-cols-2 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="dp_epsilon">Privacy Budget (ε)</Label>
                  <Input
                    id="dp_epsilon"
                    type="number"
                    min="1"
                    max="1000"
                    value={config.dp_epsilon}
                    onChange={(e) => setConfig({ ...config, dp_epsilon: parseFloat(e.target.value) })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower = stronger privacy (try 80, 120, or 200)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dp_mode">DP Mode</Label>
                  <Select
                    value={config.dp_mode}
                    onValueChange={(value) => setConfig({ ...config, dp_mode: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="static">Static (same noise every round)</SelectItem>
                      <SelectItem value="adaptive">Adaptive (scheduled noise)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {config.dp_mode === 'adaptive' && (
                  <div className="space-y-2">
                    <Label htmlFor="dp_schedule">Schedule Type</Label>
                    <Select
                      value={config.dp_schedule_type}
                      onValueChange={(value) => setConfig({ ...config, dp_schedule_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="exponential">Exponential Decay</SelectItem>
                        <SelectItem value="piecewise">Piecewise (3 phases)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Adaptive scheduling mitigates DP-induced model collapse
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Link href="/fl-experiments">
            <Button type="button" variant="outline" disabled={loading}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={loading} className="gap-2">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Start Experiment
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
