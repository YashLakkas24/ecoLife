import { useState, useRef, useEffect } from "react";
import {
  Play,
  Square,
  MapPin,
  ShieldCheck,
  TriangleAlert,
  PenLine,
} from "lucide-react";
import {
  CATEGORIES,
  DAILY_CAP_PER_CHIP,
  RING_TARGET,
  TRANSPORT_COLOR,
  TRANSPORT_MODES,
  MIN_LOGGABLE_KM,
  trailDistance,
  isRealisticJump,
  startGeoWatch,
  stopGeoWatch,
} from "./habitConfig";

function Ring({ color, fill, size = 38, stroke = 3.5 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#243027"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - fill)}
        style={{
          transition: "stroke-dashoffset 500ms cubic-bezier(.4,0,.2,1)",
        }}
      />
    </svg>
  );
}

function TransportSection({ onLog }) {
  const [mode, setMode] = useState("walk");
  const [status, setStatus] = useState("idle");
  const [points, setPoints] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [manualKm, setManualKm] = useState("");
  const watchIdRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const distanceKm = trailDistance(points);
  const modeConfig = TRANSPORT_MODES[mode];
  const earnedPts = Math.round(distanceKm * modeConfig.ptsPerKm);

  useEffect(
    () => () => {
      stopGeoWatch(watchIdRef.current);
      clearInterval(timerRef.current);
    },
    [],
  );

  const handleStart = () => {
    setPoints([]);
    setElapsed(0);
    startTimeRef.current = Date.now();
    setStatus("tracking");
    timerRef.current = setInterval(
      () => setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000)),
      1000,
    );
    watchIdRef.current = startGeoWatch(
      (pt) =>
        setPoints((prev) => {
          if (prev.length === 0) return [pt];
          const last = prev[prev.length - 1];
          if (!isRealisticJump(last, pt, modeConfig.maxKmh * 1.5)) return prev;
          return [...prev, pt];
        }),
      () => setStatus("denied"),
    );
  };

  const handleStop = () => {
    stopGeoWatch(watchIdRef.current);
    clearInterval(timerRef.current);
    setStatus(distanceKm >= MIN_LOGGABLE_KM ? "done" : "idle");
  };

  const reset = () => {
    setStatus("idle");
    setPoints([]);
    setElapsed(0);
  };

  const confirmLog = () => {
    onLog({
      id: Date.now(),
      catKey: "transport",
      label: `${modeConfig.label} · ${distanceKm.toFixed(2)} km`,
      pts: earnedPts,
      verified: true,
      time: new Date(),
    });
    reset();
  };

  const confirmManualLog = () => {
    const km = parseFloat(manualKm);
    if (!km || km <= 0) return;
    onLog({
      id: Date.now(),
      catKey: "transport",
      label: `${modeConfig.label} · ${km.toFixed(2)} km`,
      pts: Math.round(km * modeConfig.ptsPerKm),
      verified: false,
      time: new Date(),
    });
    setManualKm("");
    setStatus("idle");
  };

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div
      style={{
        background: "#17211B",
        border: "1px solid #243027",
        borderRadius: 16,
        padding: 18,
        marginBottom: 22,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 14,
        }}
      >
        <MapPin size={15} color={TRANSPORT_COLOR} />
        <span
          className="sg"
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: TRANSPORT_COLOR,
          }}
        >
          GPS Transport Tracker
        </span>
      </div>

      {status === "idle" && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {Object.entries(TRANSPORT_MODES).map(([key, m]) => (
              <button
                key={key}
                className={`mode-btn ${mode === key ? "active" : ""}`}
                onClick={() => setMode(key)}
              >
                <m.Icon
                  size={17}
                  color={mode === key ? TRANSPORT_COLOR : "#93A69B"}
                />
                {m.label}
              </button>
            ))}
          </div>
          <button
            className="primary-btn"
            style={{ background: TRANSPORT_COLOR, color: "#0D1310" }}
            onClick={handleStart}
          >
            <Play size={16} /> Start {modeConfig.label.toLowerCase()}
          </button>
        </>
      )}

      {status === "tracking" && (
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
              marginBottom: 10,
            }}
          >
            <span className="live-dot" />
            <span style={{ fontSize: 12, color: "#93A69B" }}>
              Tracking live
            </span>
          </div>
          <div className="mono" style={{ fontSize: 30, fontWeight: 500 }}>
            {mm}:{ss}
          </div>
          <div
            className="mono"
            style={{ fontSize: 14, color: TRANSPORT_COLOR, marginTop: 4 }}
          >
            {distanceKm.toFixed(2)} km
          </div>
          <button
            className="primary-btn"
            style={{ background: "#2A1A1A", color: "#E88484", marginTop: 14 }}
            onClick={handleStop}
          >
            <Square size={14} /> Stop
          </button>
        </div>
      )}

      {status === "done" && (
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 10,
            }}
          >
            <ShieldCheck size={15} color="#4ADE80" />
            <span style={{ fontSize: 12, color: "#4ADE80", fontWeight: 600 }}>
              GPS-verified
            </span>
          </div>
          <div
            style={{
              background: "#0D1310",
              borderRadius: 12,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <div className="mono" style={{ fontSize: 19 }}>
              {distanceKm.toFixed(2)} km
            </div>
            <div style={{ fontSize: 12, color: "#93A69B", marginTop: 2 }}>
              {modeConfig.label} · +{earnedPts} pts
            </div>
          </div>
          <button
            className="primary-btn"
            style={{ background: "#4ADE80", color: "#0D1310" }}
            onClick={confirmLog}
          >
            Log this session
          </button>
        </div>
      )}

      {status === "denied" && (
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 10,
            }}
          >
            <TriangleAlert size={15} color="#E8A33D" />
            <span style={{ fontSize: 12, color: "#E8A33D" }}>
              Location denied — log manually
            </span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="number"
              placeholder="Distance in km"
              value={manualKm}
              onChange={(e) => setManualKm(e.target.value)}
              style={{
                flex: 1,
                background: "#0D1310",
                border: "1px solid #243027",
                borderRadius: 10,
                padding: "10px 12px",
                color: "#EAF2EC",
                fontSize: 13,
              }}
            />
            <button
              className="primary-btn"
              style={{
                width: "auto",
                padding: "10px 16px",
                background: "#243027",
                color: "#EAF2EC",
              }}
              onClick={confirmManualLog}
            >
              <PenLine size={14} /> Log
            </button>
          </div>
          <div style={{ fontSize: 11, color: "#5A6B60", marginTop: 6 }}>
            Manual entries are marked self-reported, not GPS-verified.
          </div>
        </div>
      )}
    </div>
  );
}

