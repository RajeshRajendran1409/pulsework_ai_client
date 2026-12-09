import { useState, useEffect } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, Paperclip, Layers } from 'lucide-react';
import * as taskService from '../services/taskService';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    taskService
      .getAnalytics()
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-slate-500">Loading workspace analytics...</div>;
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Tasks', value: data.totalTasks, icon: Layers },
    { label: 'Completion Rate', value: `${data.completionRate}%`, icon: CheckCircle2 },
    { label: 'Overdue Tasks', value: data.overdueCount, icon: AlertTriangle },
    { label: 'Total Attachments', value: data.totalAttachments, icon: Paperclip },
  ];

  const maxStatus = Math.max(1, ...Object.values(data.byStatus || {}));
  const maxPriority = Math.max(1, ...Object.values(data.byPriority || {}));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-slate-900" />
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase tracking-wider">{card.label}</span>
                <Icon className="w-4 h-4 text-slate-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Tasks by Status</h2>
          <div className="space-y-3">
            {Object.entries(data.byStatus || {}).map(([status, count]) => (
              <div key={status} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{status}</span>
                  <span>{count}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-900 transition-all"
                    style={{ width: `${Math.round((count / maxStatus) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Tasks by Priority</h2>
          <div className="space-y-3">
            {Object.entries(data.byPriority || {}).map(([priority, count]) => (
              <div key={priority} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{priority}</span>
                  <span>{count}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-700 transition-all"
                    style={{ width: `${Math.round((count / maxPriority) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
