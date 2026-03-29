import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle, Circle, CheckSquare, Save, Edit3, List } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export const TasksPage = ({ initialSubView = 'all' }: { initialSubView?: 'all' | 'active' | 'finished' }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [finishedTasks, setFinishedTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'edit'>('list');
  const [subView, setSubView] = useState<'all' | 'active' | 'finished'>(initialSubView);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      if (data.success) {
        setTasks(data.tasks);
        setFinishedTasks(data.finishedTasks);
      }
      
      const rawResponse = await fetch('/api/tasks/raw');
      const rawData = await rawResponse.json();
      if (rawData.success) {
        setRawContent(rawData.content);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (newTask.trim()) {
      try {
        const response = await fetch('/api/tasks/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: newTask })
        });
        if (response.ok) {
          setNewTask('');
          fetchTasks();
        }
      } catch (error) {
        console.error('Failed to add task:', error);
      }
    }
  };

  const saveRawContent = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/tasks/raw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: rawContent })
      });
      if (response.ok) {
        fetchTasks();
        setViewMode('list');
      }
    } catch (error) {
      console.error('Failed to save raw tasks:', error);
    } finally {
      setSaving(false);
    }
  };

  const completeTask = async (text: string) => {
    try {
      const response = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (response.ok) {
        fetchTasks();
      }
    } catch (error) {
      console.error('Failed to complete task:', error);
    }
  };

  const deleteTask = async (text: string, completed: boolean) => {
    try {
      const response = await fetch('/api/tasks/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, completed })
      });
      if (response.ok) {
        fetchTasks();
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <CheckSquare className="text-blue-500" /> AI-TASK
          </h1>
          <p className="text-gray-400">Manage your tasks stored in task.md and finish_task.md</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded flex items-center gap-2 transition-colors ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-400 hover:text-white'}`}
          >
            <List size={18} /> List View
          </button>
          <button
            onClick={() => setViewMode('edit')}
            className={`px-4 py-2 rounded flex items-center gap-2 transition-colors ${viewMode === 'edit' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-400 hover:text-white'}`}
          >
            <Edit3 size={18} /> Raw Editor
          </button>
        </div>
      </header>

      {viewMode === 'list' ? (
        <div className="bg-slate-800 p-6 rounded-lg shadow">
          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              placeholder="Add a new task..."
              className="flex-1 p-2 rounded bg-slate-900 text-white border border-slate-700 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={addTask}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus size={20} /> Add
            </button>
          </div>

          <div className="space-y-8">
            {/* Active Tasks */}
            {(subView === 'all' || subView === 'active') && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Circle size={18} className="text-blue-400" /> Active Tasks
                </h2>
                <div className="space-y-3">
                  {tasks.length === 0 ? (
                    <p className="text-gray-500 italic">No active tasks.</p>
                  ) : (
                    tasks.map(task => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between p-4 bg-slate-900 rounded border border-slate-700 group"
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => completeTask(task.text)}
                            className="text-gray-500 hover:text-green-400 transition-colors"
                          >
                            <Circle size={24} />
                          </button>
                          <span className="text-white">
                            {task.text}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteTask(task.text, false)}
                          className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Finished Tasks */}
            {(subView === 'all' || subView === 'finished') && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-400" /> Finished Tasks
                </h2>
                <div className="space-y-3">
                  {finishedTasks.length === 0 ? (
                    <p className="text-gray-500 italic">No finished tasks yet.</p>
                  ) : (
                    finishedTasks.map(task => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between p-4 bg-slate-900/50 rounded border border-slate-800 group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-green-500">
                            <CheckCircle size={24} />
                          </div>
                          <span className="line-through text-gray-500">
                            {task.text}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteTask(task.text, true)}
                          className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-slate-800 p-6 rounded-lg shadow space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Edit3 size={18} className="text-blue-400" /> Raw Markdown Editor (task.md)
            </h2>
            <button
              onClick={saveRawContent}
              disabled={saving}
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={20} /> {saving ? 'Saving...' : 'Save Instructions'}
            </button>
          </div>
          <p className="text-sm text-gray-400">
            You can write instructions here for the AI. Lines starting with <code className="bg-slate-900 px-1 rounded text-blue-400">- [ ]</code> will be parsed as tasks.
          </p>
          <textarea
            value={rawContent}
            onChange={(e) => setRawContent(e.target.value)}
            className="w-full h-[500px] p-4 rounded bg-slate-900 text-white border border-slate-700 font-mono text-sm focus:outline-none focus:border-blue-500"
            placeholder="# Instructions&#10;&#10;Write your instructions here...&#10;&#10;- [ ] Task 1"
          />
        </div>
      )}
    </div>
  );
};
