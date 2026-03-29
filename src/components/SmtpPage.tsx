import { useState, FormEvent, useEffect } from 'react';
import { Mail, Plus, Server, Shield, Trash2, Edit2, Key, CheckCircle, AlertCircle, Send, User, MessageSquare, Clock, Loader2, Check, XCircle } from 'lucide-react';

interface SmtpAccount {
  id: string;
  name: string;
  host: string;
  port: number;
  user: string;
  pass?: string;
  encryption: 'SSL' | 'TLS' | 'None';
  status: 'Active' | 'Inactive';
}

interface QueuedEmail {
  id: string;
  to: string;
  subject: string;
  message: string;
  accountId: string;
  accountName: string;
  status: 'queued' | 'processing' | 'sent' | 'failed';
  timestamp: Date;
  error?: string;
}

export const SmtpPage = ({ initialSubView = 'accounts' }: { initialSubView?: 'accounts' | 'send' }) => {
  const [subView, setSubView] = useState(initialSubView);
  const [accounts, setAccounts] = useState<SmtpAccount[]>([
    { id: '1', name: 'Primary Gmail', host: 'smtp.gmail.com', port: 587, user: 'admin@gmail.com', pass: '', encryption: 'TLS', status: 'Active' },
    { id: '2', name: 'SendGrid Relay', host: 'smtp.sendgrid.net', port: 465, user: 'apikey', pass: '', encryption: 'SSL', status: 'Active' }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAccount, setNewAccount] = useState<Partial<SmtpAccount>>({
    encryption: 'TLS',
    status: 'Active'
  });

  const [testingAccountId, setTestingAccountId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean, message: string }>>({});

  // Send Email State
  const [emailForm, setEmailForm] = useState({
    from: accounts[0]?.id || '',
    to: '',
    subject: '',
    message: ''
  });

  const [emailQueue, setEmailQueue] = useState<QueuedEmail[]>([]);

  // Queue processing effect
  useEffect(() => {
    const processQueue = async () => {
      const isProcessing = emailQueue.some(email => email.status === 'processing');
      if (isProcessing) return;

      const nextEmail = emailQueue.find(email => email.status === 'queued');
      if (!nextEmail) return;

      const account = accounts.find(a => a.id === nextEmail.accountId);
      if (!account) {
        setEmailQueue(prev => prev.map(email => 
          email.id === nextEmail.id ? { ...email, status: 'failed', error: 'Account not found' } : email
        ));
        return;
      }

      setEmailQueue(prev => prev.map(email => 
        email.id === nextEmail.id ? { ...email, status: 'processing' } : email
      ));

      try {
        const response = await fetch('/api/smtp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            host: account.host,
            port: account.port,
            user: account.user,
            pass: account.pass,
            encryption: account.encryption,
            to: nextEmail.to,
            subject: nextEmail.subject,
            message: nextEmail.message
          })
        });
        const data = await response.json();

        setEmailQueue(prev => prev.map(email => 
          email.id === nextEmail.id ? { ...email, status: data.success ? 'sent' : 'failed', error: data.message } : email
        ));
      } catch (error: any) {
        setEmailQueue(prev => prev.map(email => 
          email.id === nextEmail.id ? { ...email, status: 'failed', error: error.message || 'Network error' } : email
        ));
      }
    };

    processQueue();
  }, [emailQueue, accounts]);

  const handleAddAccount = () => {
    if (newAccount.name && newAccount.host) {
      const account: SmtpAccount = {
        id: Math.random().toString(36).substr(2, 9),
        name: newAccount.name,
        host: newAccount.host,
        port: Number(newAccount.port) || 587,
        user: newAccount.user || '',
        pass: newAccount.pass || '',
        encryption: newAccount.encryption as any,
        status: 'Active'
      };
      setAccounts([...accounts, account]);
      setIsModalOpen(false);
      setNewAccount({ encryption: 'TLS', status: 'Active' });
    }
  };

  const deleteAccount = (id: string) => {
    setAccounts(accounts.filter(acc => acc.id !== id));
  };

  const handleTestConnection = async (account: SmtpAccount) => {
    setTestingAccountId(account.id);
    setTestResults(prev => {
      const newResults = { ...prev };
      delete newResults[account.id];
      return newResults;
    });

    try {
      const response = await fetch('/api/smtp/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: account.host,
          port: account.port,
          user: account.user,
          pass: account.pass,
          encryption: account.encryption
        })
      });
      const data = await response.json();
      setTestResults(prev => ({
        ...prev,
        [account.id]: { success: data.success, message: data.message }
      }));
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        [account.id]: { success: false, message: error.message || "Network error" }
      }));
    } finally {
      setTestingAccountId(null);
    }
  };

  const handleSendEmail = (e: FormEvent) => {
    e.preventDefault();
    const account = accounts.find(a => a.id === emailForm.from);
    if (!account) return;
    
    const newEmail: QueuedEmail = {
      id: Math.random().toString(36).substr(2, 9),
      to: emailForm.to,
      subject: emailForm.subject,
      message: emailForm.message,
      accountId: account.id,
      accountName: account.name,
      status: 'queued',
      timestamp: new Date()
    };

    setEmailQueue(prev => [...prev, newEmail]);
    setEmailForm({ ...emailForm, to: '', subject: '', message: '' });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Server className="text-indigo-500" size={32} />
            {subView === 'accounts' ? 'SMTP Accounts' : 'Send Email'}
          </h2>
          <p className="text-gray-400 mt-1">
            {subView === 'accounts' 
              ? 'Configure and manage your outgoing mail servers.' 
              : 'Compose and send emails using your configured SMTP accounts.'}
          </p>
        </div>
        {subView === 'accounts' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
          >
            <Plus size={20} /> Add SMTP Account
          </button>
        )}
      </header>

      {/* Internal Sub-nav */}
      <div className="flex border-b border-slate-800">
        <button 
          onClick={() => setSubView('accounts')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${subView === 'accounts' ? 'border-indigo-500 text-indigo-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Accounts
        </button>
        <button 
          onClick={() => setSubView('send')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${subView === 'send' ? 'border-indigo-500 text-indigo-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Send Email
        </button>
      </div>

      <main className="space-y-6">
        {subView === 'accounts' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map(account => (
              <div key={account.id} className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 space-y-4 hover:border-indigo-500/50 transition-all group">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-indigo-500/10 rounded-lg">
                    <Mail className="text-indigo-500" size={24} />
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 text-gray-500 hover:text-white transition-colors"><Edit2 size={16} /></button>
                    <button onClick={() => deleteAccount(account.id)} className="p-2 text-gray-500 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">{account.name}</h3>
                  <p className="text-sm text-gray-400 font-mono">{account.host}:{account.port}</p>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">User</span>
                    <span className="text-gray-300">{account.user}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Encryption</span>
                    <span className="text-blue-400 font-bold">{account.encryption}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Status</span>
                    <span className="flex items-center gap-1 text-green-400">
                      <CheckCircle size={12} /> {account.status}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-700/50">
                  <button
                    onClick={() => handleTestConnection(account)}
                    disabled={testingAccountId === account.id}
                    className="w-full py-2 bg-slate-700/50 hover:bg-indigo-600 text-white rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {testingAccountId === account.id ? (
                      <>
                        <Loader2 className="animate-spin" size={16} /> Testing...
                      </>
                    ) : (
                      <>
                        <Shield size={16} /> Test Connection
                      </>
                    )}
                  </button>
                  
                  {testResults[account.id] && (
                    <div className={`mt-3 p-3 rounded-lg text-xs flex items-start gap-2 ${testResults[account.id].success ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                      {testResults[account.id].success ? <CheckCircle size={14} className="shrink-0 mt-0.5" /> : <XCircle size={14} className="shrink-0 mt-0.5" />}
                      <span className="break-words">{testResults[account.id].message}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-800/30 p-8 rounded-2xl border border-slate-700/50 shadow-xl">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Send className="text-indigo-500" size={24} /> Compose Email
              </h3>
              <form onSubmit={handleSendEmail} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                    <Server size={14} /> From (SMTP Account)
                  </label>
                  <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all appearance-none"
                    value={emailForm.from}
                    onChange={e => setEmailForm({...emailForm, from: e.target.value})}
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name} ({acc.user})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                    <User size={14} /> To (Recipient)
                  </label>
                  <input 
                    type="email" 
                    required
                    placeholder="recipient@example.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all"
                    value={emailForm.to}
                    onChange={e => setEmailForm({...emailForm, to: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                    <Mail size={14} /> Subject
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="Enter email subject"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all"
                    value={emailForm.subject}
                    onChange={e => setEmailForm({...emailForm, subject: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                    <MessageSquare size={14} /> Message
                  </label>
                  <textarea 
                    required
                    rows={6}
                    placeholder="Type your message here..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all resize-none"
                    value={emailForm.message}
                    onChange={e => setEmailForm({...emailForm, message: e.target.value})}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20 active:scale-[0.98]"
                >
                  <Send size={20} /> Add to Queue
                </button>
              </form>
            </div>

            {/* Queue Section */}
            <div className="bg-slate-800/30 p-8 rounded-2xl border border-slate-700/50 shadow-xl flex flex-col max-h-[800px]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Clock className="text-indigo-500" size={24} /> Sending Queue
                </h3>
                <span className="bg-indigo-500/20 text-indigo-400 text-xs font-bold px-3 py-1 rounded-full">
                  {emailQueue.length} Items
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {emailQueue.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 py-12">
                    <Mail size={48} className="mb-4 opacity-20" />
                    <p>Queue is empty</p>
                    <p className="text-sm">Emails you send will appear here</p>
                  </div>
                ) : (
                  emailQueue.slice().reverse().map(email => (
                    <div key={email.id} className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-medium truncate">{email.subject}</h4>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                          <span className="truncate">{email.to}</span>
                          <span>•</span>
                          <span className="truncate text-indigo-400">{email.accountName}</span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {email.status === 'queued' && (
                          <span className="flex items-center gap-1 text-gray-400 bg-gray-800/50 px-2 py-1 rounded text-xs font-bold">
                            <Clock size={14} /> Queued
                          </span>
                        )}
                        {email.status === 'processing' && (
                          <span className="flex items-center gap-1 text-blue-400 bg-blue-500/10 px-2 py-1 rounded text-xs font-bold">
                            <Loader2 size={14} className="animate-spin" /> Sending...
                          </span>
                        )}
                        {email.status === 'sent' && (
                          <span className="flex items-center gap-1 text-green-400 bg-green-500/10 px-2 py-1 rounded text-xs font-bold">
                            <Check size={14} /> Sent
                          </span>
                        )}
                        {email.status === 'failed' && (
                          <span className="flex items-center gap-1 text-red-400 bg-red-500/10 px-2 py-1 rounded text-xs font-bold">
                            <XCircle size={14} /> Failed
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">Add SMTP Account</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {newAccount.host?.includes('gmail.com') && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-sm text-blue-400 flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p>
                    <strong>Gmail User?</strong> You must use an <strong>App Password</strong> (not your regular password) if 2-Step Verification is enabled on your Google account.
                  </p>
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Account Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Marketing SMTP"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
                  value={newAccount.name || ''}
                  onChange={e => setNewAccount({...newAccount, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Host</label>
                  <input 
                    type="text" 
                    placeholder="smtp.example.com"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
                    value={newAccount.host || ''}
                    onChange={e => setNewAccount({...newAccount, host: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Port</label>
                  <input 
                    type="number" 
                    placeholder="587"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
                    value={newAccount.port || ''}
                    onChange={e => setNewAccount({...newAccount, port: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Username</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
                  value={newAccount.user || ''}
                  onChange={e => setNewAccount({...newAccount, user: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Password</label>
                <input 
                  type="password" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
                  value={newAccount.pass || ''}
                  onChange={e => setNewAccount({...newAccount, pass: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 bg-slate-950/50 flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 rounded-lg border border-slate-700 text-gray-400 hover:text-white hover:bg-slate-800 transition-all">Cancel</button>
              <button onClick={handleAddAccount} className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-all font-bold">Save Account</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
