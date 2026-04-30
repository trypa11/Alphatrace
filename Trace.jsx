/* Trace screen — stroke-guided, validated, with animated demo */

// --- helpers ---
function densify(path, _unusedSteps = 40) {
  const pts = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [x1,y1] = path[i], [x2,y2] = path[i+1];
    // Generate points evenly by distance so the animation has a constant speed
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const segSteps = Math.max(1, Math.round(dist * 1.5));
    for (let t = 0; t <= segSteps; t++) {
      const f = t / segSteps;
      pts.push([x1+(x2-x1)*f, y1+(y2-y1)*f]);
    }
  }
  return pts;
}

function toCanvas(nx, ny, rect) {
  if (!rect || !rect.width) return { x: 0, y: 0 };
  // Keep a 1:1 aspect ratio centered in the canvas to prevent stretched paths
  const size = Math.min(rect.width, rect.height);
  const offsetX = (rect.width - size) / 2;
  const offsetY = (rect.height - size) / 2;
  return { 
    x: offsetX + (nx / 100) * size, 
    y: offsetY + (ny / 100) * size 
  };
}

function nearestDist(px, py, densePts, rect) {
  let min = Infinity;
  for (const [nx,ny] of densePts) {
    const cp = toCanvas(nx, ny, rect);
    const d = Math.hypot(px - cp.x, py - cp.y);
    if (d < min) min = d;
  }
  return min;
}

