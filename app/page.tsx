'use client';

import React, { useState, useEffect, useCallback } from 'react';

interface HistoryItem {
  equation: string;
  result: string;
  timestamp: string;
}

export default function CalculatorPage() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [overwrite, setOverwrite] = useState(true);
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showScientific, setShowScientific] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleDigit = useCallback((digit: string) => {
    setDisplay((prev) => {
      if (overwrite || prev === '0') {
        setOverwrite(false);
        return digit;
      }
      if (prev.length >= 16) return prev;
      return prev + digit;
    });
  }, [overwrite]);

  const handleDecimal = useCallback(() => {
    setDisplay((prev) => {
      if (overwrite) {
        setOverwrite(false);
        return '0.';
      }
      if (prev.includes('.')) return prev;
      return prev + '.';
    });
  }, [overwrite]);

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×':
      case '*': return a * b;
      case '÷':
      case '/': return b !== 0 ? a / b : NaN;
      case '%': return a % b;
      default: return b;
    }
  };

  const handleOperation = useCallback((op: string) => {
    const current = parseFloat(display);
    if (prevValue === null) {
      setPrevValue(current);
      setEquation(`${current} ${op}`);
    } else if (operation) {
      const res = calculate(prevValue, current, operation);
      setPrevValue(res);
      setDisplay(String(Number(res.toFixed(10))));
      setEquation(`${Number(res.toFixed(10))} ${op}`);
    }
    setOperation(op);
    setOverwrite(true);
  }, [display, prevValue, operation]);

  const handleEquals = useCallback(() => {
    if (prevValue === null || operation === null) return;
    const current = parseFloat(display);
    const res = calculate(prevValue, current, operation);
    const finalResult = isNaN(res) ? 'Error' : String(Number(res.toFixed(10)));
    const fullEq = `${equation} ${current} =`;

    setDisplay(finalResult);
    setEquation('');
    setPrevValue(null);
    setOperation(null);
    setOverwrite(true);

    if (!isNaN(res)) {
      setHistory((prev) => [
        { equation: fullEq, result: finalResult, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) },
        ...prev.slice(0, 19),
      ]);
    }
  }, [display, prevValue, operation, equation]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setEquation('');
    setPrevValue(null);
    setOperation(null);
    setOverwrite(true);
  }, []);

  const handleDelete = useCallback(() => {
    setDisplay((prev) => {
      if (overwrite || prev === 'Error') return '0';
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  }, [overwrite]);

  const handleToggleSign = useCallback(() => {
    setDisplay((prev) => {
      const val = parseFloat(prev);
      if (isNaN(val) || val === 0) return prev;
      return String(-val);
    });
  }, []);

  const handlePercentage = useCallback(() => {
    setDisplay((prev) => {
      const val = parseFloat(prev);
      if (isNaN(val)) return '0';
      return String(Number((val / 100).toFixed(10)));
    });
    setOverwrite(true);
  }, []);

  const handleSci = useCallback((fn: string) => {
    const val = parseFloat(display);
    if (isNaN(val)) return;
    let res = val;
    switch (fn) {
      case 'sin': res = Math.sin((val * Math.PI) / 180); break;
      case 'cos': res = Math.cos((val * Math.PI) / 180); break;
      case 'tan': res = Math.tan((val * Math.PI) / 180); break;
      case 'sqrt': res = val >= 0 ? Math.sqrt(val) : NaN; break;
      case 'sqr': res = Math.pow(val, 2); break;
      case 'inv': res = val !== 0 ? 1 / val : NaN; break;
      case 'log': res = val > 0 ? Math.log10(val) : NaN; break;
      case 'ln': res = val > 0 ? Math.log(val) : NaN; break;
      case 'pi': res = Math.PI; break;
      case 'e': res = Math.E; break;
    }
    const strRes = isNaN(res) ? 'Error' : String(Number(res.toFixed(10)));
    setDisplay(strRes);
    setOverwrite(true);
  }, [display]);

  const handleMemory = useCallback((action: 'MC' | 'MR' | 'M+' | 'M-') => {
    const val = parseFloat(display) || 0;
    switch (action) {
      case 'MC': setMemory(0); break;
      case 'MR': setDisplay(String(memory)); setOverwrite(true); break;
      case 'M+': setMemory((prev) => prev + val); setOverwrite(true); break;
      case 'M-': setMemory((prev) => prev - val); setOverwrite(true); break;
    }
  }, [display, memory]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        handleDecimal();
      } else if (e.key === '+' || e.key === '-') {
        e.preventDefault();
        handleOperation(e.key);
      } else if (e.key === '*') {
        e.preventDefault();
        handleOperation('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperation('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === '%') {
        e.preventDefault();
        handlePercentage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleDecimal, handleOperation, handleEquals, handleDelete, handleClear, handlePercentage]);

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl shadow-indigo-950/40 relative overflow-hidden">
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse" />
            <h1 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
              githubtest
            </h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowScientific(!showScientific)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-all ${
                showScientific
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-800/60 text-slate-400 border-slate-700/50 hover:bg-slate-800'
              }`}
              title="Toggle Scientific Mode"
            >
              Sci
            </button>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-all ${
                showHistory
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-800/60 text-slate-400 border-slate-700/50 hover:bg-slate-800'
              }`}
              title="Toggle History Log"
            >
              History
            </button>
          </div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 mb-4 text-right shadow-inner relative">
          <div className="h-6 text-xs text-indigo-400 font-mono tracking-wider overflow-hidden text-ellipsis whitespace-nowrap">
            {equation || (memory !== 0 ? `M = ${memory}` : '')}
          </div>
          <div className="text-4xl font-bold font-mono tracking-tight text-white overflow-x-auto overflow-y-hidden whitespace-nowrap py-1 scrollbar-none">
            {display}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-3">
          {(['MC', 'MR', 'M+', 'M-'] as const).map((m) => (
            <button
              key={m}
              onClick={() => handleMemory(m)}
              className="py-1.5 text-xs font-semibold rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/40 transition-all active:scale-95"
            >
              {m}
            </button>
          ))}
        </div>

        {showScientific && (
          <div className="grid grid-cols-5 gap-2 mb-3 p-3 bg-slate-950/50 border border-slate-800/60 rounded-xl animate-fadeIn">
            <button onClick={() => handleSci('sin')} className="sci-btn">sin</button>
            <button onClick={() => handleSci('cos')} className="sci-btn">cos</button>
            <button onClick={() => handleSci('tan')} className="sci-btn">tan</button>
            <button onClick={() => handleSci('sqrt')} className="sci-btn">√x</button>
            <button onClick={() => handleSci('sqr')} className="sci-btn">x²</button>
            <button onClick={() => handleSci('inv')} className="sci-btn">1/x</button>
            <button onClick={() => handleSci('log')} className="sci-btn">log</button>
            <button onClick={() => handleSci('ln')} className="sci-btn">ln</button>
            <button onClick={() => handleSci('pi')} className="sci-btn">π</button>
            <button onClick={() => handleSci('e')} className="sci-btn">e</button>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2.5">
          <button onClick={handleClear} className="btn-func text-rose-400 hover:text-rose-300">
            AC
          </button>
          <button onClick={handleDelete} className="btn-func">
            DEL
          </button>
          <button onClick={handlePercentage} className="btn-func">
            %
          </button>
          <button onClick={() => handleOperation('÷')} className="btn-op">
            ÷
          </button>

          <button onClick={() => handleDigit('7')} className="btn-num">7</button>
          <button onClick={() => handleDigit('8')} className="btn-num">8</button>
          <button onClick={() => handleDigit('9')} className="btn-num">9</button>
          <button onClick={() => handleOperation('×')} className="btn-op">
            ×
          </button>

          <button onClick={() => handleDigit('4')} className="btn-num">4</button>
          <button onClick={() => handleDigit('5')} className="btn-num">5</button>
          <button onClick={() => handleDigit('6')} className="btn-num">6</button>
          <button onClick={() => handleOperation('-')} className="btn-op">
            -
          </button>

          <button onClick={() => handleDigit('1')} className="btn-num">1</button>
          <button onClick={() => handleDigit('2')} className="btn-num">2</button>
          <button onClick={() => handleDigit('3')} className="btn-num">3</button>
          <button onClick={() => handleOperation('+')} className="btn-op">
            +
          </button>

          <button onClick={handleToggleSign} className="btn-num">±</button>
          <button onClick={() => handleDigit('0')} className="btn-num">0</button>
          <button onClick={handleDecimal} className="btn-num">.</button>
          <button onClick={handleEquals} className="btn-equals">
            =
          </button>
        </div>

        {showHistory && (
          <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl p-6 flex flex-col z-20 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wide">
                Calculation History
              </h2>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button
                    onClick={() => setHistory([])}
                    className="text-xs text-rose-400 hover:text-rose-300 font-medium px-2 py-0.5 rounded hover:bg-rose-500/10"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setShowHistory(false)}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {history.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No calculations recorded yet
                </div>
              ) : (
                history.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setDisplay(item.result);
                      setOverwrite(true);
                      setShowHistory(false);
                    }}
                    className="w-full text-right p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/50 hover:bg-slate-950/90 transition-all text-xs font-mono group"
                  >
                    <div className="flex justify-between text-slate-500 text-[10px] mb-1">
                      <span>{item.timestamp}</span>
                      <span className="text-indigo-400 group-hover:underline">Restore</span>
                    </div>
                    <div className="text-slate-400">{item.equation}</div>
                    <div className="text-lg font-bold text-white">{item.result}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

      </div>

      <style jsx>{`
        .btn-num {
          padding-top: 0.875rem;
          padding-bottom: 0.875rem;
          font-size: 1.125rem;
          font-weight: 500;
          border-radius: 1rem;
          background-color: rgba(30, 41, 59, 0.7);
          color: #ffffff;
          border: 1px solid rgba(51, 65, 85, 0.5);
          transition: all 0.15s ease-in-out;
        }
        .btn-num:hover {
          background-color: rgba(51, 65, 85, 0.9);
          transform: translateY(-1px);
        }
        .btn-num:active {
          transform: scale(0.96);
        }

        .btn-func {
          padding-top: 0.875rem;
          padding-bottom: 0.875rem;
          font-size: 0.95rem;
          font-weight: 600;
          border-radius: 1rem;
          background-color: rgba(30, 41, 59, 0.9);
          color: #94a3b8;
          border: 1px solid rgba(51, 65, 85, 0.7);
          transition: all 0.15s ease-in-out;
        }
        .btn-func:hover {
          background-color: rgba(51, 65, 85, 1);
          color: #f1f5f9;
        }
        .btn-func:active {
          transform: scale(0.96);
        }

        .btn-op {
          padding-top: 0.875rem;
          padding-bottom: 0.875rem;
          font-size: 1.25rem;
          font-weight: 600;
          border-radius: 1rem;
          background-color: #4f46e5;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
          transition: all 0.15s ease-in-out;
        }
        .btn-op:hover {
          background-color: #4338ca;
          transform: translateY(-1px);
        }
        .btn-op:active {
          transform: scale(0.96);
        }

        .btn-equals {
          padding-top: 0.875rem;
          padding-bottom: 0.875rem;
          font-size: 1.25rem;
          font-weight: 700;
          border-radius: 1rem;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: #ffffff;
          box-shadow: 0 4px 16px rgba(99, 102, 241, 0.35);
          transition: all 0.15s ease-in-out;
        }
        .btn-equals:hover {
          filter: brightness(1.1);
          transform: translateY(-1px);
        }
        .btn-equals:active {
          transform: scale(0.96);
        }

        .sci-btn {
          padding: 0.5rem 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          font-family: monospace;
          border-radius: 0.5rem;
          background-color: rgba(30, 41, 59, 0.8);
          color: #cbd5e1;
          border: 1px solid rgba(51, 65, 85, 0.6);
          transition: all 0.12s ease-in-out;
        }
        .sci-btn:hover {
          background-color: #4f46e5;
          color: #ffffff;
        }
        .sci-btn:active {
          transform: scale(0.94);
        }
      `}</style>
    </main>
  );
}
