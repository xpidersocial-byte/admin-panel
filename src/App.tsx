/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, Users, Settings, LogOut, Database, Bell, User, Folder, Key, Shield, CheckSquare, CheckCircle, ShieldAlert, BarChart, Mail, Server, Send, Share2, Terminal as TerminalIcon, Facebook, MessageCircle, Zap, Cloud } from 'lucide-react';
import { LoadingProvider, useLoading } from './lib/LoadingContext';
import { LogProvider, useLogs } from './lib/LogContext';
import { LoadingSpinner } from './components/LoadingSpinner';
import { useState } from 'react';
import { SettingsPage } from './components/SettingsPage';
import { DatabasePage } from './components/DatabasePage';
import { AccountPage } from './components/AccountPage';
import { VaultPage } from './components/VaultPage';
import { TasksPage } from './components/TasksPage';
import { LogsSidebar } from './components/LogsSidebar';
import { SecurityPage } from './components/SecurityPage';
import { SocialPage } from './components/SocialPage';
import { SmtpPage } from './components/SmtpPage';
import { TerminalPage } from './components/TerminalPage';
import { CloudStoragePage } from './components/CloudStoragePage';
import { GDriveStoragePage } from './components/GDriveStoragePage';
import { MongoDbClusterPage } from './components/MongoDbClusterPage';
import { DashboardPage } from './components/DashboardPage';

