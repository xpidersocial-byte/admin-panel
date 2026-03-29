import React, { useState } from 'react';
import { Shield, Lock, AlertTriangle, CheckCircle, ShieldAlert, Key, Eye, EyeOff } from 'lucide-react';

export const SecurityPage = () => {
  const [showApiKey, setShowApiKey] = useState(false);

  const securityFeatures = [
    {
      title: 'HTTP Security Headers',
      description: 'Helmet.js is implemented to set various HTTP headers for security.',
      status: 'Active',
      icon: <Shield className="text-green-500" />
    },
    {
      title: 'Rate Limiting',
      description: 'Express-rate-limit prevents brute-force attacks on API endpoints.',
      status: 'Active',
      icon: <Lock className="text-green-500" />
    },
    {
      title: 'Input Sanitization',
      description: 'All incoming data is parsed and validated to prevent injection.',
      status: 'Active',
      icon: <CheckCircle className="text-green-500" />
    },
    {
      title: 'CSP (Content Security Policy)',
      description: 'Restricts where assets can be loaded from to prevent XSS.',
      status: 'Configured',
      icon: <ShieldAlert className="text-yellow-500" />
    }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Shield size={32} className="text-blue-500" /> Security Center
        </h1>
        <p className="text-gray-400 mt-2">Monitor and manage the security posture of your application.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {securityFeatures.map((feature, index) => (
          <div key={index} className="bg-slate-800 p-6 rounded-lg border border-slate-700 hover:border-blue-500/50 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-slate-900 rounded-lg">
                {feature.icon}
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded ${
                feature.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {feature.status}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
            <p className="text-gray-400 text-sm">{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden mb-8">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Key size={20} className="text-blue-500" /> API Access Control
          </h2>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Internal API Key</label>
            <div className="flex gap-2">
              <div className="flex-1 bg-slate-900 p-3 rounded border border-slate-700 font-mono text-sm text-blue-400 flex justify-between items-center">
                <span>{showApiKey ? 'sk_live_51P2vX...' : '••••••••••••••••'}</span>
                <button onClick={() => setShowApiKey(!showApiKey)} className="text-gray-500 hover:text-white">
                  {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded transition-colors">
                Regenerate
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">This key is used for internal microservices communication.</p>
          </div>

          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg flex gap-4">
            <AlertTriangle className="text-blue-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-blue-400">Security Recommendation</h4>
              <p className="text-xs text-blue-300/80 mt-1">
                We recommend enabling Two-Factor Authentication (2FA) for all administrative accounts to add an extra layer of protection.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6">
        <h3 className="text-lg font-bold text-red-400 flex items-center gap-2 mb-4">
          <AlertTriangle size={20} /> Danger Zone
        </h3>
        <p className="text-sm text-red-300/80 mb-6">
          Performing these actions will have immediate and irreversible effects on your security configuration.
        </p>
        <div className="flex flex-wrap gap-4">
          <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold transition-colors">
            Revoke All Sessions
          </button>
          <button className="border border-red-600 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded text-sm font-bold transition-colors">
            Enable Lockdown Mode
          </button>
        </div>
      </div>
    </div>
  );
};
