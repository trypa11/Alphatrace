/* Alphabet grid picker */
function Alphabet({ completed, caseMode, setCaseMode, onPickLetter, onBack }) {
  const letters = window.GREEK_LETTERS;
  const total = letters.length;
  const done = completed.size;
  const pct = Math.round((done / total) * 100);

  return (
    <div className="alphabet">
      <div className="alphabet-header">
        <button className="header-back" onClick={onBack}>
          <span className="arrow">←</span> Αρχική
        </button>
        <div className="alphabet-progress">
          <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>
          <div className="progress-count">{done}/{total}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
        <h2 className="alphabet-title">Διάλεξε γράμμα για χάραξη</h2>
        <div className="case-toggle" role="tablist">
          <button className={caseMode === 'upper' ? 'active' : ''} onClick={() => setCaseMode('upper')}>ΑΒΓ</button>
          <button className={caseMode === 'lower' ? 'active' : ''} onClick={() => setCaseMode('lower')}>αβγ</button>
        </div>
      </div>

      <div className="letter-grid">
        {letters.map((l, i) => (
          <button
            key={i}
            className={'letter-tile ' + (completed.has(i) ? 'completed' : '')}
            onClick={() => onPickLetter(i)}
            aria-label={`${l.name} — ${l.wordEn}`}
          >
            {completed.has(i) && <div className="lt-check">✓</div>}
            <div className="lt-char">{caseMode === 'upper' ? l.upper : l.lower}</div>
            <div className="lt-name">{l.name}</div>
            <div className="lt-emoji">{l.emoji}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

window.Alphabet = Alphabet;
