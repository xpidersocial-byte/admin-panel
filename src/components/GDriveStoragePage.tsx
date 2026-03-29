import { useState, useEffect } from 'react';
import { 
  Cloud, Plus, Folder, File, MoreVertical, Trash2, 
  Download, Upload, ExternalLink, Settings, Shield, 
  Lock, Key, User, HardDrive, Search, Filter, 
  ArrowUpDown, ChevronRight, LayoutGrid, List as ListIcon,
  Info, RefreshCw, Database
} from 'lucide-react';
import { Modal } from './Modal';

interface GDriveAccount {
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

interface GDriveFolder {
  id: string;
  name: string;
  path: string;
  itemCount: number;
  lastSync: string;
  clusterId?: string;
}

export const GDriveStoragePage = () => {
  const [accounts, setAccounts] = useState<GDriveAccount[]>([]);
  const [clusters, setClusters] = useState<StorageCluster[]>([]);
  const [folders, setFolders] = useState<GDriveFolder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [folderFiles, setFolderFiles] = useState<any[]>([]);
  
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [isAddFolderModalOpen, setIsAddFolderModalOpen] = useState(false);
  const [isCreateClusterModalOpen, setIsCreateClusterModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'buckets' | 'clusters' | 'accounts'>('buckets');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    const savedAccounts = localStorage.getItem('gdrive_accounts');
    if (savedAccounts) setAccounts(JSON.parse(savedAccounts));
    
    const savedClusters = localStorage.getItem('gdrive_clusters');
    if (savedClusters) setClusters(JSON.parse(savedClusters));

    const savedFolders = localStorage.getItem('gdrive_folders');
    if (savedFolders) setFolders(JSON.parse(savedFolders));

    fetchBuckets();
  }, []);

