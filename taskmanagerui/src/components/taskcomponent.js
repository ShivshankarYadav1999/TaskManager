import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Cookies from 'js-cookie';

const emptyTask = {
    title: '',
    description: '',
    dueDate: '',
    isCompleted: false
};

export default function TaskComponent({ tasksfromProps, loading }) {
    const navigate = useNavigate();
    const userName = Cookies.get('username');
    const userRole = Cookies.get('userrole');
    const [tasks, settasks] = useState(tasksfromProps || []);
    const [formTask, setFormTask] = useState(emptyTask);
    const [editingId, setEditingId] = useState(null);
    const [savedCompletionState, setSavedCompletionState] = useState({});
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        const incomingTasks = tasksfromProps || [];
        settasks(incomingTasks);
        setSavedCompletionState(getCompletionState(incomingTasks));
    }, [tasksfromProps]);

    const pendingCompletionChanges = tasks.filter(task =>
        savedCompletionState[task.id] !== undefined &&
        savedCompletionState[task.id] !== !!task.isCompleted
    );

    function handlecheckchange(e, task) {
        const updatedTasks = tasks.map(t => {
            if (t.id === task.id) {
                return { ...t, isCompleted: e.target.checked };
            }
            return t;
        });
        settasks(updatedTasks);
        setSaveMessage('');
    }

    function handleInputChange(e) {
        const { name, value } = e.target;
        setFormTask({ ...formTask, [name]: value });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (!formTask.title.trim()) {
            return;
        }

        if (editingId) {
            settasks(tasks.map(task => task.id === editingId ? { ...task, ...formTask } : task));
            setEditingId(null);
            try{
                await api.put(`/TasksManager/id?id=${encodeURIComponent(editingId)}`, {
                    title: formTask.title,
                    description: formTask.description,
                    isCompleted: !!formTask.isCompleted,
                    dueDate: formTask.dueDate
                });
            }catch (err) {
                setSaveMessage(`Failed to save changes. ${err.message}`);
            } finally {
            setSaving(false);
            }
        } else {
            try{
                const response = await api.post(`/TasksManager`, {
                    title: formTask.title,
                    description: formTask.description,
                    dueDate: formTask.dueDate
                });
                if(response)
                {
                    const saveTask = response.data;
                    settasks((prev)=>[saveTask,...prev]);
                }

            }catch (err) {
                setSaveMessage(`Failed to save changes. ${err.message}`);
            } finally {
            setSaving(false);
            }
        }

        setFormTask(emptyTask);
    }

    function handleEdit(task) {
        setEditingId(task.id);
        setFormTask({
            title: task.title || '',
            description: task.description || '',
            dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
            isCompleted: !!task.isCompleted
        });
    }

    function handleDelete(taskId) {
        var isConfirmed = window.confirm('Are you sure you want to delete this task?');
        if (!isConfirmed) {
            return;
        }
        settasks(tasks.filter(task => task.id !== taskId));
        if (editingId === taskId) {
            setEditingId(null);
            setFormTask(emptyTask);
        }
        try{
            api.delete(`/TasksManager/id?id=${encodeURIComponent(taskId)}`);
        }
        catch(err)
        {
            setSaveMessage(`Failed to delete. ${err.message}`);
        } finally {
            setSaving(false);
        }
    }

    function handleCancelEdit() {
        setEditingId(null);
        setFormTask(emptyTask);
    }

    function handleLogout() {
        Cookies.remove('token');
        Cookies.remove('username');
        Cookies.remove('userrole');
        navigate('/login');
    }

    function getCompletionState(taskList) {
        return taskList.reduce((state, task) => {
            state[task.id] = !!task.isCompleted;
            return state;
        }, {});
    }

    async function handleSaveAllChanges() {
        if (pendingCompletionChanges.length === 0) {
            setSaveMessage('No completion changes to save.');
            return;
        }

        setSaving(true);
        setSaveMessage('');

        try {
            await Promise.all(pendingCompletionChanges.map(task => {
                const completedAt = task.isCompleted
                    ? task.completedAt || new Date().toISOString()
                    : null;

                return api.put(`/TasksManager/id?id=${encodeURIComponent(task.id)}`, {
                    title: task.title,
                    description: task.description,
                    isCompleted: !!task.isCompleted,
                    dueDate: task.dueDate,
                    completedAt
                });
            }));

            setSavedCompletionState(getCompletionState(tasks));
            setSaveMessage('All completion changes saved.');
        } catch (err) {
            setSaveMessage(`Failed to save changes. ${err.message}`);
        } finally {
            setSaving(false);
        }
    }

    function getDueLabel(dueDate) {
        if (!dueDate) {
            return 'No due date';
        }

        const diffDays = Math.ceil(
            (new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24)
        );

        if (diffDays < 0) {
            return 'Expired';
        }

        if (diffDays === 0) {
            return 'Due today';
        }

        return `${diffDays} day${diffDays === 1 ? '' : 's'} left`;
    }

    return (
        <section className="task-board">
            <div className="task-board__header">
                <div>
                    <p className="eyebrow">Task Manager</p>
                    <h1>My Tasks</h1>
                </div>
                <div className="task-board__header-actions">
                    <div className="user-profile">
                        <div className="user-profile__avatar">
                            {(userName || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="user-profile__details">
                            <span>{userName || 'User Profile'}</span>
                            <button type="button" onClick={handleLogout}>Log out</button>
                        </div>
                    </div>
                    <div className="task-board__stats">
                        <span>{tasks.length} total</span>
                        <span>{tasks.filter(task => task.isCompleted).length} done</span>
                    </div>
                </div>
            </div>

            <form className="task-form" onSubmit={handleSubmit}>
                <div className="field-group">
                    <label htmlFor="task-title">Title</label>
                    <input
                        id="task-title"
                        name="title"
                        value={formTask.title}
                        onChange={handleInputChange}
                        placeholder="Add a task title"
                    />
                </div>
                <div className="field-group field-group--wide">
                    <label htmlFor="task-description">Description</label>
                    <input
                        id="task-description"
                        name="description"
                        value={formTask.description}
                        onChange={handleInputChange}
                        placeholder="What needs to happen?"
                    />
                </div>
                <div className="field-group">
                    <label htmlFor="task-due">Due date</label>
                    <input
                        id="task-due"
                        name="dueDate"
                        type="date"
                        value={formTask.dueDate}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="task-form__actions">
                    {editingId && (
                        <button className="button button--muted" type="button" onClick={handleCancelEdit}>
                            Cancel
                        </button>
                    )}
                    <button className="button button--primary" type="submit">
                        {editingId ? 'Update Task' : 'Add Task'}
                    </button>
                </div>
            </form>

            {loading ? (
                <div className="empty-state">Loading tasks...</div>
            ) : tasks.length === 0 ? (
                <div className="empty-state">No tasks found. Add your first task above.</div>
            ) : (
                <>
                    <div className="task-list">
                        {tasks.map(task => (
                            <article className={`task-item ${task.isCompleted ? 'task-item--done' : ''}`} key={task.id}>
                                <label className="task-check">
                                    <input
                                        type="checkbox"
                                        checked={!!task.isCompleted}
                                        onChange={(e) => handlecheckchange(e, task)}
                                    />
                                    <span></span>
                                </label>
                                <div className="task-item__content">
                                    <div className="task-item__title-row">
                                        <h2>{task.title}</h2>
                                        <span className={`status-badge ${task.isCompleted ? 'status-badge--done' : ''}`}>
                                            {task.isCompleted ? 'Completed' : 'Open'}
                                        </span>
                                    </div>
                                    <p>{task.description || 'No description added.'}</p>
                                    <div className="task-meta">
                                        <span>Created {task.createdAt ? new Date(task.createdAt).toLocaleDateString() : 'today'}</span>
                                        <span>{getDueLabel(task.dueDate)}</span>
                                    </div>
                                </div>
                                <div className="task-item__actions">
                                    <button className="button button--light" type="button" onClick={() => handleEdit(task)}>
                                        Edit
                                    </button>
                                    { userRole === 'Admin' && <button className="button button--danger" type="button" onClick={() => handleDelete(task.id)}>
                                        Delete
                                    </button>}
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="task-save-bar">
                        <span>
                            {pendingCompletionChanges.length > 0
                                ? `${pendingCompletionChanges.length} completion change${pendingCompletionChanges.length === 1 ? '' : 's'} pending`
                                : 'Completion changes are up to date'}
                        </span>
                        {saveMessage && <span className="task-save-bar__message">{saveMessage}</span>}
                        <button
                            className="button button--primary"
                            type="button"
                            onClick={handleSaveAllChanges}
                            disabled={saving || pendingCompletionChanges.length === 0}
                        >
                            {saving ? 'Saving...' : 'Complete Selected'}
                        </button>
                    </div>
                </>
            )}
        </section>
    )
}
