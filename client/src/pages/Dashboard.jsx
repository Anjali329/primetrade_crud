import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { LogOut, Plus, Edit2, Trash2, CheckCircle, Clock } from 'lucide-react';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', status: 'PENDING', priority: 'MEDIUM' });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/auth');
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchTasks();
  }, [navigate]);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error', err);
    }
    localStorage.removeItem('user');
    navigate('/auth');
  };

  const handleOpenModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setFormData({ title: task.title, description: task.description || '', status: task.status, priority: task.priority });
    } else {
      setEditingTask(null);
      setFormData({ title: '', description: '', status: 'PENDING', priority: 'MEDIUM' });
    }
    setIsModalOpen(true);
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, formData);
      } else {
        await api.post('/tasks', formData);
      }
      setIsModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error('Failed to save task', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        fetchTasks();
      } catch (err) {
        console.error('Failed to delete task', err);
      }
    }
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'DONE' ? 'PENDING' : 'DONE';
    try {
      await api.put(`/tasks/${task.id}`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Loading...</div>;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="flex-between glass-panel animate-fade-in" style={{ padding: '1.5rem 2rem', marginBottom: '2rem' }}>
        <div>
          <h1 className="gradient-text">TaskFlow Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Welcome back, {user?.name}</p>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost" style={{ color: 'var(--danger)' }}>
          <LogOut size={18} /> Logout
        </button>
      </header>

      {/* Main Content */}
      <main className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="flex-between mb-8">
          <h2>Your Tasks</h2>
          <button onClick={() => handleOpenModal()} className="btn btn-primary">
            <Plus size={18} /> New Task
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="glass-panel flex-center" style={{ padding: '4rem', flexDirection: 'column', color: 'var(--text-muted)' }}>
            <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p>You have no tasks yet. Create one to get started!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
            {tasks.map((task) => (
              <div key={task.id} className="glass-panel" style={{ padding: '1.5rem', transition: 'transform 0.2s' }}>
                <div className="flex-between mb-4">
                  <span className={`badge badge-${task.status.toLowerCase()}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  <span className={`priority-${task.priority.toLowerCase()}`} style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {task.priority}
                  </span>
                </div>
                <h3 style={{ marginBottom: '0.5rem', textDecoration: task.status === 'DONE' ? 'line-through' : 'none', color: task.status === 'DONE' ? 'var(--text-muted)' : 'inherit' }}>
                  {task.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', minHeight: '2.7rem' }}>
                  {task.description || 'No description provided.'}
                </p>
                <div className="flex-between" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                  <button onClick={() => handleToggleStatus(task)} className="btn-ghost" title="Toggle Status" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: task.status === 'DONE' ? 'var(--success)' : 'var(--text-muted)' }}>
                    {task.status === 'DONE' ? <CheckCircle size={20} /> : <Clock size={20} />}
                  </button>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleOpenModal(task)} className="btn-ghost" style={{ padding: '0.5rem', border: 'none', background: 'transparent', cursor: 'pointer' }}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(task.id)} className="btn-ghost" style={{ padding: '0.5rem', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--danger)' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal overlay */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 className="mb-4">{editingTask ? 'Edit Task' : 'New Task'}</h2>
            <form onSubmit={handleSubmitTask}>
              <div className="input-group">
                <label>Title</label>
                <input type="text" name="title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input-field" required />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="input-field" rows="3" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="input-field" style={{ appearance: 'none' }}>
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Priority</label>
                  <select name="priority" value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})} className="input-field" style={{ appearance: 'none' }}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Task</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