function Dashboard() {
  const { setIsLoading } = useLoading();
  const { addLog } = useLogs();
  const [activePage, setActivePage] = useState('dashboard');
  const [taskSubView, setTaskSubView] = useState<'all' | 'active' | 'finished'>('all');
  const [socialSubView, setSocialSubView] = useState<'automation' | 'inbox' | 'analytics' | 'telegram' | 'facebook'>('automation');
  const [smtpSubView, setSmtpSubView] = useState<'accounts' | 'send'>('accounts');
  const [cloudSubView, setCloudSubView] = useState<'mega' | 'gdrive'>('mega');
  const [dbSubView, setDbSubView] = useState<'single' | 'cluster'>('cluster');

  const navigateToTasks = (sub: 'all' | 'active' | 'finished') => {
    setTaskSubView(sub);
    setActivePage('tasks');
  };

  const navigateToSocial = (sub: 'automation' | 'inbox' | 'analytics' | 'telegram' | 'facebook') => {
    setSocialSubView(sub);
    setActivePage('social');
  };

  const navigateToSmtp = (sub: 'accounts' | 'send') => {
    setSmtpSubView(sub);
    setActivePage('smtp');
  };

  const navigateToCloud = (sub: 'mega' | 'gdrive') => {
    setCloudSubView(sub);
    setActivePage('cloud');
  };

  const navigateToDb = (sub: 'single' | 'cluster') => {
    setDbSubView(sub);
    setActivePage('database');
  };

  const simulateLoading = () => {
    setIsLoading(true);
    addLog('Simulated action started');
    setTimeout(() => {
      setIsLoading(false);
      addLog('Simulated action completed');
    }, 2000);
  };

  return (
    <div className="h-[100dvh] bg-gray-900 text-white flex flex-col dark">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-slate-800 shadow-sm p-4 flex justify-between items-center overflow-x-auto">
        <div className="flex items-center gap-6">
          <div className="font-bold text-xl shrink-0">Admin Panel</div>
          <nav className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={() => setActivePage('dashboard')}
              className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded transition-colors whitespace-nowrap ${activePage === 'dashboard' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setActivePage('terminal')}
              className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded transition-colors whitespace-nowrap ${activePage === 'terminal' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Terminal
            </button>
            <button 
              onClick={() => navigateToCloud('mega')}
              className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded transition-colors whitespace-nowrap ${activePage === 'cloud' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Cloud
            </button>
            <button 
              onClick={() => navigateToSmtp('accounts')}
              className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded transition-colors whitespace-nowrap ${activePage === 'smtp' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              SMTP
            </button>
            <button 
              onClick={() => setActivePage('vault')}
              className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded transition-colors whitespace-nowrap ${activePage === 'vault' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Vault
            </button>
            <button 
              onClick={() => navigateToTasks('active')}
              className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded transition-colors whitespace-nowrap ${activePage === 'tasks' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Tasks
            </button>
          </nav>
        </div>
        <div className="flex items-center gap-4 shrink-0 ml-4">
          <Bell size={20} className="text-gray-300" />
          <User size={20} className="text-gray-300" />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Data Validation / Contextual Menu */}
        <aside className="hidden lg:flex w-72 bg-slate-950 text-white flex-col border-r border-slate-800">
          {activePage === 'social' ? (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <Share2 className="text-pink-500" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">Social Menu</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button 
                  onClick={() => setSocialSubView('email')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'email' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <Mail size={18} /> INBOX
                </button>
                <button 
                  onClick={() => setSocialSubView('campaigns')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'campaigns' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <Share2 size={18} /> CAMPAIGNS
                </button>
              </div>
            </>
          ) : activePage === 'smtp' ? (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <Server className="text-indigo-500" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">SMTP Menu</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button 
                  onClick={() => setSmtpSubView('accounts')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${smtpSubView === 'accounts' ? 'bg-slate-800 text-indigo-500' : 'text-gray-400'}`}
                >
                  <Mail size={18} /> ACCOUNTS
                </button>
                <button 
                  onClick={() => setSmtpSubView('send')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${smtpSubView === 'send' ? 'bg-slate-800 text-indigo-500' : 'text-gray-400'}`}
                >
                  <Send size={18} /> SEND EMAIL
                </button>
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800 mt-4">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">SMTP Stats</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Total Sent</span>
                      <span className="text-white font-mono">1,240</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Success Rate</span>
                      <span className="text-green-400 font-mono">99.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : activePage === 'social' ? (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <Zap className="text-pink-500" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">Automation Menu</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button 
                  onClick={() => setSocialSubView('automation')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'automation' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <Zap size={18} /> AUTOMATION
                </button>
                <button 
                  onClick={() => setSocialSubView('inbox')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'inbox' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <MessageCircle size={18} /> INBOX
                </button>
                <button 
                  onClick={() => setSocialSubView('analytics')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'analytics' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <BarChart size={18} /> ANALYTICS
                </button>
                <div className="h-px bg-slate-800 my-2" />
                <button 
                  onClick={() => setSocialSubView('telegram')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'telegram' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <MessageCircle size={18} /> TELEGRAM
                </button>
                <button 
                  onClick={() => setSocialSubView('facebook')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${socialSubView === 'facebook' ? 'bg-slate-800 text-pink-500' : 'text-gray-400'}`}
                >
                  <Facebook size={18} /> FACEBOOK
                </button>
              </div>
            </>
          ) : activePage === 'cloud' ? (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <Cloud className="text-blue-400" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">Cloud Menu</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button 
                  onClick={() => setCloudSubView('mega')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${cloudSubView === 'mega' ? 'bg-slate-800 text-blue-400' : 'text-gray-400'}`}
                >
                  <Cloud size={18} /> MEGA CLUSTER
                </button>
                <button 
                  onClick={() => setCloudSubView('gdrive')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${cloudSubView === 'gdrive' ? 'bg-slate-800 text-blue-400' : 'text-gray-400'}`}
                >
                  <Database size={18} /> GOOGLE DRIVE
                </button>
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800 mt-4">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Storage Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">MEGA</span>
                      <span className="text-green-400 font-mono">CONNECTED</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">G-Drive</span>
                      <span className="text-yellow-400 font-mono">PENDING</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Sync Rules</h4>
                  <ul className="text-[11px] space-y-2 text-gray-400">
                    <li className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5" />
                      Auto-sync enabled
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5" />
                      E2E Encryption active
                    </li>
                  </ul>
                </div>
              </div>
            </>
          ) : activePage === 'terminal' ? (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <TerminalIcon className="text-emerald-500" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">Terminal Menu</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Terminal Info</h4>
                  <p className="text-[11px] text-gray-400">
                    Full server access via interactive shell. Use with caution.
                  </p>
                </div>
              </div>
            </>
          ) : activePage === 'database' ? (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <Database className="text-emerald-500" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">Database Menu</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button 
                  onClick={() => setDbSubView('single')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${dbSubView === 'single' ? 'bg-slate-800 text-emerald-500' : 'text-gray-400'}`}
                >
                  <Database size={18} /> SINGLE DB
                </button>
                <button 
                  onClick={() => setDbSubView('cluster')}
                  className={`flex items-center gap-3 p-3 rounded hover:bg-slate-800 w-full transition-colors ${dbSubView === 'cluster' ? 'bg-slate-800 text-emerald-500' : 'text-gray-400'}`}
                >
                  <Server size={18} /> MONGODB CLUSTER
                </button>
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800 mt-4">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">DB Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Single DB</span>
                      <span className="text-green-400 font-mono">ACTIVE</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Cluster</span>
                      <span className="text-emerald-400 font-mono">READY</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <CheckCircle className="text-green-500" size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">Data Validation</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">System Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Database</span>
                      <span className="text-green-400 font-mono">CONNECTED</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Encryption</span>
                      <span className="text-blue-400 font-mono">AES-256</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Auth Token</span>
                      <span className="text-yellow-400 font-mono">VALID</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Validation Rules</h4>
                  <ul className="text-[11px] space-y-2 text-gray-400">
                    <li className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5" />
                      Passwords must be encrypted
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5" />
                      MFA required for vault access
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5" />
                      Audit logs enabled
                    </li>
                  </ul>
                </div>

                <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Integrity Check</h4>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full w-[94%]" />
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2">94% of records verified</p>
                </div>
              </div>
            </>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-gray-900 overflow-y-auto">
          {activePage === 'dashboard' && <DashboardPage />}
          {activePage === 'account' && <AccountPage />}
          {activePage === 'vault' && <VaultPage />}
          {activePage === 'tasks' && <TasksPage initialSubView={taskSubView} />}
          {activePage === 'security' && <SecurityPage />}
          {activePage === 'database' && dbSubView === 'single' && <DatabasePage />}
          {activePage === 'database' && dbSubView === 'cluster' && <MongoDbClusterPage />}
          {activePage === 'social' && <SocialPage initialSubView={socialSubView} />}
          {activePage === 'cloud' && cloudSubView === 'mega' && <CloudStoragePage />}
          {activePage === 'cloud' && cloudSubView === 'gdrive' && <GDriveStoragePage />}
          {activePage === 'smtp' && <SmtpPage initialSubView={smtpSubView} />}
          {activePage === 'terminal' && <TerminalPage />}
          {activePage === 'settings' && <SettingsPage />}
        </main>

        {/* Right Bar */}
        <LogsSidebar />
      </div>

      {/* Footer Bar / Mobile Menu */}
      <footer className="sticky bottom-0 z-50 bg-slate-900 border-t border-slate-700 p-2 overflow-x-auto">
        <div className="flex justify-start md:justify-around items-center min-w-max px-4 gap-4">
          <button 
            onClick={() => setActivePage('dashboard')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'dashboard' ? 'text-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-[10px] uppercase font-bold">Home</span>
          </button>

          <button 
            onClick={() => setActivePage('security')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'security' ? 'text-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            <ShieldAlert size={20} />
            <span className="text-[10px] uppercase font-bold">Security</span>
          </button>

          <button 
            onClick={() => setActivePage('account')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'account' ? 'text-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            <Key size={20} />
            <span className="text-[10px] uppercase font-bold">Account</span>
          </button>

          <button 
            onClick={() => setActivePage('users')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'users' ? 'text-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            <Users size={20} />
            <span className="text-[10px] uppercase font-bold">Users</span>
          </button>

          <button 
            onClick={() => setActivePage('database')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'database' ? 'text-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            <Database size={20} />
            <span className="text-[10px] uppercase font-bold">DB</span>
          </button>

          <button 
            onClick={() => navigateToSocial('automation')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'social' ? 'text-pink-500' : 'text-gray-400 hover:text-white'}`}
          >
            <Zap size={20} />
            <span className="text-[10px] uppercase font-bold">Social</span>
          </button>

          <button 
            onClick={() => setActivePage('settings')}
            className={`flex flex-col items-center gap-1 p-2 rounded transition-colors ${activePage === 'settings' ? 'text-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            <Settings size={20} />
            <span className="text-[10px] uppercase font-bold">Settings</span>
          </button>

          <button 
            className="flex flex-col items-center gap-1 p-2 rounded text-red-400 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} />
            <span className="text-[10px] uppercase font-bold">Logout</span>
          </button>
        </div>
      </footer>
      <LoadingSpinner />
    </div>
  );
}

export default function App() {
  return (
    <LoadingProvider>
      <LogProvider>
        <Dashboard />
      </LogProvider>
    </LoadingProvider>
  );
}
