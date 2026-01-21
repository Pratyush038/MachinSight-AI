/**
 * Metrics Chart Component
 * Displays training metrics over rounds
 */

'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface RoundMetrics {
  round_id: number;
  global_metrics?: {
    mae?: number;
    rmse?: number;
    loss?: number;
  };
  dp_noise_multiplier?: number;
}

interface MetricsChartProps {
  rounds: RoundMetrics[];
  config: Record<string, any>;
}

export default function MetricsChart({ rounds, config }: MetricsChartProps) {
  const chartData = useMemo(() => {
    return rounds.map((round) => ({
      round: round.round_id,
      mae: round.global_metrics?.mae || null,
      rmse: round.global_metrics?.rmse || null,
      loss: round.global_metrics?.loss || null,
      noise: round.dp_noise_multiplier || null,
    }));
  }, [rounds]);

  const hasMetrics = rounds.some((r) => r.global_metrics);
  const hasNoise = rounds.some((r) => r.dp_noise_multiplier);

  if (!hasMetrics) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No metrics data available yet
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div>
        <h3 className="text-sm font-medium mb-4">Model Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="round"
              label={{ value: 'Round', position: 'insideBottom', offset: -5 }}
              className="text-xs"
            />
            <YAxis
              label={{ value: 'Error', angle: -90, position: 'insideLeft' }}
              className="text-xs"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="mae"
              stroke="#3b82f6"
              name="MAE"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="rmse"
              stroke="#f59e0b"
              name="RMSE"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Loss Curve */}
      {chartData.some((d) => d.loss !== null) && (
        <div>
          <h3 className="text-sm font-medium mb-4">Training Loss</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="round"
                label={{ value: 'Round', position: 'insideBottom', offset: -5 }}
                className="text-xs"
              />
              <YAxis
                label={{ value: 'Loss', angle: -90, position: 'insideLeft' }}
                className="text-xs"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="loss"
                stroke="#10b981"
                name="Loss"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* DP Noise Multiplier (if adaptive DP is enabled) */}
      {config.enable_dp && config.dp_mode === 'adaptive' && hasNoise && (
        <div>
          <h3 className="text-sm font-medium mb-4">
            Adaptive DP: Noise Multiplier Schedule
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="round"
                label={{ value: 'Round', position: 'insideBottom', offset: -5 }}
                className="text-xs"
              />
              <YAxis
                label={{ value: 'Noise Multiplier', angle: -90, position: 'insideLeft' }}
                className="text-xs"
                domain={[0, 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="noise"
                stroke="#8b5cf6"
                name="Noise Multiplier"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2">
            Higher noise early prevents overfitting; lower noise later allows convergence.
          </p>
        </div>
      )}
    </div>
  );
}