// --- component ---
function Trace({ letterIdx, caseMode, setCaseMode, onBack, onComplete, onNav }) {
  const letter = window.GREEK_LETTERS[letterIdx];
  const strokeData = window.LETTER_STROKES[caseMode][letterIdx];
  const strokes = strokeData.strokes;

  const canvasRef     = React.useRef(null); // user drawing
  const guideRef      = React.useRef(null); // animated demo overlay
  const wrapRef       = React.useRef(null);
  const animRef       = React.useRef(null); // rAF id
  const drawRef       = React.useRef({ down:false, last:null });

  const [currentStroke, setCurrentStroke] = React.useState(0);
  const [strokesDone, setStrokesDone]     = React.useState(new Set());
  const [isAnimating, setIsAnimating]     = React.useState(false);
  const [errCount, setErrCount]           = React.useState(0);
  const [canFinish, setCanFinish]         = React.useState(false);
  const [canvasRect, setCanvasRect]       = React.useState({ width: 0, height: 0 });
  const tapRef                            = React.useRef({ isTap: false, start: null });
  const trackRef                          = React.useRef(null); // persistent dotted guide track
  const [isOffTrack, setIsOffTrack]       = React.useState(false);
  const offTrackTimerRef                  = React.useRef(null);

  // All valid points for ALL strokes combined (for basic check)
  const allDensePtsRef = React.useRef([]);

  React.useEffect(() => {
    allDensePtsRef.current = strokes.flatMap(s => densify(s.path, 60));
    resetAll();
    const t = setTimeout(() => speak(letter.name), 400);
    return () => {
      clearTimeout(t);
      cancelAnim();
      if (offTrackTimerRef.current) clearTimeout(offTrackTimerRef.current);
    };
  }, [letterIdx, caseMode]);

  React.useEffect(() => {
    const h = () => { resizeCanvas(); resetAll(); };
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  function resetAll() {
    cancelAnim();
    resizeCanvas();
    clearLayer(canvasRef);
    clearLayer(guideRef);
    setCurrentStroke(0);
    setStrokesDone(new Set());
    setErrCount(0);
    setCanFinish(false);
    drawRef.current = { down:false, last:null };
  }

  function resizeCanvas() {
    const w = wrapRef.current;
    if (!w) return;
    const r = w.getBoundingClientRect();
    for (const ref of [trackRef, canvasRef, guideRef]) {
      const dpr = window.devicePixelRatio || 1;
      const c = ref.current;
      if (!c) continue;
      c.width = r.width*dpr; c.height = r.height*dpr;
      c.style.width = r.width+'px'; c.style.height = r.height+'px';
      const ctx = c.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    }
    setCanvasRect(prev => (prev.width === r.width && prev.height === r.height) ? prev : { width: r.width, height: r.height });
  }

  function clearLayer(ref) {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0,0,c.width,c.height);
  }

  // Draw the persistent dotted guide track showing all stroke paths,
  // numbered start-dots, and directional arrows so kids know where to trace.
  function drawTrackLayer() {
    const c = trackRef.current;
    if (!c || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, rect.width, rect.height);

    const lineW = sw();

    strokes.forEach((s, si) => {
      const isDone = strokesDone.has(si);
      const isCurrent = si === currentStroke && !isDone;
      const pts = densify(s.path, 40);

      const trackColor = isDone
        ? 'rgba(127,194,155,0.45)'
        : isCurrent
          ? 'rgba(88,180,209,0.65)'
          : 'rgba(180,185,210,0.4)';

      // Dashed guide path
      ctx.save();
      ctx.strokeStyle = trackColor;
      ctx.lineWidth = lineW * 1.05;
      ctx.setLineDash([lineW * 0.55, lineW * 0.55]);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(([nx, ny], i) => {
        const { x, y } = toCanvas(nx, ny, rect);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // Directional arrow at ~30% along the path
      if (!isDone && pts.length >= 4) {
        const aIdx = Math.max(1, Math.floor(pts.length * 0.3));
        const p0 = toCanvas(pts[aIdx - 1][0], pts[aIdx - 1][1], rect);
        const p1 = toCanvas(pts[aIdx][0], pts[aIdx][1], rect);
        const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        const asize = lineW * 0.65;

        ctx.save();
        ctx.fillStyle = isCurrent ? 'rgba(88,180,209,0.85)' : 'rgba(180,185,210,0.65)';
        ctx.translate(p1.x, p1.y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(asize, 0);
        ctx.lineTo(-asize * 0.7, -asize * 0.6);
        ctx.lineTo(-asize * 0.3, 0);
        ctx.lineTo(-asize * 0.7, asize * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Numbered circle at the stroke start point
      const { x: sx, y: sy } = toCanvas(s.path[0][0], s.path[0][1], rect);
      const dotR = lineW * 0.65;
      ctx.fillStyle = isDone
        ? 'rgba(127,194,155,0.85)'
        : isCurrent
          ? 'rgba(88,180,209,0.9)'
          : 'rgba(180,185,210,0.75)';
      ctx.beginPath();
      ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.max(10, Math.round(dotR))}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isDone ? '✓' : String(si + 1), sx, sy);
    });
  }

  // Redraw the guide track whenever stroke state or canvas size changes
  React.useEffect(() => {
    if (canvasRect.width > 0) drawTrackLayer();
  }, [strokesDone, currentStroke, canvasRect]);

  function getPos(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX-rect.left, y: t.clientY-rect.top };
  }

  function sw() {
    return Math.max(16, Math.min(36, (wrapRef.current?.getBoundingClientRect().width||400)*0.038));
  }

  // ── Drawing handlers ──
  function startStroke(e) {
    e.preventDefault();
    if (isAnimating) return;
    drawRef.current.down = true;
    const p = getPos(e);
    drawRef.current.last = p;
    tapRef.current = { isTap: true, start: p };
    if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId);
  }

  function moveStroke(e) {
    if (!drawRef.current.down || isAnimating) return;
    e.preventDefault();
    const p = getPos(e);
    const last = drawRef.current.last;
    if (!last) return;

    if (tapRef.current.isTap && Math.hypot(p.x - tapRef.current.start.x, p.y - tapRef.current.start.y) > 8) {
      tapRef.current.isTap = false;
    }
    if (tapRef.current.isTap) return;

    const rect = wrapRef.current.getBoundingClientRect();
    const size = Math.min(rect.width, rect.height);
    const threshold = size * 0.10; // 10% tolerance — keeps strokes within letter shape
    const dist = nearestDist(p.x, p.y, allDensePtsRef.current, rect);
    const valid = dist < threshold;

    if (!valid) {
      setErrCount(n => n + 1);
      // Brief visual flash to signal the child is off the path
      setIsOffTrack(true);
      if (offTrackTimerRef.current) clearTimeout(offTrackTimerRef.current);
      offTrackTimerRef.current = setTimeout(() => setIsOffTrack(false), 320);
      return;
    }

    const ctx = canvasRef.current.getContext('2d');
    ctx.strokeStyle = '#FF8A5B';
    ctx.lineWidth = sw();
    ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();

    // check if current stroke is covered enough
    checkStrokeCoverage(p, rect);

    drawRef.current.last = p;
  }

  function endStroke() {
    if (!drawRef.current.down) return;
    drawRef.current.down = false;
    drawRef.current.last = null;
    if (tapRef.current.isTap && startPt && canvasRect.width > 0) {
      const scp = toCanvas(startPt[0], startPt[1], canvasRect);
      // Trigger the play guide if they intuitively tapped directly on the Owl!
      if (Math.hypot(tapRef.current.start.x - scp.x, tapRef.current.start.y - scp.y) < 50) {
        playNextStrokeGuide();
      }
    }
  }

  // ── Coverage check ──
  const hitPtsRef = React.useRef(new Map()); // strokeIdx → Set of hitPtIndices

  function checkStrokeCoverage(p, rect) {
    const size = Math.min(rect.width, rect.height);
    // Check each incomplete stroke
    strokes.forEach((s, si) => {
      if (strokesDone.has(si)) return;
      const dense = densify(s.path, 50);
      if (!hitPtsRef.current.has(si)) hitPtsRef.current.set(si, new Set());
      const hits = hitPtsRef.current.get(si);
      dense.forEach((np, ni) => {
        const cp = toCanvas(np[0], np[1], rect);
        if (Math.hypot(p.x-cp.x, p.y-cp.y) < size * 0.12) hits.add(ni);
      });
      const coverage = hits.size / dense.length;
      if (coverage > 0.55) {
        setStrokesDone(prev => {
          const nxt = new Set(prev);
          nxt.add(si);
          // advance hint to next incomplete stroke
          const nextInc = strokes.findIndex((_, i) => !nxt.has(i));
          if (nextInc === -1) {
            setCanFinish(true);
          } else {
            setCurrentStroke(nextInc);
          }
          return nxt;
        });
      }
    });
  }

  // ── Animated Guide ──
  function cancelAnim() {
    if (animRef.current) { cancelAnimationFrame(animRef.current); animRef.current = null; }
  }

  function playFullGuide() {
    if (isAnimating) return;
    setIsAnimating(true);
    clearLayer(guideRef);

    const rect = wrapRef.current.getBoundingClientRect();
    const ctx = guideRef.current.getContext('2d');
    const allSegs = strokes.map(s => densify(s.path, 60));
    let sIdx = 0, pIdx = 0;
    const speed = 3; // points per frame

    // draw completed strokes immediately
    function drawGhost() {
      ctx.clearRect(0, 0, rect.width, rect.height);
      // ghost of all strokes
      allSegs.forEach((pts, si) => {
        if (si >= sIdx) return;
        ctx.strokeStyle = 'rgba(88,180,209,0.55)';
        ctx.lineWidth = sw() * 1.1;
        ctx.beginPath();
        pts.forEach((np,i) => {
          const {x,y} = toCanvas(np[0],np[1],rect);
          i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
        });
        ctx.stroke();
      });
    }

    function step() {
      if (sIdx >= allSegs.length) {
        setTimeout(() => { clearLayer(guideRef); setIsAnimating(false); }, 600);
        return;
      }
      drawGhost();
      const seg = allSegs[sIdx];
      const end = Math.min(pIdx + speed, seg.length - 1);

      // draw current stroke so far
      ctx.strokeStyle = 'rgba(255,138,91,0.85)';
      ctx.lineWidth = sw() * 1.15;
      ctx.beginPath();
      for (let i = 0; i <= end; i++) {
        const {x,y} = toCanvas(seg[i][0], seg[i][1], rect);
        i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
      }
      ctx.stroke();

      // Moving dot
      const {x,y} = toCanvas(seg[end][0], seg[end][1], rect);
      ctx.fillStyle = '#FFC947';
      ctx.beginPath(); ctx.arc(x,y, sw()*0.7, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Stroke number badge
      ctx.fillStyle = '#2B2D42';
      ctx.font = `bold ${Math.max(14,sw()*0.7)}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${sIdx+1}/${allSegs.length}`, rect.width - 24, 32);

      pIdx += speed;
      if (pIdx >= seg.length) { sIdx++; pIdx = 0; }
      animRef.current = requestAnimationFrame(step);
    }
    animRef.current = requestAnimationFrame(step);
  }

  function playNextStrokeGuide() {
    if (isAnimating || currentStroke >= strokes.length) return;
    setIsAnimating(true);
    clearLayer(guideRef);

    const rect = wrapRef.current.getBoundingClientRect();
    const ctx = guideRef.current.getContext('2d');
    const seg = densify(strokes[currentStroke].path, 60);
    let pIdx = 0;
    const speed = 3;

    function step() {
      if (pIdx >= seg.length) {
        setTimeout(() => { clearLayer(guideRef); setIsAnimating(false); }, 600);
        return;
      }
      ctx.clearRect(0, 0, rect.width, rect.height);
      const end = Math.min(pIdx + speed, seg.length - 1);

      // draw current stroke so far
      ctx.strokeStyle = 'rgba(255,138,91,0.85)';
      ctx.lineWidth = sw() * 1.15;
      ctx.beginPath();
      for (let i = 0; i <= end; i++) {
        const {x,y} = toCanvas(seg[i][0], seg[i][1], rect);
        i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
      }
      ctx.stroke();

      // Moving dot
      const {x,y} = toCanvas(seg[end][0], seg[end][1], rect);
      ctx.fillStyle = '#FFC947';
      ctx.beginPath(); ctx.arc(x,y, sw()*0.7, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      pIdx += speed;
      animRef.current = requestAnimationFrame(step);
    }
    animRef.current = requestAnimationFrame(step);
  }

  function handleClear() {
    cancelAnim();
    clearLayer(canvasRef);
    clearLayer(guideRef);
    hitPtsRef.current = new Map();
    setCurrentStroke(0);
    setStrokesDone(new Set());
    setErrCount(0);
    setCanFinish(false);
    setIsAnimating(false);
    drawRef.current = { down:false, last:null };
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang='el-GR'; u.rate=0.8; u.pitch=1.1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch(_) {}
  }

  // ── Owl state ──
  const allDone = strokesDone.size === strokes.length;
  const owlMood  = canFinish ? 'cheer' : errCount > 6 ? 'wink' : 'happy';

  const ghostChar = caseMode === 'upper' ? letter.upper : letter.lower;

  // Start-dot for current stroke
  const startPt = !allDone && strokes[currentStroke]
    ? strokes[currentStroke].path[0]
    : null;
  const startCanvasPt = startPt && canvasRect.width ? toCanvas(startPt[0], startPt[1], canvasRect) : null;

  return (
    <div className="trace">
      <div className="trace-header">
        <button className="header-back" onClick={onBack}><span className="arrow">←</span> Γράμματα</button>
        <div className="trace-name">
          <span className="greek">{letter.name}</span>
          <span className="latin">{letter.nameLat}</span>
        </div>
        <div className="case-toggle">
          <button className={caseMode==='upper'?'active':''} onClick={()=>setCaseMode('upper')}>Α</button>
          <button className={caseMode==='lower'?'active':''} onClick={()=>setCaseMode('lower')}>α</button>
        </div>
      </div>

      <div className="trace-actions" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-blue btn-sm" onClick={playFullGuide} disabled={isAnimating}>
          Δείξε το Γράμμα
        </button>
        <button className="btn btn-yellow btn-sm" onClick={playNextStrokeGuide} disabled={isAnimating || allDone}>
          <div style={{ transform: 'translateY(2px)', display: 'inline-block' }}>
            <window.Mascot size={24} mood="happy" />
          </div>
          <span style={{ marginLeft: 4 }}>Βοήθεια</span>
        </button>
      </div>

      <div className="trace-stage">
        <div
          className={'trace-canvas-wrap' + (isOffTrack ? ' off-track' : '')}
          ref={wrapRef}
          onPointerDown={startStroke}
          onPointerMove={moveStroke}
          onPointerUp={endStroke}
          onPointerLeave={endStroke}
          onPointerCancel={endStroke}
        >
          {/* ghost letter */}
          <div className={'ghost-letter '+(caseMode==='lower'?'lowercase':'')}>{ghostChar}</div>

          {/* Mascot Owl as the start dot or cheering when done */}
          {canFinish ? (
            <div style={{ position:'absolute', top: '10%', right: '10%', zIndex: 10, animation: 'pop 0.5s ease-out', pointerEvents:'none' }}>
              <window.Mascot size={80} mood="cheer" />
            </div>
          ) : startCanvasPt && !isAnimating ? (
            <div
              className="start-dot-owl"
              style={{
                position:'absolute',
                left: startCanvasPt.x, 
                top: startCanvasPt.y,
                transform:'translate(-50%,-50%)',
                zIndex:10,
                pointerEvents: 'none',
                background: 'var(--white)',
                borderRadius: '50%',
                padding: '6px',
                boxShadow: '0 4px 12px rgba(43,45,66,0.15), 0 0 0 4px rgba(127,194,155,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'pulse-dot 1.5s ease-in-out infinite',
              }}
            >
              <window.Mascot size={36} mood={owlMood} />
            </div>
          ) : null}

          {/* guide track canvas — persistent dashed paths below user drawing */}
          <canvas
            ref={trackRef}
            className="trace-canvas"
            style={{ zIndex:2, pointerEvents:'none' }}
          />
          {/* user drawing canvas */}
          <canvas
            ref={canvasRef}
            className="trace-canvas"
            style={{ zIndex:3, pointerEvents:'none' }}
          />
          {/* guide animation canvas (on top) */}
          <canvas
            ref={guideRef}
            className="trace-canvas"
            style={{ zIndex:5, pointerEvents:'none' }}
          />
        </div>

        {/* Word card */}
        <div className="trace-wordcard">
          <button className="emoji" onClick={()=>speak(letter.word)} style={{cursor:'pointer',border:'none'}}>
            {letter.emoji}
          </button>
          <div className="wordinfo">
            <div className="greek-word">{letter.word}</div>
          </div>
          <button className="btn-icon" onClick={()=>speak(letter.name+'. '+letter.word)} aria-label="Listen">🔊</button>
        </div>
      </div>

      <div className="trace-actions">
        <button className="btn btn-ghost btn-sm" onClick={handleClear}>↺ Καθαρισμός</button>
        <button className="btn btn-ghost btn-sm" onClick={()=>onNav(-1)}>←</button>
        <button
          className="btn btn-lg"
          onClick={()=>onComplete(letterIdx)}
          disabled={!canFinish && strokesDone.size < Math.max(1, strokes.length - 1)}
          style={{
            background: canFinish ? '#7FC29B' : strokesDone.size > 0 ? '#58B4D1' : '#CCC',
            transform: canFinish ? 'scale(1.06)' : 'none',
            boxShadow: canFinish ? '0 6px 0 rgba(43,45,66,0.2),0 0 0 6px rgba(127,194,155,0.25)' : undefined,
            transition: 'all 0.2s ease',
          }}
        >
          {canFinish ? '✓ Το έκανα!' : strokesDone.size > 0 ? `${strokesDone.size}/${strokes.length} γραμμές` : 'Χάραξε το γράμμα'}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={()=>onNav(1)}>→</button>
      </div>
    </div>
  );
}

window.Trace = Trace;
