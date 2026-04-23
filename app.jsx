/* AlphaTrace — main app shell */
function App() {
  // Restore persistent state from localStorage
  const [screen, setScreen] = React.useState(() => localStorage.getItem('at_screen') || 'home');
  const [letterIdx, setLetterIdx] = React.useState(() => parseInt(localStorage.getItem('at_letter') || '0', 10));
  const [caseMode, setCaseMode] = React.useState(() => localStorage.getItem('at_case') || 'upper');
  const [completed, setCompleted] = React.useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('at_done') || '[]')); } catch { return new Set(); }
  });

  React.useEffect(() => { localStorage.setItem('at_screen', screen); }, [screen]);
  React.useEffect(() => { localStorage.setItem('at_letter', String(letterIdx)); }, [letterIdx]);
  React.useEffect(() => { localStorage.setItem('at_case', caseMode); }, [caseMode]);
  React.useEffect(() => { localStorage.setItem('at_done', JSON.stringify([...completed])); }, [completed]);

  const total = window.GREEK_LETTERS.length;

  function startPlay() {
    // Start from first incomplete letter, or 0
    let next = 0;
    for (let i = 0; i < total; i++) { if (!completed.has(i)) { next = i; break; } }
    if (completed.size === total) next = 0;
    setLetterIdx(next);
    setScreen('trace');
  }

  function handleComplete(idx) {
    const nxt = new Set(completed);
    nxt.add(idx);
    setCompleted(nxt);
    setScreen('reward');
  }

  function nextLetter() {
    const ni = (letterIdx + 1) % total;
    setLetterIdx(ni);
    setScreen('trace');
  }
  function navLetter(dir) {
    const ni = (letterIdx + dir + total) % total;
    setLetterIdx(ni);
  }

  return (
    <>
      <div className="app-bg" />
      {screen === 'home' && (
        <window.Home
          completed={completed}
          onStart={startPlay}
          onOpenAlphabet={() => setScreen('alphabet')}
        />
      )}
      {screen === 'alphabet' && (
        <window.Alphabet
          completed={completed}
          caseMode={caseMode}
          setCaseMode={setCaseMode}
          onPickLetter={(i) => { setLetterIdx(i); setScreen('trace'); }}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'trace' && (
        <window.Trace
          letterIdx={letterIdx}
          caseMode={caseMode}
          setCaseMode={setCaseMode}
          onBack={() => setScreen('alphabet')}
          onComplete={handleComplete}
          onNav={navLetter}
        />
      )}
      {screen === 'reward' && (
        <window.Reward
          letterIdx={letterIdx}
          completed={completed}
          onNext={nextLetter}
          onHome={() => setScreen('home')}
          onAlphabet={() => setScreen('alphabet')}
        />
      )}

      {/* Reset (dev/parent) */}
      {completed.size > 0 && (screen === 'home') && (
        <button
          onClick={() => {
            if (confirm('Επαναφορά όλης της προόδου;')) {
              setCompleted(new Set());
              localStorage.removeItem('at_done');
            }
          }}
          style={{
            position: 'fixed', bottom: 16, right: 16,
            fontSize: 12, color: 'var(--ink-soft)',
            background: 'transparent', padding: '6px 10px',
            opacity: 0.6,
          }}
        >
          Επαναφορά
        </button>
      )}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
