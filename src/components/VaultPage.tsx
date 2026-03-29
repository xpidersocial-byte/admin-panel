import { useState, useEffect } from 'react';
import { useLoading } from '../lib/LoadingContext';
import { useLogs } from '../lib/LogContext';
import { 
  Plus, Search, Trash2, Edit2, Save, X, Eye, EyeOff, 
  Copy, ExternalLink, Shield, Key, CreditCard, Mail, 
  Server, Globe, Terminal, Lock, MoreVertical, Filter,
  ArrowUpDown, LayoutGrid, List, AtSign, FileText
} from 'lucide-react';
import { Modal } from './Modal';

export const VaultPage = () => {
  const [items, setItems] = useState<any[]>([]);
  const [newItem, setNewItem] = useState({ name: '', username: '', value: '', notes: '', category: '', email: '', url: '', number: '', type: 'Account' });
  const [filterCategory, setFilterCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [showValue, setShowValue] = useState(false);
  const [showEditingValue, setShowEditingValue] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string, name: string } | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const { setIsLoading } = useLoading();
  const { addLog } = useLogs();

  const filteredItems = items
    .filter(item => {
      const matchesCategory = !filterCategory || item.category === filterCategory;
      const matchesSearch = !searchQuery || 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    });

  const categories = Array.from(new Set(items.map(item => item.category).filter(Boolean)));

  const fetchItems = async () => {
    const dbUrl = localStorage.getItem('databaseUrl');
    if (!dbUrl) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/vault/get-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionString: dbUrl }),
      });
      const data = await response.json();
      if (data.success) setItems(data.items);
    } catch (err) {
      console.error(err);
      addLog(`Error fetching vault items: ${err}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const addItem = async () => {
    const dbUrl = localStorage.getItem('databaseUrl');
    if (!dbUrl) return;
    setIsLoading(true);
    try {
      await fetch('/api/vault/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionString: dbUrl, item: newItem }),
      });
      setNewItem({ name: '', username: '', value: '', notes: '', category: '', email: '', url: '', number: '', type: 'Account' });
      setIsAddModalOpen(false);
      addLog(`Added new vault item: ${newItem.name}`);
      fetchItems();
    } catch (err) {
      console.error(err);
      addLog(`Error adding vault item: ${err}`);
    } finally {
      setIsLoading(false);
    }
  };

  const updateItem = async (id: string, item: any) => {
    const dbUrl = localStorage.getItem('databaseUrl');
    if (!dbUrl) return;
    setIsLoading(true);
    try {
      await fetch('/api/vault/update-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionString: dbUrl, id, item }),
      });
      setEditingItem(null);
      addLog(`Updated vault item: ${item.name}`);
      fetchItems();
    } catch (err) {
      console.error(err);
      addLog(`Error updating vault item: ${err}`);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteItem = async () => {
    if (!itemToDelete) return;
    const { id, name } = itemToDelete;
    const dbUrl = localStorage.getItem('databaseUrl');
    if (!dbUrl) return;
    setIsLoading(true);
    try {
      await fetch('/api/vault/delete-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionString: dbUrl, id }),
      });
      addLog(`Deleted vault item: ${name}`);
      setItemToDelete(null);
      fetchItems();
    } catch (err) {
      addLog(`Failed to delete vault item: ${err}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addLog(`Copied ${label} to clipboard`);
  };

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getTypeIcon = (type: string, size = 20) => {
    switch (type) {
      case 'Account': return <Key className="text-blue-400" size={size} />;
      case 'Secure Note': return <FileText className="text-yellow-400" size={size} />;
      case 'Credit Card': return <CreditCard className="text-green-400" size={size} />;
      case 'SMTP': return <Mail className="text-purple-400" size={size} />;
      case 'SSH SERVERS': return <Terminal className="text-orange-400" size={size} />;
      case 'API KEYS': return <Shield className="text-red-400" size={size} />;
      case 'EMAILS': return <AtSign className="text-indigo-400" size={size} />;
      case 'LINKS': return <Globe className="text-cyan-400" size={size} />;
      default: return <Server className="text-gray-400" size={size} />;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Shield className="text-blue-500" size={32} />
            The Vault
          </h2>
          <p className="text-gray-400 mt-1">Securely manage your credentials and sensitive information.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)} 
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20 active:scale-95"
        >
          <Plus size={20} /> Add New Item
        </button>
      </header>

      {/* Search and Filters */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-4 rounded-xl border border-slate-700/50 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Search vault items..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900/50 text-white border border-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <select 
              value={filterCategory} 
              onChange={e => setFilterCategory(e.target.value)} 
              className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-900/50 text-white border border-slate-700 outline-none appearance-none focus:border-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <button 
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
            className="p-2.5 bg-slate-900/50 border border-slate-700 rounded-lg text-gray-300 hover:text-white hover:bg-slate-800 transition-all flex items-center gap-2"
            title="Toggle Sort Order"
          >
            <ArrowUpDown size={18} />
            <span className="hidden sm:inline">{sortOrder === 'asc' ? 'A-Z' : 'Z-A'}</span>
          </button>
          <div className="flex bg-slate-900/50 border border-slate-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-all ${viewMode === 'grid' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
              title="Grid View"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded transition-all ${viewMode === 'list' ? 'bg-slate-700 text-white' : 'text-gray-400 hover:text-white'}`}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid/List of Items */}
      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
        {filteredItems.map((item) => (
          <div 
            key={item._id} 
            className={`group bg-slate-800/40 hover:bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/50 rounded-xl p-5 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-blue-900/10 ${viewMode === 'list' ? 'flex flex-col md:flex-row md:items-center gap-4' : 'flex flex-col'}`}
          >
            <div className={`flex justify-between items-start ${viewMode === 'list' ? 'md:w-1/4 md:mb-0 mb-4' : 'mb-4'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 rounded-lg group-hover:bg-slate-950 transition-colors">
                  {getTypeIcon(item.type || 'Account')}
                </div>
                <div>
                  <h3 className="font-bold text-white truncate max-w-[150px]">{item.name}</h3>
                  <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold flex items-center gap-1 mt-0.5">
                    {getTypeIcon(item.type || 'Account', 12)}
                    {item.type || 'Account'}
                  </span>
                </div>
              </div>
              {viewMode === 'grid' && (
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => setEditingItem(item)} 
                    className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-all"
                    title="Edit"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => setItemToDelete({ id: item._id, name: item.name })} 
                    className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-all"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className={`space-y-3 flex-1 ${viewMode === 'list' ? 'md:space-y-0 md:grid md:grid-cols-3 md:gap-4' : ''}`}>
              {item.username && (
                <div className="flex items-center justify-between group/field">
                  <div className="text-sm">
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">Username</span>
                    <span className="text-gray-200">{item.username}</span>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(item.username, 'username')}
                    className="p-1.5 text-gray-600 hover:text-blue-400 opacity-0 group-hover/field:opacity-100 transition-all"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              )}

              {item.email && (
                <div className="flex items-center justify-between group/field">
                  <div className="text-sm">
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">Email</span>
                    <span className="text-gray-200">{item.email}</span>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(item.email, 'email')}
                    className="p-1.5 text-gray-600 hover:text-blue-400 opacity-0 group-hover/field:opacity-100 transition-all"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              )}

              {item.value && (
                <div className="flex items-center justify-between group/field">
                  <div className="text-sm flex-1">
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">Password / Value</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-200 font-mono">
                        {visiblePasswords[item._id] ? item.value : '••••••••••••'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover/field:opacity-100 transition-all">
                    <button 
                      onClick={() => togglePasswordVisibility(item._id)}
                      className="p-1.5 text-gray-600 hover:text-blue-400"
                    >
                      {visiblePasswords[item._id] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button 
                      onClick={() => copyToClipboard(item.value, 'password')}
                      className="p-1.5 text-gray-600 hover:text-blue-400"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
              )}

              {item.url && (
                <div className="flex items-center justify-between group/field">
                  <div className="text-sm truncate mr-2">
                    <span className="text-gray-500 block text-[10px] uppercase font-bold">{item.type === 'SSH SERVERS' ? 'Host' : 'URL'}</span>
                    <span className="text-blue-400 truncate block">{item.url}</span>
                  </div>
                  <a 
                    href={item.url.startsWith('http') ? item.url : `https://${item.url}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-1.5 text-gray-600 hover:text-blue-400 opacity-0 group-hover/field:opacity-100 transition-all"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              )}
            </div>

            {item.notes && viewMode === 'grid' && (
              <div className="mt-4 pt-4 border-t border-slate-700/50">
                <p className="text-xs text-gray-500 italic line-clamp-2">{item.notes}</p>
              </div>
            )}
            
            {viewMode === 'grid' ? (
              <div className="mt-4 flex items-center justify-between">
                <span className="px-2 py-0.5 bg-slate-900 rounded text-[10px] text-gray-400 font-bold uppercase border border-slate-700">
                  {item.category || 'General'}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-end gap-3 md:w-1/4 mt-4 md:mt-0">
                <span className="px-2 py-0.5 bg-slate-900 rounded text-[10px] text-gray-400 font-bold uppercase border border-slate-700 hidden md:inline-block">
                  {item.category || 'General'}
                </span>
                <div className="flex gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => setEditingItem(item)} 
                    className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-all"
                    title="Edit"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => setItemToDelete({ id: item._id, name: item.name })} 
                    className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-all"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Item Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Vault Item">
        <div className="space-y-4 p-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Name</label>
              <input type="text" placeholder="e.g. GitHub" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
              <input type="text" placeholder="e.g. Work" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
            <select value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none">
              <option value="Account">Account</option>
              <option value="Secure Note">Secure Note</option>
              <option value="Credit Card">Credit Card</option>
              <option value="SMTP">SMTP</option>
              <option value="SSH SERVERS">SSH SERVERS</option>
              <option value="API KEYS">API KEYS</option>
              <option value="EMAILS">EMAILS</option>
              <option value="LINKS">LINKS</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {['Account', 'SMTP', 'SSH SERVERS'].includes(newItem.type) && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Username</label>
                <input type="text" placeholder="Username" value={newItem.username} onChange={e => setNewItem({...newItem, username: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
              </div>
            )}
            {['Account', 'SMTP', 'EMAILS'].includes(newItem.type) && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
                <input type="email" placeholder="Email" value={newItem.email} onChange={e => setNewItem({...newItem, email: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
              </div>
            )}
            {['Account', 'SMTP', 'LINKS', 'SSH SERVERS'].includes(newItem.type) && (
              <div className="space-y-1 col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase">{newItem.type === 'SSH SERVERS' ? "Host" : "URL"}</label>
                <input type="url" placeholder={newItem.type === 'SSH SERVERS' ? "e.g. 192.168.1.1" : "https://example.com"} value={newItem.url} onChange={e => setNewItem({...newItem, url: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
              </div>
            )}
            {['Account', 'SMTP', 'Credit Card', 'SSH SERVERS'].includes(newItem.type) && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">{newItem.type === 'SSH SERVERS' ? "Port" : "Number"}</label>
                <input type="number" placeholder={newItem.type === 'SSH SERVERS' ? "22" : "Number"} value={newItem.number} onChange={e => setNewItem({...newItem, number: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
              </div>
            )}
          </div>

          {['Account', 'Secure Note', 'Credit Card', 'SMTP', 'API KEYS', 'SSH SERVERS'].includes(newItem.type) && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Value / Password</label>
              <div className="relative">
                <input 
                  type={showValue ? "text" : "password"} 
                  placeholder="Secret value" 
                  value={newItem.value} 
                  onChange={e => setNewItem({...newItem, value: e.target.value})} 
                  className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none pr-10" 
                />
                <button type="button" onClick={() => setShowValue(!showValue)} className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-300">
                  {showValue ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Notes</label>
            <textarea placeholder="Additional notes..." value={newItem.notes} onChange={e => setNewItem({...newItem, notes: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none h-24 resize-none" />
          </div>

          <button 
            onClick={addItem} 
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 mt-4"
          >
            <Save size={20}/> Save to Vault
          </button>
        </div>
      </Modal>

      {/* Edit Item Modal */}
      {editingItem && (
        <Modal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Vault Item">
          <div className="space-y-4 p-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Name</label>
                <input type="text" value={editingItem.name} onChange={e => setEditingItem({...editingItem, name: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                <input type="text" value={editingItem.category} onChange={e => setEditingItem({...editingItem, category: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
              <select value={editingItem.type || 'Account'} onChange={e => setEditingItem({...editingItem, type: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none">
                <option value="Account">Account</option>
                <option value="Secure Note">Secure Note</option>
                <option value="Credit Card">Credit Card</option>
                <option value="SMTP">SMTP</option>
                <option value="SSH SERVERS">SSH SERVERS</option>
                <option value="API KEYS">API KEYS</option>
                <option value="EMAILS">EMAILS</option>
                <option value="LINKS">LINKS</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {['Account', 'SMTP', 'SSH SERVERS'].includes(editingItem.type || 'Account') && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Username</label>
                  <input type="text" value={editingItem.username} onChange={e => setEditingItem({...editingItem, username: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
                </div>
              )}
              {['Account', 'SMTP', 'EMAILS'].includes(editingItem.type || 'Account') && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
                  <input type="email" value={editingItem.email} onChange={e => setEditingItem({...editingItem, email: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
                </div>
              )}
              {['Account', 'SMTP', 'LINKS', 'SSH SERVERS'].includes(editingItem.type || 'Account') && (
                <div className="space-y-1 col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">{editingItem.type === 'SSH SERVERS' ? "Host" : "URL"}</label>
                  <input type="url" value={editingItem.url} onChange={e => setEditingItem({...editingItem, url: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
                </div>
              )}
              {['Account', 'SMTP', 'Credit Card', 'SSH SERVERS'].includes(editingItem.type || 'Account') && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">{editingItem.type === 'SSH SERVERS' ? "Port" : "Number"}</label>
                  <input type="number" value={editingItem.number} onChange={e => setEditingItem({...editingItem, number: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none" />
                </div>
              )}
            </div>

            {['Account', 'Secure Note', 'Credit Card', 'SMTP', 'API KEYS', 'SSH SERVERS'].includes(editingItem.type || 'Account') && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Value / Password</label>
                <div className="relative">
                  <input 
                    type={showEditingValue ? "text" : "password"} 
                    value={editingItem.value} 
                    onChange={e => setEditingItem({...editingItem, value: e.target.value})} 
                    className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none pr-10" 
                  />
                  <button type="button" onClick={() => setShowEditingValue(!showEditingValue)} className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-300">
                    {showEditingValue ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Notes</label>
              <textarea value={editingItem.notes} onChange={e => setEditingItem({...editingItem, notes: e.target.value})} className="w-full p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 focus:border-blue-500 outline-none h-24 resize-none" />
            </div>

            <div className="flex gap-3 mt-4">
              <button 
                onClick={() => updateItem(editingItem._id, editingItem)} 
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
              >
                <Save size={20}/> Update
              </button>
              <button 
                onClick={() => setEditingItem(null)} 
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all flex items-center justify-center gap-2"
              >
                <X size={20}/> Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={!!itemToDelete} 
        onClose={() => setItemToDelete(null)} 
        title="Confirm Delete"
      >
        <div className="p-4 space-y-6 text-center">
          <div className="flex justify-center">
            <div className="p-4 bg-red-500/10 rounded-full">
              <Trash2 className="text-red-500" size={48} />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Are you sure?</h3>
            <p className="text-gray-400">
              You are about to delete <span className="text-white font-bold">"{itemToDelete?.name}"</span>. 
              This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={deleteItem}
              className="flex-1 bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-all"
            >
              Delete Item
            </button>
            <button 
              onClick={() => setItemToDelete(null)}
              className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default VaultPage;
