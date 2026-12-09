import { useState, useRef } from 'react';
import { Calendar, X } from 'lucide-react';

const STATUS_OPTIONS = ['To do', 'Doing', 'Done'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Urgent'];

function isValidDDMMYYYY(value) {
  if (!value) return true;
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function toISODate(ddmmyyyy) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(ddmmyyyy.trim());
  if (!match) return '';
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function fromISODate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return '';
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export default function TaskModal({ onClose, onSave, initialData = null, isPage = false }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [status, setStatus] = useState(initialData?.status || 'To do');
  const [priority, setPriority] = useState(initialData?.priority || 'Medium');
  const [dueDate, setDueDate] = useState(initialData?.dueDate || '');

  const [titleError, setTitleError] = useState('');
  const [dueDateError, setDueDateError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hiddenDateRef = useRef(null);

  const validateTitle = (value) => {
    const trimmed = value.trim();
    if (trimmed.length < 3 || trimmed.length > 120) {
      setTitleError('Title must be 3-120 characters');
      return false;
    }
    setTitleError('');
    return true;
  };

  const handleDueDateChange = (val) => {
    setDueDate(val);
    if (!val.trim() || isValidDDMMYYYY(val)) {
      setDueDateError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const titleValid = validateTitle(title);
    const dateValid = isValidDDMMYYYY(dueDate);
    if (!dateValid) {
      setDueDateError('Use dd-mm-yyyy format');
    }

    if (!titleValid || !dateValid) return;

    setSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate.trim() || null,
      });
    } catch (err) {
      setSubmitError(err.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  const cardContent = (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-2xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900">
          {initialData ? 'Edit Task' : 'New Task'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
        {submitError && (
          <div
            role="alert"
            className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700"
          >
            {submitError}
          </div>
        )}

        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1.5">
            Title
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) validateTitle(e.target.value);
            }}
            onBlur={() => validateTitle(title)}
            placeholder="e.g., Prepare Q4 report"
            className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 transition-colors ${
              titleError
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
            }`}
          />
          {titleError && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {titleError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-description" className="block text-sm font-medium text-slate-700 mb-1.5">
            Description
          </label>
          <textarea
            id="task-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline task scope, deliverables, and context..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="task-status" className="block text-sm font-medium text-slate-700 mb-1.5">
              Status
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700 mb-1.5">
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700 mb-1.5">
              Due date
            </label>
            <div className="relative flex items-center">
              <input
                id="task-due-date"
                type="text"
                value={dueDate}
                onChange={(e) => handleDueDateChange(e.target.value)}
                placeholder="dd-mm-yyyy"
                maxLength={10}
                className={`w-full rounded-lg border px-3 py-2 pr-9 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  dueDateError
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                }`}
              />
              <button
                type="button"
                aria-label="Open calendar date picker"
                onClick={() => hiddenDateRef.current?.showPicker?.() || hiddenDateRef.current?.click()}
                className="absolute right-2.5 text-slate-400 hover:text-slate-700"
              >
                <Calendar className="w-4 h-4" />
              </button>
              <input
                ref={hiddenDateRef}
                type="date"
                tabIndex={-1}
                aria-hidden="true"
                value={toISODate(dueDate)}
                onChange={(e) => {
                  const formatted = fromISODate(e.target.value);
                  handleDueDateChange(formatted);
                }}
                className="sr-only"
              />
            </div>
            {dueDateError && (
              <p className="mt-1 text-xs text-rose-600">{dueDateError}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Saving...' : 'Save task'}
          </button>
        </div>
      </form>
    </div>
  );

  if (isPage) {
    return <div className="flex justify-center py-6">{cardContent}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="New Task"
    >
      {cardContent}
    </div>
  );
}
