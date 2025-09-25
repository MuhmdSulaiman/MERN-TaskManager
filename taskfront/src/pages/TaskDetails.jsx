import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../api';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await api(`/api/tasks/${id}`);
      setLoading(false);
      if (res.ok) setTask(res.body.task);
      else if (res.status === 401) navigate('/login');
      else {
        alert(res.body?.error || 'Task not found');
        navigate('/tasks');
      }
    })();
    // eslint-disable-next-line
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    const res = await api(`/api/tasks/${id}`, { method: 'DELETE' });
    if (res.ok) navigate('/tasks');
    else alert(res.body?.error || 'Could not delete');
  };

  if (loading) return <p>Loading...</p>;
  if (!task) return <p>Task not found</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>{task.title}</h2>
      <p>{task.description}</p>
      <p><strong>Status:</strong> {task.status}</p>
      <p><strong>Due:</strong> {task.dueDate ? new Date(task.dueDate).toLocaleString() : '—'}</p>

      <div style={{ marginTop: 12 }}>
        <Link to={`/tasks/${id}/edit`}><button>Edit</button></Link>
        <button onClick={handleDelete} style={{ marginLeft: 8 }}>Delete</button>
        <button onClick={() => navigate('/tasks')} style={{ marginLeft: 8 }}>Back to list</button>
      </div>
    </div>
  );
}
