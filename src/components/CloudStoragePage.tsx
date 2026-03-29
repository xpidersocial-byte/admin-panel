import { useState, useEffect } from 'react';
import { 
  Cloud, Plus, Folder, File, MoreVertical, Trash2, 
  Download, Upload, ExternalLink, Settings, Shield, 
  Lock, Key, User, HardDrive, Search, Filter, 
  ArrowUpDown, ChevronRight, LayoutGrid, List as ListIcon,
  Info, RefreshCw
} from 'lucide-react';
import { Modal } from './Modal';

interface MegaAccount {
  id: string;
  email: string;
  status: 'connected' | 'error' | 'syncing';
  storageUsed: string;
  storageTotal: string;
  storageUsedBytes?: number;
  storageTotalBytes?: number;
  clusterId?: string;
}

interface StorageCluster {
  id: string;
  name: string;
}

interface MegaFolder {
  id: string;
  name: string;
  path: string;
  itemCount: number;
  lastSync: string;
  clusterId?: string;
}

export const CloudStoragePage = () => {
  const [accounts, setAccounts] = useState<MegaAccount[]>([]);
  const [clusters, setClusters] = useState<StorageCluster[]>([]);
  const [folders, setFolders] = useState<MegaFolder[]>([]);
  
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [isAddFolderModalOpen, setIsAddFolderModalOpen] = useState(false);
  const [isCreateClusterModalOpen, setIsCreateClusterModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'buckets' | 'clusters' | 'accounts'>('buckets');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    const savedAccounts = localStorage.getItem('mega_accounts');
    if (savedAccounts) setAccounts(JSON.parse(savedAccounts));
    
    const savedClusters = localStorage.getItem('mega_clusters');
    if (savedClusters) setClusters(JSON.parse(savedClusters));

    const savedFolders = localStorage.getItem('mega_folders');
    if (savedFolders) setFolders(JSON.parse(savedFolders));
  }, []);

  useEffect(() => {
    if (accounts.length > 0) localStorage.setItem('mega_accounts', JSON.stringify(accounts));
  }, [accounts]);
  
  useEffect(() => {
    if (clusters.length > 0) localStorage.setItem('mega_clusters', JSON.stringify(clusters));
  }, [clusters]);

  useEffect(() => {
    if (folders.length > 0) localStorage.setItem('mega_folders', JSON.stringify(folders));
  }, [folders]);

  // Form states
  const [newAccountEmail, setNewAccountEmail] = useState('');
  const [newAccountPassword, setNewAccountPassword] = useState('');
  const [newAccountClusterId, setNewAccountClusterId] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderPath, setNewFolderPath] = useState('');
  const [newClusterName, setNewClusterName] = useState('');

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const handleAddAccount = async () => {
    if (!newAccountEmail || !newAccountPassword) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/mega/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newAccountEmail, password: newAccountPassword })
      });
      
      const data = await response.json();
      
      if (data.success) {
        const newAccount: MegaAccount = {
          id: Math.random().toString(36).substr(2, 9),
          email: newAccountEmail,
          status: 'connected',
          storageUsed: data.storageUsed,
          storageTotal: data.storageTotal,
          storageUsedBytes: data.storageUsedBytes,
          storageTotalBytes: data.storageTotalBytes,
          clusterId: newAccountClusterId || undefined
        };
        
        setAccounts([...accounts, newAccount]);
        setNewAccountEmail('');
        setNewAccountPassword('');
        setNewAccountClusterId('');
        setIsAddAccountModalOpen(false);
      } else {
        setError(data.message || 'Failed to connect to MEGA');
      }
    } catch (err) {
      setError('An error occurred while connecting to MEGA');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddFolder = () => {
    if (!newFolderName || !newFolderPath) return;

    const newFolder: MegaFolder = {
      id: Math.random().toString(36).substr(2, 9),
      name: newFolderName,
      path: newFolderPath,
      itemCount: 0,
      lastSync: 'Just now'
    };

    setFolders([...folders, newFolder]);
    setNewFolderName('');
    setNewFolderPath('');
    setIsAddFolderModalOpen(false);
  };

  const handleCreateCluster = () => {
    if (!newClusterName) return;
    const newCluster: StorageCluster = {
      id: Math.random().toString(36).substr(2, 9),
      name: newClusterName
    };
    setClusters([...clusters, newCluster]);
    setNewClusterName('');
    setIsCreateClusterModalOpen(false);
  };

  // Calculate global cluster stats
  const clusteredAccounts = accounts.filter(a => a.clusterId);
  const totalClusteredBytes = clusteredAccounts.reduce((acc, curr) => acc + (curr.storageTotalBytes || 0), 0);
  const usedClusteredBytes = clusteredAccounts.reduce((acc, curr) => acc + (curr.storageUsedBytes || 0), 0);
  const clusterUsagePercent = totalClusteredBytes > 0 ? (usedClusteredBytes / totalClusteredBytes) * 100 : 0;


  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Cloud className="text-blue-400" size={32} />
            Cloud Cluster Storage
          </h2>
          <p className="text-gray-400 mt-1">Manage clustered MEGA storage buckets and automated synchronization.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => {
              localStorage.removeItem('mega_accounts');
              localStorage.removeItem('mega_clusters');
              localStorage.removeItem('mega_folders');
              setAccounts([]);
              setClusters([]);
              setFolders([]);
            }}
            className="bg-slate-800 text-gray-400 px-3 py-2 rounded-lg hover:text-white hover:bg-slate-700 transition-all border border-slate-700"
            title="Clear All Data"
          >
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={() => setIsCreateClusterModalOpen(true)}
            className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 flex items-center gap-2 transition-all border border-slate-700"
          >
            <HardDrive size={18} /> Create Cluster
          </button>
          <button 
            onClick={() => setIsAddAccountModalOpen(true)}
            className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 flex items-center gap-2 transition-all border border-slate-700"
          >
            <User size={18} /> Add Account
          </button>
          <button 
            onClick={() => setIsAddFolderModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20 active:scale-95 font-bold"
          >
            <Plus size={20} /> New Bucket
          </button>
        </div>
      </header>

      <div className="flex gap-6 border-b border-slate-800">
        <button 
          onClick={() => setActiveTab('buckets')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === 'buckets' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
        >
          Storage Buckets
        </button>
        <button 
          onClick={() => setActiveTab('clusters')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === 'clusters' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
        >
          Clusters
        </button>
        <button 
          onClick={() => setActiveTab('accounts')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === 'accounts' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
        >
          Accounts
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar - Quick Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cluster Health</h3>
              <span className="text-[10px] bg-green-500/10 text-green-400 px-2 py-0.5 rounded font-bold">OPTIMAL</span>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] text-gray-500 font-bold uppercase">
                  <span>Total Clustered Storage</span>
                  <span className="text-white">{formatBytes(totalClusteredBytes)}</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${clusterUsagePercent}%` }} />
                </div>
                <p className="text-[10px] text-gray-500">{formatBytes(usedClusteredBytes)} used across {clusteredAccounts.length} accounts</p>
              </div>
              
              <div className="pt-4 border-t border-slate-700/50 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Active Clusters</span>
                  <span className="text-white font-mono">{clusters.length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Total Accounts</span>
                  <span className="text-white font-mono">{accounts.length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Syncing Buckets</span>
                  <span className="text-white font-mono">2</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-600/10 p-4 rounded-xl border border-blue-500/20">
            <div className="flex items-center gap-3 text-blue-400 mb-2">
              <Shield size={20} />
              <h4 className="font-bold text-sm">Cluster Security</h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Files are sharded across cluster nodes with redundancy. Even if one account is compromised, your data remains secure.
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {accounts.length === 0 && activeTab === 'buckets' && (
            <div className="bg-slate-800/30 border-2 border-dashed border-slate-800 rounded-2xl p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-gray-500">
                <Cloud size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">No Storage Connected</h3>
                <p className="text-gray-500 max-w-md mx-auto mt-2">
                  Connect your first MEGA account to start creating storage buckets and automating your social media assets.
                </p>
              </div>
              <button 
                onClick={() => setIsAddAccountModalOpen(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition-all inline-flex items-center gap-2"
              >
                <Plus size={20} /> Connect First Account
              </button>
            </div>
          )}

          {accounts.length > 0 && activeTab === 'buckets' && (
            <>
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search buckets..." 
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-900/50 text-white border border-slate-700 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded ${viewMode === 'grid' ? 'bg-slate-700 text-white' : 'text-gray-500 hover:text-white'}`}
                  >
                    <LayoutGrid size={18} />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded ${viewMode === 'list' ? 'bg-slate-700 text-white' : 'text-gray-500 hover:text-white'}`}
                  >
                    <ListIcon size={18} />
                  </button>
                </div>
              </div>

              {folders.length === 0 ? (
                <div className="bg-slate-800/20 border border-slate-800 rounded-xl p-8 text-center">
                  <p className="text-gray-500">No buckets created yet. Click "New Bucket" to get started.</p>
                </div>
              ) : (
                <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-3"}>
                  {folders.map(folder => (
                    <div 
                      key={folder.id} 
                      className={`group bg-slate-800/40 border border-slate-700/50 rounded-xl transition-all hover:border-blue-500/50 ${viewMode === 'grid' ? 'p-5' : 'p-3 flex items-center justify-between'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${viewMode === 'grid' ? 'bg-slate-900 group-hover:bg-blue-500/10' : 'bg-slate-900'} transition-colors`}>
                          <HardDrive className={viewMode === 'grid' ? "text-blue-400 group-hover:text-blue-300" : "text-blue-400"} size={viewMode === 'grid' ? 24 : 18} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white flex items-center gap-2">
                            {folder.name}
                            <span className="text-[10px] bg-slate-700 text-gray-400 px-1.5 py-0.5 rounded">BUCKET</span>
                          </h4>
                          <p className="text-xs text-gray-500 font-mono">{folder.path}</p>
                        </div>
                      </div>

                      {viewMode === 'grid' ? (
                        <>
                          <div className="mt-6 grid grid-cols-2 gap-4">
                            <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                              <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Items</span>
                              <span className="text-sm text-white font-mono">{folder.itemCount} objects</span>
                            </div>
                            <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                              <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Cluster</span>
                              <span className="text-sm text-blue-400 font-mono">Main</span>
                            </div>
                          </div>
                          <div className="mt-6 pt-4 border-t border-slate-700/50 flex justify-between items-center">
                            <div className="flex gap-2">
                              <button className="p-2 text-gray-400 hover:text-white hover:bg-slate-700 rounded transition-all">
                                <Upload size={16} />
                              </button>
                              <button className="p-2 text-gray-400 hover:text-white hover:bg-slate-700 rounded transition-all">
                                <Download size={16} />
                              </button>
                            </div>
                            <div className="flex gap-2">
                              <button className="text-xs font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wider">Sync Now</button>
                              <button className="text-gray-500 hover:text-red-400"><Trash2 size={16} /></button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-6">
                          <div className="text-right hidden sm:block">
                            <span className="text-xs text-white font-mono block">{folder.itemCount} objects</span>
                            <span className="text-[10px] text-gray-500 uppercase font-bold">Synced {folder.lastSync}</span>
                          </div>
                          <button className="p-2 text-gray-500 hover:text-white">
                            <MoreVertical size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'clusters' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {clusters.map(cluster => {
                const clusterAccounts = accounts.filter(a => a.clusterId === cluster.id);
                const totalBytes = clusterAccounts.reduce((acc, curr) => acc + (curr.storageTotalBytes || 0), 0);
                const usedBytes = clusterAccounts.reduce((acc, curr) => acc + (curr.storageUsedBytes || 0), 0);
                const usagePercent = totalBytes > 0 ? (usedBytes / totalBytes) * 100 : 0;

                return (
                  <div key={cluster.id} className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-500/10 rounded-lg">
                          <HardDrive className="text-blue-400" size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-lg">{cluster.name}</h4>
                          <p className="text-xs text-gray-500">{clusterAccounts.length} accounts connected</p>
                        </div>
                      </div>
                      <button className="text-gray-500 hover:text-white">
                        <Settings size={18} />
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase">
                        <span className="text-gray-500">Cluster Capacity</span>
                        <span className="text-white">{formatBytes(usedBytes)} / {formatBytes(totalBytes)}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${usagePercent}%` }} />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-700/50 flex justify-between items-center">
                      <div className="flex -space-x-2">
                        {clusterAccounts.slice(0, 3).map((acc, i) => (
                          <div key={i} className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-800 flex items-center justify-center text-[10px] font-bold text-white" title={acc.email}>
                            {acc.email.charAt(0).toUpperCase()}
                          </div>
                        ))}
                        {clusterAccounts.length > 3 && (
                          <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-800 flex items-center justify-center text-[10px] font-bold text-gray-500">
                            +{clusterAccounts.length - 3}
                          </div>
                        )}
                        {clusterAccounts.length === 0 && (
                          <span className="text-xs text-gray-500 italic">No accounts assigned</span>
                        )}
                      </div>
                      <button className="text-xs font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wider">Manage Nodes</button>
                    </div>
                  </div>
                );
              })}
              <button 
                onClick={() => setIsCreateClusterModalOpen(true)}
                className="border-2 border-dashed border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group"
              >
                <Plus size={24} />
                <span className="font-bold text-sm uppercase tracking-wider">Create New Cluster</span>
              </button>
            </div>
          )}

          {activeTab === 'accounts' && (
            <div className="space-y-4">
              {accounts.map(account => (
                <div key={account.id} className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-slate-900 rounded-lg">
                      <User className="text-gray-400" size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{account.email}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Connected • {account.storageTotal}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs text-white block">{account.storageUsed} used</span>
                      <span className="text-[10px] text-gray-500 uppercase font-bold">Cluster: {clusters.find(c => c.id === account.clusterId)?.name || 'None'}</span>
                    </div>
                    <button className="p-2 text-gray-500 hover:text-white">
                      <Settings size={18} />
                    </button>
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setIsAddAccountModalOpen(true)}
                className="w-full border-2 border-dashed border-slate-800 rounded-xl p-4 flex items-center justify-center gap-3 text-gray-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all"
              >
                <Plus size={18} />
                <span className="font-bold text-xs uppercase tracking-wider">Add MEGA Account</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create Cluster Modal */}
      <Modal isOpen={isCreateClusterModalOpen} onClose={() => setIsCreateClusterModalOpen(false)} title="Create Storage Cluster">
        <div className="space-y-4 p-2">
          <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/20 flex gap-3">
            <HardDrive className="text-blue-400 shrink-0" size={20} />
            <p className="text-xs text-blue-300 leading-relaxed">
              Clusters allow you to pool multiple MEGA accounts into a single virtual storage bucket. This provides higher capacity and redundancy.
            </p>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Cluster Name</label>
            <input 
              type="text" 
              placeholder="e.g. Production Assets" 
              value={newClusterName}
              onChange={(e) => setNewClusterName(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" 
            />
          </div>
          <div className="pt-4">
            <button 
              onClick={handleCreateCluster}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all"
            >
              Initialize Cluster
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Account Modal */}
      <Modal isOpen={isAddAccountModalOpen} onClose={() => setIsAddAccountModalOpen(false)} title="Connect MEGA Account">
        <div className="space-y-4 p-2">
          {error && (
            <div className="bg-red-500/10 p-4 rounded-lg border border-red-500/20 text-red-400 text-xs font-bold">
              {error}
            </div>
          )}
          <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/20 flex gap-3">
            <Info className="text-blue-400 shrink-0" size={20} />
            <p className="text-xs text-blue-300 leading-relaxed">
              Connecting your MEGA account allows the server to automate backups and file synchronization. Your password is encrypted and stored securely in the Vault.
            </p>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Email Address</label>
            <input 
              type="email" 
              placeholder="email@example.com" 
              value={newAccountEmail}
              onChange={(e) => setNewAccountEmail(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" 
              disabled={isLoading}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={newAccountPassword}
              onChange={(e) => setNewAccountPassword(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" 
              disabled={isLoading}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Assign to Cluster (Optional)</label>
            <select 
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" 
              disabled={isLoading}
              value={newAccountClusterId}
              onChange={(e) => setNewAccountClusterId(e.target.value)}
            >
              <option value="">None (Standalone)</option>
              {clusters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="pt-4">
            <button 
              onClick={handleAddAccount}
              disabled={isLoading}
              className={`w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting...
                </>
              ) : 'Connect Account'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Folder Modal */}
      <Modal isOpen={isAddFolderModalOpen} onClose={() => setIsAddFolderModalOpen(false)} title="Create New Bucket">
        <div className="space-y-4 p-2">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Select Cluster/Account</label>
            <select className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none">
              <optgroup label="Clusters">
                {clusters.map(c => <option key={c.id} value={`c:${c.id}`}>{c.name} (Pooled)</option>)}
              </optgroup>
              <optgroup label="Individual Accounts">
                {accounts.map(acc => <option key={acc.id} value={`a:${acc.id}`}>{acc.email}</option>)}
              </optgroup>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Bucket Name</label>
            <input 
              type="text" 
              placeholder="e.g. social-media-assets" 
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" 
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Path Prefix</label>
            <div className="relative">
              <Folder className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input 
                type="text" 
                placeholder="/Root/Buckets/social" 
                value={newFolderPath}
                onChange={(e) => setNewFolderPath(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" 
              />
            </div>
          </div>
          <div className="pt-4">
            <button 
              onClick={handleAddFolder}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all"
            >
              Initialize Bucket
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
