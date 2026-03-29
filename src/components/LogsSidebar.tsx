import React, { useEffect, useState } from 'react';
import { 
  Cpu, 
  Database, 
  Globe, 
  HardDrive, 
  Activity, 
  RefreshCw
} from 'lucide-react';

interface SystemStats {
  os: {
    platform: string;
    release: string;
    uptime: number;
    hostname: string;
    type: string;
    arch: string;
  };
  cpu: {
    model: string;
    cores: number;
    load: number[];
  };
  memory: {
    total: number;
    free: number;
    used: number;
  };
  storage: {
    size: string;
    used: string;
    avail: string;
    percent: string;
  };
  network: any;
}

export const LogsSidebar = () => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/system/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Failed to fetch stats:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  const shouldShow = (value: any) => {
    if (value === null || value === undefined) return false;
    const str = String(value).toLowerCase();
    return str !== 'n/a' && str !== 'unknown' && str !== '';
  };

  return (
    <aside className="hidden xl:flex w-72 bg-slate-950 text-white flex-col border-l border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-emerald-500" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Server Stats</h3>
        </div>
        {isLoading && <RefreshCw size={12} className="text-gray-600 animate-spin" />}
      </div>

      {stats ? (
        <div className="p-3 space-y-3 overflow-y-auto text-[10px]">
          {/* OS Info */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-500 border-b border-slate-800/50 pb-1 mb-1">
              <Globe size={12} />
              <span className="font-bold uppercase tracking-wider">System</span>
            </div>
            <div className="space-y-1">
              {shouldShow(stats.os.hostname) && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Host</span>
                  <span className="text-white font-mono truncate max-w-[140px]">{stats.os.hostname}</span>
                </div>
              )}
              {shouldShow(stats.os.type) && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">OS</span>
                  <span className="text-white font-mono">{stats.os.type} {stats.os.arch}</span>
                </div>
              )}
              {stats.os.uptime > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Uptime</span>
                  <span className="text-white font-mono">{formatUptime(stats.os.uptime)}</span>
                </div>
              )}
            </div>
          </div>

          {/* CPU Info */}
          {shouldShow(stats.cpu.model) || shouldShow(stats.cpu.cores) ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-500 border-b border-slate-800/50 pb-1 mb-1">
                <Cpu size={12} />
                <span className="font-bold uppercase tracking-wider">CPU</span>
              </div>
              <div className="space-y-1">
                {shouldShow(stats.cpu.model) && (
                  <div className="text-white font-mono truncate opacity-80" title={stats.cpu.model}>
                    {stats.cpu.model}
                  </div>
                )}
                {shouldShow(stats.cpu.cores) && stats.cpu.load && stats.cpu.load.length > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Cores / Load</span>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-mono">{stats.cpu.cores}</span>
                      <div className="flex gap-1">
                        {stats.cpu.load.map((l, i) => (
                          <span key={i} className="text-[9px] text-emerald-400 font-mono">
                            {l.toFixed(1)}{i < 2 ? '/' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Memory Info */}
          {stats.memory && stats.memory.total > 0 ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-500 border-b border-slate-800/50 pb-1 mb-1">
                <Database size={12} />
                <span className="font-bold uppercase tracking-wider">Memory</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Used</span>
                  <span className="text-white font-mono">{formatBytes(stats.memory.used)} / {formatBytes(stats.memory.total)}</span>
                </div>
                <div className="w-full bg-slate-900 border border-slate-800 rounded-full h-1 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full transition-all duration-500" 
                    style={{ width: `${(stats.memory.used / stats.memory.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Storage Info */}
          {shouldShow(stats.storage.used) && shouldShow(stats.storage.size) ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-500 border-b border-slate-800/50 pb-1 mb-1">
                <HardDrive size={12} />
                <span className="font-bold uppercase tracking-wider">Storage</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Root (/)</span>
                  <span className="text-white font-mono">{stats.storage.used} / {stats.storage.size}</span>
                </div>
                <div className="w-full bg-slate-900 border border-slate-800 rounded-full h-1 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full transition-all duration-500" 
                    style={{ width: stats.storage.percent }}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Network Info */}
          {stats.network && Object.keys(stats.network).length > 0 ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-500 border-b border-slate-800/50 pb-1 mb-1">
                <Globe size={12} />
                <span className="font-bold uppercase tracking-wider">Network</span>
              </div>
              <div className="space-y-1">
                {Object.entries(stats.network).slice(0, 2).map(([name, interfaces]: [string, any]) => (
                  <div key={name} className="flex justify-between items-center gap-2">
                    <span className="text-[9px] text-gray-500 font-bold truncate max-w-[60px]">{name}</span>
                    {interfaces.slice(0, 1).map((iface: any, idx: number) => (
                      <span key={idx} className="text-[9px] text-white font-mono truncate">{iface.address}</span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <RefreshCw className="text-slate-700 animate-spin" size={24} />
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">Gathering system data...</p>
        </div>
      )}
    </aside>
  );
};
