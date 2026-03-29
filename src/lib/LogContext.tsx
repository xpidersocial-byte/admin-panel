import { createContext, useContext, useState, ReactNode } from 'react';

type Log = { id: number; message: string; timestamp: string };

const LogContext = createContext<{ logs: Log[]; addLog: (message: string) => void } | undefined>(undefined);

export const LogProvider = ({ children }: { children: ReactNode }) => {
  const [logs, setLogs] = useState<Log[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [{ id: Date.now(), message, timestamp: new Date().toLocaleTimeString() }, ...prev].slice(0, 50));
  };

  return <LogContext.Provider value={{ logs, addLog }}>{children}</LogContext.Provider>;
};

export const useLogs = () => {
  const context = useContext(LogContext);
  if (!context) throw new Error('useLogs must be used within a LogProvider');
  return context;
};
