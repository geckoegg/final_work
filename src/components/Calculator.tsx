import React, { useState, useEffect } from 'react';
import { Delete, Copy, Trash2, CheckCircle2 } from 'lucide-react';

export default function Calculator() {
  const [display, setDisplay] = useState<string>('');
  const [equation, setEquation] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const handleNumClick = (val: string) => {
    setDisplay((prev) => prev + val);
    setEquation((prev) => prev + val);
  };

  const handleOperatorClick = (op: string) => {
    // Replace visual symbols
    let equationChar = op;
    if (op === '×') equationChar = '*';
    if (op === '÷') equationChar = '/';

    setDisplay((prev) => prev + ' ' + op + ' ');
    setEquation((prev) => prev + equationChar);
  };

  const handleClear = () => {
    setDisplay('');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.endsWith(' ')) {
      // Operator backspace
      setDisplay((prev) => prev.slice(0, -3));
      setEquation((prev) => prev.slice(0, -1));
    } else {
      setDisplay((prev) => prev.slice(0, -1));
      setEquation((prev) => prev.slice(0, -1));
    }
  };

  const handleCalculate = () => {
    if (!equation.trim()) return;
    try {
      // Safe evaluation of basic math expression (numbers and + - * / . only)
      const sanitized = equation.replace(/[^0-9+\-*/.]/g, '');
      // eslint-disable-next-line no-eval
      const result = eval(sanitized);
      
      if (result === undefined || isNaN(result)) {
        setDisplay('Error');
        setEquation('');
      } else {
        const formatted = Number(result.toFixed(4)).toString();
        setDisplay(formatted);
        setEquation(formatted);
      }
    } catch (e) {
      setDisplay('Error');
      setEquation('');
    }
  };

  const handleCopyToClipboard = () => {
    if (!display || display === 'Error') return;
    try {
      navigator.clipboard.writeText(display);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  // Support direct keyboard input for standard calculator
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.'].includes(e.key)) {
        handleNumClick(e.key);
      } else if (e.key === '+') {
        handleOperatorClick('+');
      } else if (e.key === '-') {
        handleOperatorClick('-');
      } else if (e.key === '*') {
        handleOperatorClick('×');
      } else if (e.key === '/') {
        handleOperatorClick('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleCalculate();
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [equation, display]);

  const buttons = [
    { label: 'C', onClick: handleClear, type: 'clear' },
    { label: '⌫', onClick: handleBackspace, type: 'backspace' },
    { label: '÷', onClick: () => handleOperatorClick('÷'), type: 'op' },
    { label: '×', onClick: () => handleOperatorClick('×'), type: 'op' },
    
    { label: '7', onClick: () => handleNumClick('7'), type: 'num' },
    { label: '8', onClick: () => handleNumClick('8'), type: 'num' },
    { label: '9', onClick: () => handleNumClick('9'), type: 'num' },
    { label: '-', onClick: () => handleOperatorClick('-'), type: 'op' },
    
    { label: '4', onClick: () => handleNumClick('4'), type: 'num' },
    { label: '5', onClick: () => handleNumClick('5'), type: 'num' },
    { label: '6', onClick: () => handleNumClick('6'), type: 'num' },
    { label: '+', onClick: () => handleOperatorClick('+'), type: 'op' },
    
    { label: '1', onClick: () => handleNumClick('1'), type: 'num' },
    { label: '2', onClick: () => handleNumClick('2'), type: 'num' },
    { label: '3', onClick: () => handleNumClick('3'), type: 'num' },
    { label: '=', onClick: handleCalculate, type: 'equal' },
    
    { label: '0', onClick: () => handleNumClick('0'), type: 'num' },
    { label: '.', onClick: () => handleNumClick('.'), type: 'num' },
  ];

  return (
    <div className="max-w-md mx-auto bg-white rounded-[32px] border border-[#e0e0d6] shadow-sm p-6 hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4 border-b border-[#e0e0d6]/60 pb-3">
        <h3 className="serif text-lg font-semibold text-stone-800 flex items-center gap-2">
          <span className="w-7 h-7 bg-[#f5f5f0] text-[#5A5A40] border border-[#e0e0d6] rounded-full flex items-center justify-center text-xs">🧮</span>
          <span>記帳隨手計算機</span>
        </h3>
        {display && display !== 'Error' && (
          <button
            onClick={handleCopyToClipboard}
            className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-[#f5f5f0] hover:bg-[#ebebe5] text-stone-600 border border-[#e0e0d6] rounded-full transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">已複製</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>複製金額</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Screen */}
      <div className="bg-[#f5f5f0] border border-[#e0e0d6]/70 rounded-2xl p-5 mb-5 text-right overflow-hidden relative min-h-[96px] flex flex-col justify-end">
        <div className="text-[11px] text-stone-400 font-code tracking-wider break-all leading-tight pr-1 min-h-[14px]">
          {equation || '0'}
        </div>
        <div className="serif text-3xl font-bold text-stone-800 mt-2 break-all overflow-hidden leading-none tracking-tight">
          {display || '0'}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-2.5">
        {buttons.map((btn, idx) => {
          let btnClass = 'py-3.5 rounded-full text-xs font-bold transition-all transform active:scale-95 cursor-pointer flex items-center justify-center ';
          
          if (btn.type === 'num') {
            btnClass += 'bg-[#f5f5f0] hover:bg-[#ebebe5] text-stone-700 border border-[#e0e0d6]/50';
          } else if (btn.type === 'op') {
            btnClass += 'bg-[#e0e0d6]/50 hover:bg-[#e0e0d6] text-[#5A5A40] border border-[#e0e0d6]/80';
          } else if (btn.type === 'clear') {
            btnClass += 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200/50';
          } else if (btn.type === 'backspace') {
            btnClass += 'bg-stone-100 hover:bg-stone-200 text-stone-600 border border-stone-200/60';
          } else if (btn.type === 'equal') {
            btnClass += 'bg-[#5A5A40] hover:bg-[#444430] text-white shadow-xs row-span-2 h-[102px]';
          }

          // Span adjustment for 0 key or layout anomalies
          const isZero = btn.label === '0';
          const outerStyle = isZero ? { gridColumn: 'span 2' } : {};

          return (
            <button
              key={idx}
              onClick={btn.onClick}
              style={outerStyle}
              className={btnClass}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-stone-50 rounded-2xl border border-stone-100/80 text-[10px] text-stone-400 font-medium text-center">
        💡 計算完成後點擊右上方「複製金額」，再切換至記帳頁貼入，即可快速登錄唷！
      </div>
    </div>
  );
}
