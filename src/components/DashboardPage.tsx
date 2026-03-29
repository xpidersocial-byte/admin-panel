import { useState, useEffect } from 'react';
import { Users, Activity, Server, Globe, ArrowUpRight, ArrowDownRight, Clock, Shield, Cpu, HardDrive } from 'lucide-react';

export const DashboardPage = () => {
  const [liveVisitors, setLiveVisitors] = useState(342);
  const [cpuUsage, setCpuUsage] = useState(45);
  const [memoryUsage, setMemoryUsage] = useState(62);

  // Simulate live data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveVisitors(prev => {
        const change = Math.floor(Math.random() * 11) - 5; // -5 to +5
        return Math.max(100, prev + change);
      });
      
      setCpuUsage(prev => {
        const change = Math.floor(Math.random() * 7) - 3;
        return Math.min(100, Math.max(10, prev + change));
      });
      
      setMemoryUsage(prev => {
        const change = Math.floor(Math.random() * 5) - 2;
        return Math.min(100, Math.max(20, prev + change));
      });
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { label: 'Total Users', value: '24,592', change: '+12%', isPositive: true, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Active Sessions', value: '1,204', change: '+5%', isPositive: true, icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Bounce Rate', value: '42.3%', change: '-2%', isPositive: true, icon: Globe, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Server Load', value: `${cpuUsage}%`, change: '+8%', isPositive: false, icon: Server, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Dashboard Overview</h2>
          <p className="text-gray-400 mt-1">Live website summary and system status.</p>
        </div>
        <div className="flex items-center gap-3 bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </div>
          <span className="text-sm font-medium text-gray-300">System Online</span>
        </div>
      </header>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <div className={`flex items-center gap-1 text-sm font-medium ${stat.isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {stat.isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {stat.change}
              </div>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-sm text-gray-400 font-medium">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Visitors Chart Area */}
        <div className="lg:col-span-2 bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Live Traffic</h3>
              <p className="text-sm text-gray-400">Real-time active visitors on site</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-indigo-400">{liveVisitors}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Active Now</div>
            </div>
          </div>
          
          <div className="flex-1 min-h-[200px] flex items-end gap-2 pt-8">
            {/* Simulated bar chart */}
            {[40, 60, 45, 70, 50, 80, 65, 90, 75, 85, 60, 95, 80, 100, liveVisitors / 4].map((height, i) => (
              <div key={i} className="flex-1 bg-slate-700/30 rounded-t-sm relative group hover:bg-indigo-500/20 transition-colors" style={{ height: '100%' }}>
                <div 
                  className="absolute bottom-0 left-0 w-full bg-indigo-500 rounded-t-sm transition-all duration-500"
                  style={{ height: `${Math.min(100, height)}%` }}
                ></div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
          <h3 className="text-lg font-bold text-white mb-6">System Health</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400 flex items-center gap-2"><Cpu size={16} /> CPU Usage</span>
                <span className="text-white font-mono">{cpuUsage}%</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${cpuUsage > 80 ? 'bg-red-500' : cpuUsage > 60 ? 'bg-orange-500' : 'bg-green-500'}`}
                  style={{ width: `${cpuUsage}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400 flex items-center gap-2"><HardDrive size={16} /> Memory Usage</span>
                <span className="text-white font-mono">{memoryUsage}%</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${memoryUsage > 85 ? 'bg-red-500' : memoryUsage > 70 ? 'bg-orange-500' : 'bg-blue-500'}`}
                  style={{ width: `${memoryUsage}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-700/50">
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3 text-sm">
                  <Clock size={16} className="text-gray-400" />
                  <span className="text-gray-300">Uptime</span>
                </div>
                <span className="text-white font-mono text-sm">99.98%</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3 text-sm">
                  <Shield size={16} className="text-gray-400" />
                  <span className="text-gray-300">Security Status</span>
                </div>
                <span className="text-green-400 font-medium text-sm">Secure</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
        <h3 className="text-lg font-bold text-white mb-6">Live Activity Stream</h3>
        <div className="space-y-4">
          {[
            { user: 'New User Registration', desc: 'john.doe@example.com joined', time: 'Just now', type: 'user' },
            { user: 'Payment Received', desc: '$49.00 from Pro Plan subscription', time: '2 min ago', type: 'payment' },
            { user: 'System Alert', desc: 'Database backup completed successfully', time: '15 min ago', type: 'system' },
            { user: 'API Request', desc: 'Rate limit warning for IP 192.168.1.1', time: '1 hour ago', type: 'alert' },
          ].map((activity, i) => (
            <div key={i} className="flex items-start gap-4 p-3 hover:bg-slate-700/30 rounded-lg transition-colors">
              <div className={`mt-1 w-2 h-2 rounded-full ${
                activity.type === 'user' ? 'bg-blue-500' : 
                activity.type === 'payment' ? 'bg-green-500' : 
                activity.type === 'system' ? 'bg-purple-500' : 'bg-orange-500'
              }`} />
              <div className="flex-1">
                <h4 className="text-sm font-bold text-white">{activity.user}</h4>
                <p className="text-xs text-gray-400">{activity.desc}</p>
              </div>
              <span className="text-xs text-gray-500 font-medium">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
