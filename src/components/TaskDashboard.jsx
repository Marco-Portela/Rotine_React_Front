import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Baixa', badgeClass: 'priority-low' },
  { value: 'MEDIUM', label: 'Média', badgeClass: 'priority-medium' },
  { value: 'HIGH', label: 'Alta', badgeClass: 'priority-high' },
];

function getPriorityInfo(priority) {
  const normalized = (priority || 'MEDIUM').toUpperCase();
  return (
    PRIORITY_OPTIONS.find((item) => item.value === normalized) || {
      value: normalized,
      label: normalized,
      badgeClass: 'priority-medium',
    }
  );
}

function formatDateInput(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function TaskDashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editPriority, setEditPriority] = useState('MEDIUM');

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/tasks');
      setTasks(Array.isArray(data) ? data : data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateTask(event) {
    event.preventDefault();
    if (!title.trim()) return;

    setError('');
    try {
      const body = {
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate || undefined,
        priority,
      };

      const created = await apiRequest('/tasks', {
        method: 'POST',
        body,
      });

      const newTask = created.task || created;
      setTasks((prev) => [newTask, ...prev]);

      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('MEDIUM');
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditing(task) {
    setError('');
    setEditingId(task.id);
    setEditTitle(task.title || '');
    setEditDescription(task.description || '');
    setEditDueDate(formatDateInput(task.dueDate));
    setEditPriority((task.priority || 'MEDIUM').toUpperCase());
  }

  function cancelEditing() {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
    setEditDueDate('');
    setEditPriority('MEDIUM');
  }

  async function handleSaveEdit(event, taskId) {
    event.preventDefault();
    if (!editTitle.trim()) return;

    setError('');
    try {
      const body = {
        title: editTitle.trim(),
        description: editDescription.trim() || null,
        dueDate: editDueDate || null,
        priority: editPriority,
      };

      const updated = await apiRequest(`/tasks/${taskId}`, {
        method: 'PUT',
        body,
      });

      const updatedTask = updated.task || updated;
      setTasks((prev) =>
        prev.map((item) => (item.id === taskId ? { ...item, ...updatedTask } : item))
      );
      cancelEditing();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleStatus(task) {
    setError('');
    const nextStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';

    try {
      const updated = await apiRequest(`/tasks/${task.id}`, {
        method: 'PUT',
        body: { status: nextStatus },
      });

      const updatedTask = updated.task || updated;
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? { ...item, ...updatedTask } : item))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(id) {
    setError('');
    try {
      await apiRequest(`/tasks/${id}`, {
        method: 'DELETE',
      });

      setTasks((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleCreateTask} className="task-form-card">
        <h3 className="task-form-title">Nova Tarefa</h3>

        <div className="form-stack">
          <input
            type="text"
            placeholder="Título da tarefa *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="field-input"
          />

          <input
            type="text"
            placeholder="Descrição (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="field-input"
          />

          <div className="task-form-footer">
            <div className="date-group">
              <label htmlFor="priority" className="date-label">
                Prioridade:
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="field-input"
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="date-group">
              <label htmlFor="dueDate" className="date-label">
                Prazo:
              </label>
              <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="field-input"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Adicionar
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <p className="empty-state">Carregando tarefas...</p>
      ) : tasks.length === 0 ? (
        <p className="empty-state">Nenhuma tarefa cadastrada ainda. Crie a primeira acima!</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            const isEditing = editingId === task.id;
            const priorityInfo = getPriorityInfo(task.priority);

            if (isEditing) {
              return (
                <li key={task.id} className="task-edit-card">
                  <form onSubmit={(e) => handleSaveEdit(e, task.id)} className="form-stack">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      className="field-input"
                    />
                    <input
                      type="text"
                      placeholder="Descrição"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="field-input"
                    />
                    <div className="task-form-footer">
                      <div className="date-group">
                        <label htmlFor={`edit-priority-${task.id}`} className="date-label">
                          Prioridade:
                        </label>
                        <select
                          id={`edit-priority-${task.id}`}
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="field-input"
                        >
                          {PRIORITY_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="field-input"
                      />

                      <div className="task-actions">
                        <button type="submit" className="btn btn-primary btn-sm">
                          Salvar
                        </button>
                        <button type="button" onClick={cancelEditing} className="btn btn-secondary btn-sm">
                          Cancelar
                        </button>
                      </div>
                    </div>
                  </form>
                </li>
              );
            }

            return (
              <li key={task.id} className={`task-card ${isCompleted ? 'is-completed' : ''}`}>
                <div className="task-content">
                  <div className="task-header-row">
                    <strong className="task-title">{task.title}</strong>
                    <span className={`priority-badge ${priorityInfo.badgeClass}`}>
                      {priorityInfo.label}
                    </span>
                  </div>
                  {task.description && <p className="task-description">{task.description}</p>}
                  {task.dueDate && (
                    <small className="task-due-date">
                      Prazo: {new Date(task.dueDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                    </small>
                  )}
                </div>

                <div className="task-actions">
                  <button
                    type="button"
                    onClick={() => startEditing(task)}
                    className="btn btn-secondary btn-sm"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(task)}
                    className={`btn btn-sm ${isCompleted ? 'btn-warning' : 'btn-success'}`}
                  >
                    {isCompleted ? 'Reabrir' : 'Concluir'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    className="btn btn-danger btn-sm"
                  >
                    Excluir
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}