import { useState, useEffect } from 'react';
import { useLoading } from '../lib/LoadingContext';
import { Modal } from './Modal';

export const SettingsPage = () => {
  const [theme, setTheme] = useState('light');
  const [apiKey, setApiKey] = useState('');
  const [databaseUrl, setDatabaseUrl] = useState('');
  const [sitemap, setSitemap] = useState('');
  const [robots, setRobots] = useState('');
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const { setIsLoading } = useLoading();

  useEffect(() => {
    // Load settings from localStorage
    const savedTheme = localStorage.getItem('theme');
    const savedApiKey = localStorage.getItem('apiKey');
    const savedDatabaseUrl = localStorage.getItem('databaseUrl');
    if (savedTheme) setTheme(savedTheme);
    if (savedApiKey) setApiKey(savedApiKey);
    if (savedDatabaseUrl) setDatabaseUrl(savedDatabaseUrl);
    
    // Load files
    const loadFile = async (filename: string, setter: (val: string) => void) => {
      try {
        const response = await fetch(`/api/settings/file/${filename}`);
        const data = await response.json();
        if (data.success) setter(data.content);
      } catch (err) {
        console.error(err);
      }
    };
    loadFile('sitemap.xml', setSitemap);
    loadFile('robots.txt', setRobots);
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    localStorage.setItem('theme', theme);
    localStorage.setItem('apiKey', apiKey);
    localStorage.setItem('databaseUrl', databaseUrl);
    
    // Save files
    const saveFile = async (filename: string, content: string) => {
      try {
        await fetch(`/api/settings/file/${filename}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });
      } catch (err) {
        console.error(err);
      }
    };
    await saveFile('sitemap.xml', sitemap);
    await saveFile('robots.txt', robots);
    
    setIsLoading(false);
    setIsSettingsModalOpen(false);
    alert('Settings saved successfully!');
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-white">Settings</h2>
      <button 
        onClick={() => setIsSettingsModalOpen(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Edit Settings
      </button>
      <Modal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} title="Edit Settings">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Theme</label>
            <select 
              value={theme} 
              onChange={(e) => setTheme(e.target.value)}
              className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-white"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">API Key</label>
            <input 
              type="password" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">Database Connection String</label>
            <input 
              type="password" 
              value={databaseUrl}
              onChange={(e) => setDatabaseUrl(e.target.value)}
              className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-white"
              placeholder="mongodb+srv://..."
            />
            <p className="text-xs text-gray-400 mt-1">
              For security, please ensure this value is also set in your environment variables as <code>DATABASE_URL</code>.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">sitemap.xml</label>
            <textarea 
              value={sitemap}
              onChange={(e) => setSitemap(e.target.value)}
              className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-white font-mono"
              rows={5}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">robots.txt</label>
            <textarea 
              value={robots}
              onChange={(e) => setRobots(e.target.value)}
              className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-white font-mono"
              rows={5}
            />
          </div>
          <button 
            onClick={handleSave}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full"
          >
            Save Settings
          </button>
        </div>
      </Modal>
    </div>
  );
};
