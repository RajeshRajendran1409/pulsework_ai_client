import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, Paperclip, Activity as ActivityIcon } from 'lucide-react';
import * as taskService from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge, formatDueDateLabel } from '../components/Badges';
import TaskModal from '../components/TaskModal';

const STATUS_TABS = ['All', 'To do', 'Doing', 'Done'];
const PRIORITY_FILTERS = ['All', 'Low', 'Medium', 'High', 'Urgent'];

function formatTimestamp(iso) {
  if (!iso) return '';
  const dt = new Date(iso);
  return dt.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TasksDashboardPage() {
  const { searchQuery } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activeStatus, setActiveStatus] = useState('All');
  const [activePriority, setActivePriority] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tasksRes, activitiesRes] = await Promise.all([
        taskService.getTasks(),
        taskService.getActivities(20),
      ]);
      setTasks(tasksRes.tasks || []);
      setActivities(activitiesRes.activities || []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleCreateTask = async (payload) => {
    const res = await taskService.createTask(payload);
    setTasks((prev) => [res.task, ...prev]);
    setShowCreateModal(false);
    try {
      const actRes = await taskService.getActivities(20);
      setActivities(actRes.activities || []);
    } catch {
      // Non-critical refresh
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (activeStatus !== 'All' && task.status !== activeStatus) return false;
    if (activePriority !== 'All' && task.priority !== activePriority) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const inTitle = task.title?.toLowerCase().includes(q);
      const inDesc = task.description?.toLowerCase().includes(q);
      if (!inTitle && !inDesc) return false;
    }
    return true;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tasks</h1>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Task</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 gap-1" role="tablist" aria-label="Task status filters">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeStatus === tab}
                onClick={() => setActiveStatus(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  activeStatus === tab
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="priority-filter" className="text-xs font-medium text-slate-500">
              Priority:
            </label>
            <select
              id="priority-filter"
              value={activePriority}
              onChange={(e) => setActivePriority(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-900"
            >
              {PRIORITY_FILTERS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-36 rounded-xl border border-slate-200 bg-white p-4 animate-pulse" />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No tasks match your current filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Create a new task or adjust your status/search filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTasks.map((task) => (
              <article
                key={task._id}
                onClick={() => navigate(`/tasks/${task._id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/tasks/${task._id}`);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-slate-400 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <h2
                    title={task.title}
                    className="text-sm font-semibold text-slate-900 truncate group-hover:text-slate-700"
                  >
                    {task.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatDueDateLabel(task.dueDate)}</span>
                  </span>

                  {(task.attachments?.length || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{task.attachments.length}</span>
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <aside className="xl:col-span-4 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-slate-600" />
            <span>Activity feed</span>
          </h2>
          <span className="text-xs text-slate-400">{activities.length} recent</span>
        </div>

        {activities.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No workspace activity recorded yet.
          </p>
        ) : (
          <ul className="space-y-3.5 max-h-[34rem] overflow-y-auto pr-1">
            {activities.map((item) => (
              <li key={item._id} className="flex items-start gap-3 text-xs">
                <span className="mt-0.5 w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold flex items-center justify-center shrink-0">
                  {(item.actorName || 'U')[0].toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-slate-800 leading-snug">
                    <span className="font-semibold">{item.actorName}</span>{' '}
                    <span className="text-slate-600">{item.message}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatTimestamp(item.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {showCreateModal && (
        <TaskModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateTask}
        />
      )}
    </div>
  );
}
