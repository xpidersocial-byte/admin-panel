import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { SearchAddon } from 'xterm-addon-search';
import { WebLinksAddon } from 'xterm-addon-web-links';
import 'xterm/css/xterm.css';
import { 
  Terminal as TerminalIcon, 
  Play, 
  Trash2, 
  RefreshCw,
  Search,
  ChevronUp,
  ChevronDown,
  X,
  History
} from 'lucide-react';

export const TerminalPage = () => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const searchAddonRef = useRef<SearchAddon | null>(null);
  const isReadyRef = useRef(false);
  const [cwd, setCwd] = useState<string>('');
  const [command, setCommand] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  
  // History state
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Search state
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      cursorBlink: true,
      theme: {
        background: '#0f172a', // slate-900
        foreground: '#f8fafc', // slate-50
        cursor: '#10b981', // emerald-500
        selectionBackground: 'rgba(16, 185, 129, 0.3)',
      },
      fontSize: 14,
      fontFamily: 'JetBrains Mono, Menlo, Monaco, Courier New, monospace',
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    const searchAddon = new SearchAddon();
    const webLinksAddon = new WebLinksAddon();
    
    term.open(terminalRef.current);
    term.loadAddon(fitAddon);
    term.loadAddon(searchAddon);
    term.loadAddon(webLinksAddon);
    
    xtermRef.current = term;
    fitAddonRef.current = fitAddon;
    searchAddonRef.current = searchAddon;
    isReadyRef.current = true;

    const safeFit = () => {
      try {
        if (!isReadyRef.current) return;
        
        const term = xtermRef.current;
        const fitAddon = fitAddonRef.current;
        
        if (!term || !fitAddon || !term.element || !term.element.parentElement) {
          return;
        }

        // Ensure the terminal is visible and has its internal renderer ready
        // xterm-addon-fit can crash if called too early or when hidden
        const isVisible = !!term.element.offsetParent;
        const hasDimensions = !!(term as any)._core?._renderService?.dimensions;

        if (isVisible && hasDimensions && term.element.clientWidth > 0) {
          fitAddon.fit();
        }
      } catch (e) {
        // Silently catch to prevent crash
      }
    };

    // Use a small timeout and requestAnimationFrame to ensure the terminal is fully rendered before fitting
    const fitTimeout = setTimeout(() => {
      requestAnimationFrame(safeFit);
    }, 100);

    term.writeln('\x1b[1;32mWelcome to the Server Terminal\x1b[0m');
    term.writeln('Type a command and press Enter or use the input below.');
    term.writeln('');

    const resizeObserver = new ResizeObserver(() => {
      if (isReadyRef.current) {
        requestAnimationFrame(safeFit);
      }
    });

    if (terminalRef.current?.parentElement) {
      resizeObserver.observe(terminalRef.current.parentElement);
    }

    const initPwd = async () => {
      try {
        const response = await fetch('/api/terminal/exec', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: 'pwd' }),
        });
        const data = await response.json();
        if (data.success) setCwd(data.stdout.trim());
      } catch (e) {}
    };
    initPwd();

    return () => {
      isReadyRef.current = false;
      clearTimeout(fitTimeout);
      resizeObserver.disconnect();
      term.dispose();
    };
  }, []);

  const executeCommand = async (cmd: string) => {
    const trimmedCmd = cmd.trim();
    if (!trimmedCmd || isLoading) return;
    setIsLoading(true);

    const term = xtermRef.current;
    if (term) {
      term.writeln(`\x1b[1;34m$ ${trimmedCmd}\x1b[0m`);
    }

    // Add to history
    setHistory(prev => {
      const newHistory = [trimmedCmd, ...prev.filter(h => h !== trimmedCmd)].slice(0, 50);
      return newHistory;
    });
    setHistoryIndex(-1);

    try {
      const response = await fetch('/api/terminal/exec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: trimmedCmd, cwd }),
      });

      const data = await response.json();

      if (term) {
        if (data.stdout) {
          term.write(data.stdout);
          if (!data.stdout.endsWith('\n') && !data.stdout.endsWith('\r')) {
            term.writeln('');
          }
        }
        
        if (data.stderr) {
          term.write(`\x1b[1;31m${data.stderr}\x1b[0m`);
          if (!data.stderr.endsWith('\n') && !data.stderr.endsWith('\r')) {
            term.writeln('');
          }
        } else if (!data.success && data.message) {
          // Only show generic message if there's no specific stderr
          term.writeln(`\x1b[1;31mError: ${data.message}\x1b[0m`);
        }
      }

      // Sync CWD if it was a CD command or just to be sure
      if (trimmedCmd.startsWith('cd ')) {
        const pwdResponse = await fetch('/api/terminal/exec', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: 'pwd', cwd: data.cwd }),
        });
        const pwdData = await pwdResponse.json();
        if (pwdData.success) setCwd(pwdData.stdout.trim());
      } else {
        setCwd(data.cwd);
      }

    } catch (error: any) {
      if (term) term.writeln(`\x1b[1;31mNetwork Error: ${error.message}\x1b[0m`);
    } finally {
      setIsLoading(false);
      setCommand('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeCommand(command);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIndex = historyIndex + 1;
        if (nextIndex < history.length) {
          setHistoryIndex(nextIndex);
          setCommand(history[nextIndex]);
        }
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setCommand(history[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCommand('');
      }
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (searchAddonRef.current) {
      searchAddonRef.current.findNext(query);
    }
  };

  const findNext = () => {
    if (searchAddonRef.current && searchQuery) {
      searchAddonRef.current.findNext(searchQuery);
    }
  };

  const findPrevious = () => {
    if (searchAddonRef.current && searchQuery) {
      searchAddonRef.current.findPrevious(searchQuery);
    }
  };

  const clearTerminal = () => {
    xtermRef.current?.clear();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-slate-900 p-4 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 rounded-lg">
            <TerminalIcon className="text-emerald-500" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">Server Console</h2>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest truncate max-w-[200px] sm:max-w-md">
              {cwd || 'ROOT'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2 rounded transition-colors ${showSearch ? 'text-emerald-500 bg-slate-800' : 'text-gray-400 hover:text-white hover:bg-slate-800'}`}
            title="Search in Terminal"
          >
            <Search size={18} />
          </button>
          <button 
            onClick={clearTerminal}
            className="p-2 text-gray-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title="Clear Terminal"
          >
            <Trash2 size={18} />
          </button>
          <button 
            onClick={() => executeCommand('ls -la')}
            className="p-2 text-gray-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title="Refresh List"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Terminal Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Search Bar Overlay */}
          {showSearch && (
            <div className="absolute top-4 right-4 z-10 bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
              <input 
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') findNext();
                  if (e.key === 'Escape') setShowSearch(false);
                }}
                placeholder="Search..."
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 w-40"
              />
              <div className="flex items-center border-l border-slate-700 ml-1 pl-1">
                <button onClick={findPrevious} className="p-1 text-gray-400 hover:text-white"><ChevronUp size={14} /></button>
                <button onClick={findNext} className="p-1 text-gray-400 hover:text-white"><ChevronDown size={14} /></button>
                <button onClick={() => setShowSearch(false)} className="p-1 text-gray-400 hover:text-red-500 ml-1"><X size={14} /></button>
              </div>
            </div>
          )}

          <div className="flex-1 p-4 overflow-hidden relative bg-[#0f172a]">
            <div ref={terminalRef} className="h-full w-full" />
          </div>

          {/* Input Bar */}
          <div className="p-4 bg-slate-900 border-t border-slate-800">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 font-mono text-sm">$</span>
                <input 
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter command..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-4 py-2 text-emerald-400 font-mono text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                  disabled={isLoading}
                />
              </div>
              <button 
                onClick={() => executeCommand(command)}
                disabled={isLoading || !command.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                {isLoading ? <RefreshCw className="animate-spin" size={18} /> : <Play size={18} />}
                <span className="hidden sm:inline">Run</span>
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <button onClick={() => executeCommand('ls')} className="text-[10px] text-gray-500 hover:text-emerald-500 transition-colors font-mono">ls</button>
              <button onClick={() => executeCommand('pwd')} className="text-[10px] text-gray-500 hover:text-emerald-500 transition-colors font-mono">pwd</button>
              <button onClick={() => executeCommand('whoami')} className="text-[10px] text-gray-500 hover:text-emerald-500 transition-colors font-mono">whoami</button>
              <button onClick={() => executeCommand('node -v')} className="text-[10px] text-gray-500 hover:text-emerald-500 transition-colors font-mono">node -v</button>
              <button onClick={() => executeCommand('npm -v')} className="text-[10px] text-gray-500 hover:text-emerald-500 transition-colors font-mono">npm -v</button>
              <button onClick={() => executeCommand('cat package.json')} className="text-[10px] text-gray-500 hover:text-emerald-500 transition-colors font-mono">cat package.json</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