  const fetchBuckets = async () => {
    try {
      const res = await fetch('/api/gdrive/buckets');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const apiFolders: GDriveFolder[] = data.buckets.map((b: any) => ({
            id: b.id,
            name: b.name,
            path: `/${b.name}`,
            itemCount: 0,
            lastSync: new Date(b.createdAt).toLocaleString(),
          }));
          setFolders(apiFolders);
        }
      }
    } catch (err) {
      console.error('Failed to fetch buckets:', err);
    }
  };

  const fetchFiles = async (folderId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/gdrive/buckets/${folderId}/files`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setFolderFiles(data.files);
        }
      }
    } catch (err) {
      console.error('Failed to fetch files:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFolderClick = (folderId: string) => {
    setSelectedFolderId(folderId);
    fetchFiles(folderId);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !selectedFolderId) return;
    
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);

    setIsLoading(true);
    try {
      const res = await fetch(`/api/gdrive/buckets/${selectedFolderId}/files`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          fetchFiles(selectedFolderId);
        }
      }
    } catch (err) {
      console.error('Failed to upload file:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!selectedFolderId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/gdrive/files/${fileId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchFiles(selectedFolderId);
      }
    } catch (err) {
      console.error('Failed to delete file:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accounts.length > 0) localStorage.setItem('gdrive_accounts', JSON.stringify(accounts));
  }, [accounts]);
  
  useEffect(() => {
    if (clusters.length > 0) localStorage.setItem('gdrive_clusters', JSON.stringify(clusters));
  }, [clusters]);

  useEffect(() => {
    if (folders.length > 0) localStorage.setItem('gdrive_folders', JSON.stringify(folders));
  }, [folders]);

  // Form states
  const [newAccountEmail, setNewAccountEmail] = useState('');
  const [newAccountClusterId, setNewAccountClusterId] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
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
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/google/url');
      if (!response.ok) {
        throw new Error('Failed to get auth URL');
      }
      const { url } = await response.json();

      const authWindow = window.open(
        url,
        'oauth_popup',
        'width=600,height=700'
      );

      if (!authWindow) {
        setError('Please allow popups for this site to connect your account.');
        setIsLoading(false);
        return;
      }

      // We'll handle the success in the message listener below
    } catch (err: any) {
      setError(err.message || 'An error occurred while connecting to Google Drive');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      // Validate origin is from AI Studio preview or localhost
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        try {
          const res = await fetch('/api/gdrive/status');
          if (res.ok) {
            const data = await res.json();
            if (data.connected && data.user) {
              const newAccount: GDriveAccount = {
                id: Math.random().toString(36).substr(2, 9),
                email: data.user.emailAddress || 'Connected Account',
                status: 'connected',
                storageUsed: formatBytes(parseInt(data.storageQuota?.usage || '0')),
                storageTotal: formatBytes(parseInt(data.storageQuota?.limit || '15000000000')),
                storageUsedBytes: parseInt(data.storageQuota?.usage || '0'),
                storageTotalBytes: parseInt(data.storageQuota?.limit || '15000000000'),
                clusterId: newAccountClusterId || undefined
              };
              
              setAccounts(prev => [...prev, newAccount]);
              setNewAccountEmail('');
              setNewAccountClusterId('');
              setIsAddAccountModalOpen(false);
              fetchBuckets(); // Refresh buckets after connecting
            }
          }
        } catch (err) {
          console.error('Failed to fetch account status:', err);
        } finally {
          setIsLoading(false);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [newAccountClusterId]);

  const handleAddFolder = async () => {
    if (!newFolderName) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gdrive/buckets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newFolderName }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create bucket');
      }

      const { bucket } = await response.json();

      const newFolder: GDriveFolder = {
        id: bucket.id,
        name: bucket.name,
        path: `/${bucket.name}`, // Simplification
        itemCount: 0,
        lastSync: new Date(bucket.createdAt).toLocaleString(),
      };

      setFolders([...folders, newFolder]);
      setNewFolderName('');
      setIsAddFolderModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating the bucket');
    } finally {
      setIsLoading(false);
    }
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
            <Database className="text-yellow-400" size={32} />
            Google Drive Cluster
          </h2>
          <p className="text-gray-400 mt-1">Manage clustered Google Drive storage buckets and automated synchronization.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => {
              localStorage.removeItem('gdrive_accounts');
              localStorage.removeItem('gdrive_clusters');
              localStorage.removeItem('gdrive_folders');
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
            className="bg-yellow-500 text-slate-900 px-4 py-2 rounded-lg hover:bg-yellow-400 font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)]"
          >
            <Plus size={18} /> Add G-Drive Account
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="p-4 border-b border-slate-700/50 bg-slate-800/80">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Shield className="text-yellow-400" size={18} />
                Cluster Health
              </h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] text-gray-500 font-bold uppercase">
                  <span>Total Clustered Storage</span>
                  <span className="text-white">{formatBytes(totalClusteredBytes)}</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="bg-yellow-500 h-full transition-all duration-500" style={{ width: `${clusterUsagePercent}%` }} />
                </div>
                <p className="text-[10px] text-gray-500">{formatBytes(usedClusteredBytes)} used across {clusteredAccounts.length} accounts</p>
              </div>
              
              <div className="pt-4 border-t border-slate-700/50 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">Active Nodes</span>
                  <span className="text-xs font-bold text-green-400">{accounts.filter(a => a.status === 'connected').length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">Sync Errors</span>
                  <span className="text-xs font-bold text-red-400">{accounts.filter(a => a.status === 'error').length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">Total Buckets</span>
                  <span className="text-xs font-bold text-white">{folders.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Tabs */}
          <div className="flex gap-1 bg-slate-800/50 p-1 rounded-lg border border-slate-700/50 w-fit">
            <button 
              onClick={() => setActiveTab('buckets')}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'buckets' ? 'bg-slate-700 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-slate-700/50'}`}
            >
              Buckets
            </button>
            <button 
              onClick={() => setActiveTab('clusters')}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'clusters' ? 'bg-slate-700 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-slate-700/50'}`}
            >
              Clusters
            </button>
            <button 
              onClick={() => setActiveTab('accounts')}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'accounts' ? 'bg-slate-700 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-slate-700/50'}`}
            >
              Accounts
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'buckets' && (
            <div className="space-y-4">
              {selectedFolderId ? (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setSelectedFolderId(null)}
                        className="text-gray-400 hover:text-white bg-slate-800 p-2 rounded-lg"
                      >
                        <ChevronRight className="rotate-180" size={20} />
                      </button>
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Folder className="text-yellow-500" size={24} />
                        {folders.find(f => f.id === selectedFolderId)?.name || 'Bucket'}
                      </h3>
                    </div>
                    <div className="flex gap-2">
                      <label className="bg-yellow-500 text-slate-900 px-4 py-2 rounded-lg hover:bg-yellow-400 font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(234,179,8,0.3)]">
                        <Upload size={16} /> Upload File
                        <input type="file" className="hidden" onChange={handleFileUpload} />
                      </label>
                    </div>
                  </div>

                  <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-800/80 text-gray-400 text-xs uppercase tracking-wider border-b border-slate-700/50">
                          <th className="p-4 font-medium">Name</th>
                          <th className="p-4 font-medium">Size</th>
                          <th className="p-4 font-medium">Type</th>
                          <th className="p-4 font-medium">Modified</th>
                          <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folderFiles.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-gray-500">
                              No files in this bucket yet.
                            </td>
                          </tr>
                        ) : (
                          folderFiles.map(file => (
                            <tr key={file.id} className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <File className="text-gray-400" size={18} />
                                  <span className="text-white font-medium">{file.name}</span>
                                </div>
                              </td>
                              <td className="p-4 text-gray-400 text-sm">{formatBytes(parseInt(file.size || '0'))}</td>
                              <td className="p-4 text-gray-400 text-sm">{file.mimeType}</td>
                              <td className="p-4 text-gray-400 text-sm">{new Date(file.createdTime).toLocaleString()}</td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button className="p-2 text-gray-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
                                    <Download size={16} />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteFile(file.id)}
                                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input 
                          type="text" 
                          placeholder="Search buckets..." 
                          className="bg-slate-900 border border-slate-700 text-white text-sm rounded-lg pl-9 pr-4 py-2 focus:border-yellow-500 outline-none w-64"
                        />
                      </div>
                      <button className="bg-slate-800 border border-slate-700 text-gray-400 p-2 rounded-lg hover:text-white transition-colors">
                        <Filter size={18} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg border transition-colors ${viewMode === 'grid' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-800 border-slate-700 text-gray-400 hover:text-white'}`}
                      >
                        <LayoutGrid size={18} />
                      </button>
                      <button 
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg border transition-colors ${viewMode === 'list' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-800 border-slate-700 text-gray-400 hover:text-white'}`}
                      >
                        <ListIcon size={18} />
                      </button>
                      <button 
                        onClick={() => setIsAddFolderModalOpen(true)}
                        className="bg-slate-800 text-white px-3 py-2 rounded-lg hover:bg-slate-700 flex items-center gap-2 transition-all border border-slate-700 text-sm font-bold ml-2"
                      >
                        <Folder size={16} /> New Bucket
                      </button>
                    </div>
                  </div>

                  {accounts.length === 0 ? (
                    <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-12 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                        <Database className="text-gray-500" size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">No Storage Connected</h3>
                      <p className="text-gray-400 max-w-md mb-6">Connect your first Google Drive account to start creating storage buckets and clustering your space.</p>
                      <button 
                        onClick={() => setIsAddAccountModalOpen(true)}
                        className="bg-yellow-500 text-slate-900 px-6 py-3 rounded-lg hover:bg-yellow-400 font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                      >
                        <Plus size={18} /> Connect Google Drive
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {folders.map(folder => (
                        <div 
                          key={folder.id} 
                          onClick={() => handleFolderClick(folder.id)}
                          className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5 hover:bg-slate-800 transition-colors group cursor-pointer"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-yellow-500/10 rounded-lg text-yellow-400 group-hover:scale-110 transition-transform">
                              <Folder size={24} fill="currentColor" className="opacity-80" />
                            </div>
                            <button className="text-gray-500 hover:text-white p-1" onClick={(e) => e.stopPropagation()}>
                              <MoreVertical size={16} />
                            </button>
                          </div>
                          <h4 className="font-bold text-white text-lg truncate">{folder.name}</h4>
                          <p className="text-xs text-gray-500 font-mono mt-1 truncate">{folder.path}</p>
                          
                          <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-700/50">
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <File size={14} /> {folder.itemCount} items
                            </div>
                            <span className="text-[10px] text-gray-500 uppercase font-bold">Sync: {folder.lastSync}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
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
                        <div className="p-3 bg-yellow-500/10 rounded-lg">
                          <HardDrive className="text-yellow-400" size={24} />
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
                        <div className="bg-yellow-500 h-full transition-all duration-500" style={{ width: `${usagePercent}%` }} />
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
                      <button className="text-xs font-bold text-yellow-400 hover:text-yellow-300 uppercase tracking-wider">Manage Nodes</button>
                    </div>
                  </div>
                );
              })}
              <button 
                onClick={() => setIsCreateClusterModalOpen(true)}
                className="border-2 border-dashed border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-yellow-400 hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all group"
              >
                <div className="p-4 bg-slate-800 rounded-full group-hover:scale-110 transition-transform">
                  <Plus size={24} />
                </div>
                <span className="font-bold">Create New Cluster</span>
              </button>
            </div>
          )}

          {activeTab === 'accounts' && (
            <div className="space-y-4">
              {accounts.map(account => (
                <div key={account.id} className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                      {account.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{account.email}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`w-2 h-2 rounded-full ${
                          account.status === 'connected' ? 'bg-green-500' : 
                          account.status === 'syncing' ? 'bg-blue-500 animate-pulse' : 'bg-red-500'
                        }`} />
                        <span className="text-[10px] text-gray-400 uppercase font-bold">{account.status}</span>
                        <span className="text-[10px] text-gray-500 ml-2">{account.storageUsed} / {account.storageTotal}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-white bg-slate-800 rounded-lg border border-slate-700">
                      <RefreshCw size={16} />
                    </button>
                    <button className="p-2 text-red-400 hover:text-red-300 bg-slate-800 rounded-lg border border-slate-700">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setIsAddAccountModalOpen(true)}
                className="w-full border-2 border-dashed border-slate-800 rounded-xl p-4 flex items-center justify-center gap-2 text-gray-500 hover:text-yellow-400 hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all"
              >
                <Plus size={18} />
                <span className="font-bold text-sm">Add Another Account</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={isAddAccountModalOpen} onClose={() => setIsAddAccountModalOpen(false)} title="Connect Google Drive Account">
        <div className="space-y-4">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex gap-3">
            <Info className="text-yellow-400 shrink-0" size={20} />
            <div className="text-xs text-yellow-200/70 space-y-2">
              <p>
                Connecting a Google Drive account requires OAuth authorization. You will be redirected to Google to grant access.
              </p>
              <p className="font-bold text-white mt-2">Required Setup:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Create an OAuth Client ID in the Google Cloud Console.</li>
                <li>Add <code className="bg-slate-900 px-1 py-0.5 rounded text-yellow-400">{window.location.origin}/auth/google/callback</code> as an Authorized redirect URI.</li>
                <li>Set <code className="bg-slate-900 px-1 py-0.5 rounded text-yellow-400">GOOGLE_CLIENT_ID</code> and <code className="bg-slate-900 px-1 py-0.5 rounded text-yellow-400">GOOGLE_CLIENT_SECRET</code> in your environment variables.</li>
              </ul>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Google Account Email</label>
            <input 
              type="email" 
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-yellow-500 outline-none" 
              placeholder="your@email.com"
              value={newAccountEmail}
              onChange={(e) => setNewAccountEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Assign to Cluster (Optional)</label>
            <select 
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-yellow-500 outline-none" 
              disabled={isLoading}
              value={newAccountClusterId}
              onChange={(e) => setNewAccountClusterId(e.target.value)}
            >
              <option value="">None (Standalone)</option>
              {clusters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="pt-4 flex justify-end gap-2">
            <button 
              onClick={() => setIsAddAccountModalOpen(false)}
              className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-white"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              onClick={handleAddAccount}
              disabled={isLoading || !newAccountEmail}
              className="bg-yellow-500 text-slate-900 px-6 py-2 rounded-lg hover:bg-yellow-400 font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  Connecting...
                </>
              ) : (
                'Authorize Google Drive'
              )}
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAddFolderModalOpen} onClose={() => setIsAddFolderModalOpen(false)} title="Create Storage Bucket">
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Bucket Name</label>
            <input 
              type="text" 
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-yellow-500 outline-none" 
              placeholder="e.g., Video Assets 2024"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
            />
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <button 
              onClick={() => setIsAddFolderModalOpen(false)}
              className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-white"
            >
              Cancel
            </button>
            <button 
              onClick={handleAddFolder}
              className="bg-yellow-500 text-slate-900 px-6 py-2 rounded-lg hover:bg-yellow-400 font-bold"
            >
              Create Bucket
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isCreateClusterModalOpen} onClose={() => setIsCreateClusterModalOpen(false)} title="Create Storage Cluster">
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Cluster Name</label>
            <input 
              type="text" 
              className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-yellow-500 outline-none" 
              placeholder="e.g., Main Asset Pool"
              value={newClusterName}
              onChange={(e) => setNewClusterName(e.target.value)}
            />
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <button 
              onClick={() => setIsCreateClusterModalOpen(false)}
              className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-white"
            >
              Cancel
            </button>
            <button 
              onClick={handleCreateCluster}
              className="bg-yellow-500 text-slate-900 px-6 py-2 rounded-lg hover:bg-yellow-400 font-bold"
            >
              Create Cluster
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
