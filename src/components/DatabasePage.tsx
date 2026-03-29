import { useState, useEffect } from 'react';
import { useLoading } from '../lib/LoadingContext';

export const DatabasePage = () => {
  const [status, setStatus] = useState<'checking' | 'active' | 'inactive'>('checking');
  const [details, setDetails] = useState<any>(null);
  const { setIsLoading } = useLoading();

  useEffect(() => {
    const checkConnection = async () => {
      setIsLoading(true);
      const dbUrl = localStorage.getItem('databaseUrl');
      
      if (!dbUrl) {
        setStatus('inactive');
        setIsLoading(false);
        return;
      }

      // Real connection check
      try {
        const response = await fetch('/api/check-db-connection', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ connectionString: dbUrl }),
        });

        if (response.ok) {
          const data = await response.json();
          setStatus('active');
          setDetails({
            url: dbUrl.replace(/:[^@]+@/, ':****@'), // Mask password
            connectedAt: new Date().toISOString(),
            type: 'MongoDB',
            status: 'Connected',
            version: data.version,
            uptime: data.uptime,
            connections: data.connections,
            mem: data.mem
          });
        } else {
          setStatus('inactive');
          setDetails({
            error: 'Connection failed',
          });
        }
      } catch (err) {
        setStatus('inactive');
        setDetails({
          error: 'Connection failed',
        });
      } finally {
        setIsLoading(false);
      }
    };
    checkConnection();
  }, [setIsLoading]);

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-white">Database Connection</h2>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-white">
          <span className={`w-3 h-3 rounded-full ${status === 'active' ? 'bg-green-500' : status === 'inactive' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
          <span className="font-medium capitalize">{status}</span>
        </div>
        {details && (
          <pre className="bg-slate-900 p-4 rounded text-sm overflow-x-auto text-gray-300">
            {JSON.stringify(details, null, 2)}
          </pre>
        )}
        {!details && status !== 'checking' && (
          <p className="text-gray-400">No database connection configured.</p>
        )}
      </div>
    </div>
  );
};
