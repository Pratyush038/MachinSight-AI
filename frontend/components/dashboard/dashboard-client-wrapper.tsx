'use client';

import VoiceAssistantDock from './VoiceAssistantDock';
import ExperimentsList from '@/components/fl/ExperimentsList';
import DashboardStats from './dashboard-stats';

const DashboardClientWrapper = () => {
  return (
    <div className="flex flex-col h-full gap-8">
      <div className="flex-grow space-y-8">
        <DashboardStats />
        <div>
          <h2 className="text-2xl font-semibold mb-4">Recent Experiments</h2>
          <ExperimentsList />
        </div>
      </div>
      <VoiceAssistantDock />
    </div>
  );
};

export default DashboardClientWrapper;