export default function HabitLogger() {
  const [entries, setEntries] = useState([]);
  const [pulse, setPulse] = useState(null);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const totalPts = entries.reduce((s, e) => s + e.pts, 0);
  const countFor = (catKey) =>
    entries.filter((e) => e.catKey === catKey).length;
  const countForChip = (catKey, label) =>
    entries.filter((e) => e.catKey === catKey && e.label === label).length;

  const logEntry = (entry) => {
    setEntries((prev) => [entry, ...prev]);
    setPulse(entry.catKey);
    setTimeout(() => setPulse(null), 400);
  };

  const logChip = (catKey, chip) => {
    if (countForChip(catKey, chip.label) >= DAILY_CAP_PER_CHIP) return;
    logEntry({
      id: Date.now(),
      catKey,
      label: chip.label,
      pts: chip.pts,
      verified: false,
      time: new Date(),
    });
  };

  const ringCategories = {
    transport: { color: TRANSPORT_COLOR },
    ...CATEGORIES,
  };

  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        background: "#0D1310",
        color: "#EAF2EC",
        minHeight: "100%",
        padding: "28px 20px",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');
        .sg { font-family: 'Space Grotesk', sans-serif; }
        .mono { font-family: 'IBM Plex Mono', monospace; }
        .chip-btn { display: flex; align-items: center; gap: 8px; background: #17211B; border: 1px solid #243027;
          border-radius: 12px; padding: 10px 12px; color: #EAF2EC; font-size: 13px; font-weight: 500;
          cursor: pointer; transition: all 150ms ease; text-align: left; }
        .chip-btn:hover { border-color: var(--cat-color); background: #1B2620; transform: translateY(-1px); }
        .chip-btn:active { transform: scale(0.97); }
        .chip-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }
        .chip-count { margin-left: auto; font-size: 11px; font-family: 'IBM Plex Mono', monospace;
          background: #0D1310; padding: 2px 6px; border-radius: 6px; color: var(--cat-color); }
        .mode-btn { display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1;
          background: #0D1310; border: 1px solid #243027; border-radius: 12px; padding: 10px 6px;
          color: #93A69B; font-size: 11px; cursor: pointer; transition: all 150ms ease; }
        .mode-btn.active { border-color: ${TRANSPORT_COLOR}; color: #EAF2EC; background: #16202B; }
        .primary-btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%;
          padding: 13px; border-radius: 12px; border: none; font-weight: 600; font-size: 14px;
          cursor: pointer; transition: transform 150ms ease; }
        .primary-btn:active { transform: scale(0.98); }
        .pulse { animation: pulseRing 400ms ease; }
        @keyframes pulseRing { 0% { transform: scale(1); } 40% { transform: scale(1.12); } 100% { transform: scale(1); } }
        @keyframes livePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
        .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #4ADE80; animation: livePulse 1.4s ease infinite; }
        .fade-in { animation: fadeIn 300ms ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            className="sg"
            style={{
              fontSize: 22,
              fontWeight: 700,
              margin: 0,
              letterSpacing: "-0.02em",
            }}
          >
            Habit Log
          </h1>
          <p style={{ fontSize: 13, color: "#93A69B", margin: "4px 0 0" }}>
            {today}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", gap: 6 }}>
            {Object.entries(ringCategories).map(([key, cat]) => {
              const fill = Math.min(countFor(key) / RING_TARGET, 1);
              return (
                <div
                  key={key}
                  className={pulse === key ? "pulse" : ""}
                  title={cat.label || key}
                >
                  <Ring color={cat.color} fill={fill} />
                </div>
              );
            })}
          </div>
          <div
            style={{
              textAlign: "right",
              borderLeft: "1px solid #243027",
              paddingLeft: 14,
            }}
          >
            <div
              className="mono"
              style={{ fontSize: 20, fontWeight: 500, color: "#4ADE80" }}
            >
              {totalPts}
            </div>
            <div
              style={{
                fontSize: 10,
                color: "#93A69B",
                letterSpacing: "0.04em",
              }}
            >
              PTS TODAY
            </div>
          </div>
        </div>
      </div>

      <TransportSection onLog={logEntry} />

      {Object.entries(CATEGORIES).map(([key, cat]) => (
        <div key={key} style={{ marginBottom: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 10,
            }}
          >
            <cat.Icon size={15} color={cat.color} />
            <span
              className="sg"
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: cat.color,
              }}
            >
              {cat.label}
            </span>
            <span style={{ fontSize: 10, color: "#5A6B60" }}>
              self-reported · max {DAILY_CAP_PER_CHIP}/day
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 8,
            }}
          >
            {cat.chips.map((chip) => {
              const n = countForChip(key, chip.label);
              const capped = n >= DAILY_CAP_PER_CHIP;
              return (
                <button
                  key={chip.label}
                  className="chip-btn"
                  style={{ "--cat-color": cat.color }}
                  disabled={capped}
                  onClick={() => logChip(key, chip)}
                >
                  <chip.Icon size={16} color={cat.color} />
                  <span>{chip.label}</span>
                  {n > 0 && <span className="chip-count">×{n}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div
        style={{
          marginTop: 24,
          borderTop: "1px solid #1B2620",
          paddingTop: 16,
        }}
      >
        <span
          className="sg"
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "#93A69B",
          }}
        >
          Today's activity
        </span>
        {entries.length === 0 ? (
          <p style={{ fontSize: 13, color: "#5A6B60", marginTop: 10 }}>
            Nothing logged yet — start a transport session or tap a chip above.
          </p>
        ) : (
          <div
            style={{
              marginTop: 10,
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            {entries.slice(0, 8).map((e) => (
              <div
                key={e.id}
                className="fade-in"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  padding: "6px 0",
                }}
              >
                {e.verified ? (
                  <ShieldCheck size={13} color="#4ADE80" />
                ) : (
                  <PenLine size={13} color="#5A6B60" />
                )}
                <span style={{ flex: 1 }}>{e.label}</span>
                <span
                  className="mono"
                  style={{ fontSize: 11, color: "#5A6B60" }}
                >
                  {e.time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span
                  className="mono"
                  style={{ fontSize: 12, color: "#4ADE80" }}
                >
                  +{e.pts}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
