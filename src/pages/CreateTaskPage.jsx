import { useNavigate } from 'react-router-dom';
import TaskModal from '../components/TaskModal';
import * as taskService from '../services/taskService';

export default function CreateTaskPage() {
  const navigate = useNavigate();

  const handleSave = async (payload) => {
    const res = await taskService.createTask(payload);
    navigate(`/tasks/${res.task._id}`);
  };

  return (
    <TaskModal
      isPage
      onClose={() => navigate('/tasks')}
      onSave={handleSave}
    />
  );
}
