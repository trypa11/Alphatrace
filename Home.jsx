/* Home screen — title, mascot, Play button, progress */
function Home({ completed, onStart, onOpenAlphabet }) {
  const total = window.GREEK_LETTERS.length;
  const done = completed.size;
  return (
    <div className="home">
      <div className="home-float" style={{ top: '12%', left: '10%' }}>⭐</div>
      <div className="home-float" style={{ top: '18%', right: '12%', animationDelay: '1s' }}>🦋</div>
      <div className="home-float" style={{ bottom: '16%', left: '14%', animationDelay: '2s' }}>🐬</div>
      <div className="home-float" style={{ bottom: '22%', right: '10%', animationDelay: '0.5s' }}>☀️</div>

      <div style={{ position: 'relative' }}>
        <window.Mascot size={200} mood="happy" />
        <div className="mascot-bubble" style={{ top: 10, left: '100%', marginLeft: 12 }}>
          Γεια! Ας αρχίσουμε!
        </div>
      </div>

      <h1 className="home-title">
        <span className="a">Αλφαβητο</span><span className="o">Δρομίες</span>
      </h1>
      <p className="home-subtitle">
        Χάραξε το ελληνικό αλφάβητο, μάζεψε ζωάκια και μάθε μια λέξη για κάθε γράμμα!
      </p>

      <button className="btn btn-lg" onClick={onStart} aria-label="Παίξε">
        ▶ Παίξε
      </button>

      <button className="btn btn-ghost btn-sm" onClick={onOpenAlphabet}>
        Ή διάλεξε γράμμα →
      </button>

      {done > 0 && (
        <div className="menagerie" style={{ marginTop: 8 }}>
          <div className="menagerie-title">Ζωολογικός σου κήπος · {done}/{total}</div>
          {window.GREEK_LETTERS.map((l, i) => (
            <div
              key={i}
              className={'menagerie-slot ' + (completed.has(i) ? '' : 'empty')}
              title={l.wordEn}
            >
              {l.emoji}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

window.Home = Home;
