import { useState, useEffect } from 'react';
import { useLoading } from '../lib/LoadingContext';

export const AccountPage = () => {
  const [apiKey, setApiKey] = useState('');
  const { setIsLoading } = useLoading();

  useEffect(() => {
    const fetchSettings = async () => {
      const dbUrl = localStorage.getItem('databaseUrl');
      if (!dbUrl) return;
      try {
        const response = await fetch('/api/vault/get-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ connectionString: dbUrl }),
        });
        const data = await response.json();
        if (data.success && data.settings) setApiKey(data.settings.apiKey || '');
      } catch (err) {
        console.error(err);
      }
    };
    fetchSettings();
  }, []);

  const saveApiKey = async () => {
    const dbUrl = localStorage.getItem('databaseUrl');
    if (!dbUrl) return;
    setIsLoading(true);
    try {
      await fetch('/api/vault/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionString: dbUrl, settings: { apiKey } }),
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-slate-800 p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-6 text-white">Account Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Email</label>
            <input type="email" value="xpider.social@gmail.com" disabled className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="bg-slate-800 p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-6 text-white">API Key for External Access</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Vault API Key</label>
            <input type="text" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="mt-1 block w-full border border-slate-700 rounded-md p-2 bg-slate-900 text-white" />
            <button onClick={saveApiKey} className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save API Key</button>
          </div>
        </div>
      </div>
    </div>
  );
};
