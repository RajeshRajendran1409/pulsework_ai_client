import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  Trash2,
  Edit3,
  Sparkles,
  Send,
  FileImage,
  X,
  Calendar,
} from 'lucide-react';
import * as taskService from '../services/taskService';
import {
  StatusBadge,
  PriorityBadge,
  formatDueDateLabel,
  formatDateToDDMMYYYY,
  formatFileSize,
} from '../components/Badges';
import TaskModal from '../components/TaskModal';

const ALLOWED_TYPES = ['image/png', 'image/jpeg'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [showEditModal, setShowEditModal] = useState(false);
  const [deletingTask, setDeletingTask] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadAlert, setUploadAlert] = useState('');

  const [summaryText, setSummaryText] = useState('');
  const [summarising, setSummarising] = useState(false);

  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [qaResult, setQaResult] = useState(null);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const res = await taskService.getTaskById(id);
      setTask(res.task);
      setSummaryText(res.task.aiSummary || '');
    } catch (err) {
      setPageError(err.message || 'Failed to load task details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleQuickPatch = async (patch) => {
    try {
      const res = await taskService.updateTask(id, patch);
      setTask(res.task);
    } catch (err) {
      setPageError(err.message || 'Failed to update task');
    }
  };

  const handleEditSave = async (payload) => {
    const res = await taskService.updateTask(id, payload);
    setTask(res.task);
    setShowEditModal(false);
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Permanently delete this task and all its attachments?')) {
      return;
    }
    setDeletingTask(true);
    try {
      await taskService.deleteTask(id);
      navigate('/tasks', { replace: true });
    } catch (err) {
      setPageError(err.message || 'Failed to delete task');
      setDeletingTask(false);
    }
  };

  const processFileUpload = async (file) => {
    setUploadAlert('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadAlert('Unsupported file format. Please upload a PNG or JPG image.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setUploadAlert('File exceeds the 5 MB size limit.');
      return;
    }

    setUploading(true);
    try {
      const res = await taskService.uploadAttachment(id, file);
      setTask(res.task);
    } catch (err) {
      setUploadAlert(err.message || 'Attachment upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAttachment = async (attachmentId) => {
    setUploadAlert('');
    try {
      const res = await taskService.removeAttachment(id, attachmentId);
      setTask(res.task);
    } catch (err) {
      setUploadAlert(err.message || 'Failed to remove attachment');
    }
  };

  const handleSummarise = async () => {
    setSummarising(true);
    try {
      const res = await taskService.summariseTask(id);
      setSummaryText(res.summary);
      if (res.task) setTask(res.task);
    } catch (err) {
      setSummaryText(err.message || 'Unable to generate summary.');
    } finally {
      setSummarising(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    try {
      const res = await taskService.askTaskDocuments(id, question.trim());
      setQaResult(res);
    } catch (err) {
      setQaResult({
        answer: err.message || 'Could not process query.',
        sources: [],
      });
    } finally {
      setAsking(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 bg-white rounded-xl border border-slate-200 animate-pulse" />
          <div className="lg:col-span-5 h-80 bg-white rounded-xl border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (pageError || !task) {
    return (
      <div className="bg-white rounded-xl border border-rose-200 p-8 max-w-lg mx-auto text-center">
        <p className="text-sm font-medium text-rose-700">{pageError || 'Task not found'}</p>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-slate-900 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tasks</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tasks</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            disabled={deletingTask}
            onClick={handleDeleteTask}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deletingTask ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <h1 className="text-xl font-bold text-slate-900">{task.title}</h1>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 ml-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatDueDateLabel(task.dueDate)}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Update task status"
                  value={task.status}
                  onChange={(e) => handleQuickPatch({ status: e.target.value })}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-900"
                >
                  <option value="To do">To do</option>
                  <option value="Doing">Doing</option>
                  <option value="Done">Done</option>
                </select>
                <select
                  aria-label="Update task priority"
                  value={task.priority}
                  onChange={(e) => handleQuickPatch({ priority: e.target.value })}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-900"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Description
              </h2>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {task.description || 'No description provided.'}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Attachments</h2>
              <span className="text-xs text-slate-500">
                {task.attachments?.length || 0} file(s)
              </span>
            </div>

            {uploadAlert && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {uploadAlert}
              </div>
            )}

            {task.attachments && task.attachments.length > 0 && (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {task.attachments.map((att) => (
                  <li
                    key={att._id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileImage className="w-4 h-4 text-slate-500 shrink-0" />
                      <a
                        href={taskService.getAttachmentFileUrl(task._id, att._id)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-slate-800 hover:underline truncate"
                      >
                        {att.originalName}
                      </a>
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        {formatFileSize(att.size)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att._id)}
                      aria-label={`Remove ${att.originalName}`}
                      className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const droppedFile = e.dataTransfer?.files?.[0];
                processFileUpload(droppedFile);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-slate-900 bg-slate-100'
                  : 'border-slate-300 bg-slate-50 hover:border-slate-400'
              }`}
            >
              <Upload className="w-5 h-5 text-slate-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">
                {uploading ? 'Uploading attachment...' : 'Drop PNG / JPG here (max 5 MB)'}
              </p>
              <p className="mt-1 text-xs text-slate-500">or click to browse files</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                onChange={(e) => processFileUpload(e.target.files?.[0])}
                className="hidden"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-slate-700" />
                <span>AI summary</span>
              </h2>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 min-h-24 text-sm text-slate-700 leading-relaxed">
              {summaryText || 'Click Summarise to generate an overview of this task and its attached assets.'}
            </div>

            <button
              type="button"
              onClick={handleSummarise}
              disabled={summarising}
              className="w-full sm:w-auto rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              {summarising ? 'Summarising...' : 'Summarise'}
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Ask your documents</h2>

            <form onSubmit={handleAsk} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Question"
                aria-label="Ask a question about task documents"
                className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              />
              <button
                type="submit"
                disabled={asking || !question.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{asking ? '...' : 'Ask'}</span>
              </button>
            </form>

            {qaResult && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                <p className="text-sm text-slate-800 leading-relaxed">{qaResult.answer}</p>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>Sources: </span>
              <span className="font-medium text-slate-700">
                {qaResult?.sources?.length
                  ? qaResult.sources.join(', ')
                  : task.attachments?.length
                    ? task.attachments.map((a) => a.originalName).join(', ')
                    : 'Task Brief'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <TaskModal
          initialData={{
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: formatDateToDDMMYYYY(task.dueDate),
          }}
          onClose={() => setShowEditModal(false)}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}
