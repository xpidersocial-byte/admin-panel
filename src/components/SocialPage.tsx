import { useState } from 'react';
import { Mail, Send, Users, BarChart, Settings, Plus, Search, Filter, MoreVertical, Trash2, Edit2, Copy, ExternalLink, Shield, Key, CreditCard, Server, Globe, Terminal, Lock, ArrowUpDown, Share2, MessageCircle, Facebook, Info, Globe2, Cpu, Zap, Calendar, Clock, Bot, PlayCircle, PauseCircle } from 'lucide-react';

export const SocialPage = ({ initialSubView = 'automation' }: { initialSubView?: 'automation' | 'inbox' | 'analytics' | 'telegram' | 'facebook' }) => {
  const [subView, setSubView] = useState(initialSubView);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Zap className="text-pink-500" size={32} />
            Social Automation
          </h2>
          <p className="text-gray-400 mt-1">Automate your posting, engagement, and community management across platforms.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 flex items-center gap-2 transition-all shadow-lg shadow-pink-900/20 active:scale-95 font-bold">
            <Plus size={20} /> Create Automation
          </button>
        </div>
      </header>

      {/* Sub-navigation for Social */}
      <div className="flex border-b border-slate-800 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setSubView('automation')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${subView === 'automation' ? 'border-pink-500 text-pink-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Automation
        </button>
        <button 
          onClick={() => setSubView('inbox')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${subView === 'inbox' ? 'border-pink-500 text-pink-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Inbox
        </button>
        <button 
          onClick={() => setSubView('analytics')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${subView === 'analytics' ? 'border-pink-500 text-pink-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Analytics
        </button>
        <button 
          onClick={() => setSubView('telegram')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${subView === 'telegram' ? 'border-pink-500 text-pink-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Telegram
        </button>
        <button 
          onClick={() => setSubView('facebook')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${subView === 'facebook' ? 'border-pink-500 text-pink-500' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Facebook
        </button>
      </div>

      <main className="space-y-6">
        {subView === 'automation' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-pink-500/10 rounded-lg">
                    <Calendar className="text-pink-500" size={24} />
                  </div>
                  <div className="flex items-center gap-1 text-green-500 text-xs font-bold">
                    <PlayCircle size={12} /> ACTIVE
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Daily News Digest</h3>
                  <p className="text-sm text-gray-400">Automated posting of tech news to Telegram & Facebook.</p>
                </div>
                <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                  <span className="text-xs text-gray-500">Next run: 09:00 AM</span>
                  <button className="text-pink-500 hover:text-pink-400 text-sm font-bold">Configure</button>
                </div>
              </div>

              <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <Bot className="text-blue-500" size={24} />
                  </div>
                  <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold">
                    <PauseCircle size={12} /> PAUSED
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Auto-Responder Bot</h3>
                  <p className="text-sm text-gray-400">AI-powered replies to common community questions.</p>
                </div>
                <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                  <span className="text-xs text-gray-500">Last active: 2h ago</span>
                  <button className="text-blue-500 hover:text-blue-400 text-sm font-bold">Resume</button>
                </div>
              </div>

              <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-purple-500/10 rounded-lg">
                    <Zap className="text-purple-500" size={24} />
                  </div>
                  <div className="flex items-center gap-1 text-green-500 text-xs font-bold">
                    <PlayCircle size={12} /> ACTIVE
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Cross-Platform Sync</h3>
                  <p className="text-sm text-gray-400">Sync posts from Telegram channel to Facebook page.</p>
                </div>
                <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                  <span className="text-xs text-gray-500">12 syncs today</span>
                  <button className="text-purple-500 hover:text-purple-400 text-sm font-bold">Logs</button>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Clock size={20} className="text-pink-500" /> Upcoming Scheduled Posts
                </h3>
                <button className="text-xs font-bold text-gray-400 hover:text-white uppercase tracking-wider">View Calendar</button>
              </div>
              <div className="divide-y divide-slate-700">
                {[
                  { time: 'Today, 14:30', platform: 'Telegram', content: 'New feature announcement: AI Terminal Search...', status: 'Ready' },
                  { time: 'Today, 18:00', platform: 'Facebook', content: 'Community spotlight: Meet our top contributors...', status: 'Pending' },
                  { time: 'Tomorrow, 08:00', platform: 'Multi', content: 'Weekly digest: Top 10 automation tips...', status: 'Draft' },
                ].map((post, i) => (
                  <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="text-xs font-mono text-gray-500 w-32">{post.time}</div>
                      <div className="flex items-center gap-2">
                        {post.platform === 'Telegram' ? <MessageCircle size={14} className="text-blue-400" /> : post.platform === 'Facebook' ? <Facebook size={14} className="text-blue-600" /> : <Share2 size={14} className="text-pink-500" />}
                        <span className="text-sm text-white font-medium truncate max-w-md">{post.content}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${post.status === 'Ready' ? 'bg-green-500/10 text-green-500' : post.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-gray-500/10 text-gray-500'}`}>
                        {post.status}
                      </span>
                      <button className="p-1 text-gray-500 hover:text-white"><Edit2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {subView === 'inbox' && (
          <div className="bg-slate-800/50 p-8 rounded-xl border border-slate-700/50 text-center">
            <MessageCircle className="mx-auto text-gray-600 mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Unified Inbox</h3>
            <p className="text-gray-400">Manage messages from all your automated bots and social channels in one place.</p>
          </div>
        )}

        {subView === 'analytics' && (
          <div className="bg-slate-800/50 p-8 rounded-xl border border-slate-700/50 text-center">
            <BarChart className="mx-auto text-gray-600 mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Automation Analytics</h3>
            <p className="text-gray-400">Track the performance and reach of your automated campaigns.</p>
          </div>
        )}

        {subView === 'telegram' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <MessageCircle className="text-blue-400" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Telegram Automation</h3>
                    <p className="text-sm text-gray-400">Configure automated posting and bot behavior.</p>
                  </div>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                  <Zap size={16} /> Run Test Bot
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                      <Key size={14} /> App Credentials
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] text-gray-500 uppercase font-bold">App api_id</label>
                        <div className="text-white font-mono text-sm">24345165</div>
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-500 uppercase font-bold">App api_hash</label>
                        <div className="text-white font-mono text-sm break-all">88d2a27a2d8654f7ab303b4bdf5e95ed</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                      <Bot size={14} /> Automation Settings
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Auto-Post from RSS</span>
                        <div className="w-10 h-5 bg-blue-600 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">AI Comment Moderation</span>
                        <div className="w-10 h-5 bg-slate-700 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Scheduled Daily Digest</span>
                        <div className="w-10 h-5 bg-blue-600 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 h-full">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                      <Globe2 size={14} /> MTProto & Public Keys
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] text-blue-400 uppercase font-bold">Production Server</label>
                        <div className="text-white font-mono text-sm">149.154.167.50:443 (DC 2)</div>
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-500 uppercase font-bold">Production RSA Public Key</label>
                        <pre className="text-[10px] text-gray-400 font-mono bg-slate-950 p-2 rounded mt-1 overflow-x-auto max-h-40">
{`-----BEGIN RSA PUBLIC KEY-----
MIIBCgKCAQEA6LszBcC1LGzyr992NzE0ieY+BSaOW622Aa9Bd4ZHLl+TuFQ4lo4g
5nKaMBwK/BIb9xUfg0Q29/2mgIR6Zr9krM7HjuIcCzFvDtr+L0GQjae9H0pRB2OO
62cECs5HKhT5DZ98K33vmWiLowc621dQuwKWSQKjWf50XYFw42h21P2KXUGyp2y/
+aEyZ+uVgLLQbRA1dEjSDZ2iGRy12Mk5gpYc397aYp438fsJoHIgJ2lgMv5h7WY9
t6N/byY9Nw9p21Og3AoXSL2q/2IJ1WRUhebgAdGVMlV1fkuOQoEzR7EdpqtQD9Cs
5+bfo3Nhmcyvk5ftB0WkJ9z6bNZ7yxrP8wIDAQAB
-----END RSA PUBLIC KEY-----`}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {subView === 'facebook' && (
          <div className="bg-slate-800/50 p-8 rounded-xl border border-slate-700/50 text-center">
            <Facebook className="mx-auto text-blue-600 mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Facebook Automation</h3>
            <p className="text-gray-400">Automate your Facebook page posts, comments, and ad campaigns.</p>
            <div className="mt-6 flex justify-center gap-4">
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors font-bold">
                Connect Page
              </button>
              <button className="bg-slate-700 text-white px-6 py-2 rounded hover:bg-slate-600 transition-colors font-bold">
                Setup Bot
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
