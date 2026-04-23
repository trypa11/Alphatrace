/* Reward screen — confetti, sticker, newly unlocked animal */
function Reward({ letterIdx, completed, onNext, onHome, onAlphabet }) {
  const letter = window.GREEK_LETTERS[letterIdx];
  const total = window.GREEK_LETTERS.length;
  const done = completed.size;

  React.useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(`Μπράβο! ${letter.word}`);
      u.lang = 'el-GR';
      u.rate = 0.9;
      u.pitch = 1.2;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }, [letterIdx]);

  const pct = Math.round((done / total) * 100);

  return (
    <div className="reward">
      <window.Confetti active={true} count={80} />

      <window.Mascot size={150} mood="cheer" />

      <h1 className="reward-title">
        Μπράβο! <em>Τα κατάφερες!</em>
      </h1>

      <div className="reward-card">
        <div className="sticker">{letter.emoji}</div>
        <div className="won">Νέο αντικείμενο ξεκλειδώθηκε!</div>
        <div className="won-name">{letter.word}</div>

      </div>

      <div className="menagerie">
        <div className="menagerie-title">Your Menagerie · {done}/{total} ({pct}%)</div>
        {window.GREEK_LETTERS.map((l, i) => (
          <div
            key={i}
            className={'menagerie-slot ' + (completed.has(i) ? (i === letterIdx ? 'new' : '') : 'empty')}
            title={l.wordEn}
          >
            {l.emoji}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-ghost" onClick={onAlphabet}>🔤 Όλα τα γράμματα</button>
        <button className="btn" onClick={onNext}>Επόμενο γράμμα →</button>
      </div>

      {done === total && (
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--yellow), var(--orange))', color: 'white', textAlign: 'center', marginTop: 12 }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>🏆 Χάραξες ολόκληρο το αλφάβητο!</div>
        </div>
      )}
    </div>
  );
}

window.Reward = Reward;
