import { useState, useEffect, useCallback } from "react";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzqAfsMU7V1LDQrneFeV75oWIN-fZZXnUpBTLcm1isnAUnzPgW8f2r2kXOcRPit__oW8g/exec";

const SHADOW_THEMES = ["Anger / Rage","Fear / Anxiety","Shame / Guilt","Jealousy / Envy","Longing / Desire","Grief / Loss","Powerlessness","Rejection","Perfectionism","Control"];
const ARCHETYPES = ["Shadow","Anima / Animus","Self","Persona","Trickster","Hero","Great Mother"];
const EMOTIONS = ["Joy","Fear","Sadness","Anger","Awe","Shame","Desire","Peace","Confusion","Grief"];

const COLORS = {
  bg: "#f9f5f0",
  dark: "#2c1f14",
  mid: "#4a3728",
  accent: "#c8956b",
  purple: "#8a6a9a",
  muted: "#9a8a7a",
  border: "#e0d0c0",
  card: "#ffffff",
  inputBg: "#faf7f3",
  tagBg: "#f0e8e0",
  shadowAccent: "#c8956b",
  integrationBg: "#f5f0fa",
  integrationBorder: "#d8c8e8",
};

const initialForm = {
  date: new Date().toISOString().split("T")[0],
  sleepQuality: 3,
  dreamTitle: "",
  dreamSummary: "",
  emotions: [],
  shadowThemes: [],
  archetype: "",
  recurringSymbol: "",
  shadowMessage: "",
  toEmbrace: "",
  wakeFeeling: "",
};

// ─── Shared UI ───────────────────────────────────────────────────────────────

function Label({ children }) {
  return (
    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 1.4, color: COLORS.muted, textTransform: "uppercase", marginBottom: 6 }}>
      {children}
    </div>
  );
}

function Hint({ children }) {
  return <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#b8a898", marginBottom: 8, lineHeight: 1.5 }}>{children}</div>;
}

function Field({ label, hint, children, style }) {
  return (
    <div style={{ marginBottom: 20, ...style }}>
      <Label>{label}</Label>
      {hint && <Hint>{hint}</Hint>}
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  background: COLORS.inputBg,
  border: `1.5px solid ${COLORS.border}`,
  borderRadius: 10,
  padding: "10px 14px",
  fontFamily: "'Lora', serif",
  fontSize: 14,
  color: COLORS.mid,
  outline: "none",
  boxSizing: "border-box",
  WebkitAppearance: "none",
};

function Tag({ label, selected, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "6px 14px",
      borderRadius: 20,
      border: selected ? `2px solid ${COLORS.mid}` : `1.5px solid ${COLORS.border}`,
      background: selected ? COLORS.mid : "transparent",
      color: selected ? "#f5e6d3" : COLORS.muted,
      fontSize: 12,
      fontFamily: "'DM Mono', monospace",
      cursor: "pointer",
      transition: "all 0.15s",
      letterSpacing: 0.3,
      whiteSpace: "nowrap",
    }}>
      {label}
    </button>
  );
}

function Chip({ label, color = COLORS.mid }) {
  return (
    <span style={{
      background: color + "18",
      border: `1.5px solid ${color}44`,
      color,
      borderRadius: 20,
      padding: "3px 10px",
      fontSize: 11,
      fontFamily: "'DM Mono', monospace",
    }}>
      {label}
    </span>
  );
}

function Stars({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {[1,2,3,4,5].map(n => (
        <button key={n} onClick={() => onChange(n)} style={{
          background: "none", border: "none", fontSize: 26,
          cursor: "pointer", color: n <= value ? COLORS.accent : COLORS.border,
          padding: 0, lineHeight: 1, transition: "color 0.1s",
        }}>●</button>
      ))}
    </div>
  );
}

function Toast({ message }) {
  return (
    <div style={{
      position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
      background: COLORS.mid, color: "#f5e6d3", padding: "10px 20px",
      borderRadius: 20, fontFamily: "'DM Mono', monospace", fontSize: 12,
      letterSpacing: 0.8, zIndex: 1000, boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
      animation: "fadeIn 0.2s ease",
    }}>
      {message}
    </div>
  );
}

// ─── Log Tab ─────────────────────────────────────────────────────────────────

function LogTab({ onSaved }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggle = (field, value) => {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(value) ? f[field].filter(x => x !== value) : [...f[field], value],
    }));
  };

  const handleSave = async () => {
    if (!form.dreamSummary.trim()) { setError("Dream summary is required."); return; }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        emotions: form.emotions.join(", "),
        shadowThemes: form.shadowThemes.join(", "),
      };
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setForm({ ...initialForm, date: new Date().toISOString().split("T")[0] });
      onSaved();
    } catch (e) {
      setError("Failed to save. Check your connection.");
    }
    setSaving(false);
  };

  return (
    <div style={{ padding: "24px 20px 100px" }}>
      <div style={{ background: "#fff8f2", border: `1.5px solid #e8d5c0`, borderRadius: 12, padding: "14px 16px", marginBottom: 24 }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 1.2, color: COLORS.accent, textTransform: "uppercase", marginBottom: 5 }}>Jung's reminder</div>
        <p style={{ fontFamily: "'Lora', serif", fontStyle: "italic", fontSize: 13, color: "#7a6a5a", margin: 0, lineHeight: 1.7 }}>
          "The dream is a little hidden door in the innermost recesses of the soul." Write immediately — your rational mind will overwrite the unconscious within minutes.
        </p>
      </div>

      <Field label="Date">
        <input type="date" value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          style={{ ...inputStyle, width: "auto" }} />
      </Field>

      <Field label="Sleep Quality" hint="How rested do you feel?">
        <Stars value={form.sleepQuality} onChange={v => setForm(f => ({ ...f, sleepQuality: v }))} />
      </Field>

      <Field label="Dream Title" hint="A short name — even a single word">
        <input type="text" placeholder="e.g. The burning house, The stranger"
          value={form.dreamTitle}
          onChange={e => setForm(f => ({ ...f, dreamTitle: e.target.value }))}
          style={inputStyle} />
      </Field>

      <Field label="Dream Summary *" hint="Raw and uncensored — include feelings, people, setting. Don't analyse yet.">
        <textarea rows={5} placeholder="Write what happened as if telling someone..."
          value={form.dreamSummary}
          onChange={e => setForm(f => ({ ...f, dreamSummary: e.target.value }))}
          style={{ ...inputStyle, resize: "vertical" }} />
      </Field>

      <Field label="Emotions felt in the dream">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {EMOTIONS.map(e => <Tag key={e} label={e} selected={form.emotions.includes(e)} onClick={() => toggle("emotions", e)} />)}
        </div>
      </Field>

      <Field label="Shadow Themes" hint="What uncomfortable qualities appeared? The Shadow is what we reject in ourselves.">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {SHADOW_THEMES.map(e => <Tag key={e} label={e} selected={form.shadowThemes.includes(e)} onClick={() => toggle("shadowThemes", e)} />)}
        </div>
      </Field>

      <Field label="Archetype present" hint="Who or what played a role?">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {ARCHETYPES.map(e => <Tag key={e} label={e} selected={form.archetype === e} onClick={() => setForm(f => ({ ...f, archetype: f.archetype === e ? "" : e }))} />)}
        </div>
      </Field>

      <Field label="Recurring Symbol" hint="Any object, person, or place that felt charged with meaning?">
        <input type="text" placeholder="e.g. a snake, dark forest, childhood home, water..."
          value={form.recurringSymbol}
          onChange={e => setForm(f => ({ ...f, recurringSymbol: e.target.value }))}
          style={inputStyle} />
      </Field>

      <div style={{ background: COLORS.integrationBg, border: `1.5px solid ${COLORS.integrationBorder}`, borderRadius: 12, padding: "18px 16px", marginBottom: 20 }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 1.2, color: COLORS.purple, textTransform: "uppercase", marginBottom: 14 }}>Integration — the point of Jungian work</div>

        <Field label="What is the Shadow trying to tell you?" hint="If this dream were a message from the part of you that you suppress, what would it say?">
          <textarea rows={3} placeholder="e.g. 'You've been ignoring your anger and it's showing up here'..."
            value={form.shadowMessage}
            onChange={e => setForm(f => ({ ...f, shadowMessage: e.target.value }))}
            style={{ ...inputStyle, background: "#fff", resize: "vertical" }} />
        </Field>

        <Field label="What should you embrace or integrate?" hint="Not fix — own. What quality is asking to be accepted?">
          <textarea rows={2} placeholder="e.g. 'The need to say no. The grief I haven't let myself feel.'..."
            value={form.toEmbrace}
            onChange={e => setForm(f => ({ ...f, toEmbrace: e.target.value }))}
            style={{ ...inputStyle, background: "#fff", resize: "vertical" }} />
        </Field>
      </div>

      <Field label="How did you wake up?" hint="One line — the body's response">
        <input type="text" placeholder="e.g. heavy, restless, oddly calm, anxious, clear..."
          value={form.wakeFeeling}
          onChange={e => setForm(f => ({ ...f, wakeFeeling: e.target.value }))}
          style={inputStyle} />
      </Field>

      {error && <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#c0504d", marginBottom: 12 }}>{error}</div>}

      <button onClick={handleSave} disabled={saving} style={{
        width: "100%", padding: "16px",
        background: saving ? COLORS.border : COLORS.mid,
        color: saving ? COLORS.muted : "#f5e6d3",
        border: "none", borderRadius: 12,
        fontFamily: "'DM Mono', monospace", fontSize: 12,
        letterSpacing: 1.5, textTransform: "uppercase",
        cursor: saving ? "not-allowed" : "pointer",
        transition: "all 0.2s",
      }}>
        {saving ? "Saving to Sheets..." : "Save Dream"}
      </button>
    </div>
  );
}

// ─── Entries Tab ──────────────────────────────────────────────────────────────

function EntryCard({ entry }) {
  const [open, setOpen] = useState(false);
  const emotions = entry.Emotions ? entry.Emotions.split(", ").filter(Boolean) : [];
  const shadows = entry.ShadowThemes ? entry.ShadowThemes.split(", ").filter(Boolean) : [];

  return (
    <div onClick={() => setOpen(!open)} style={{
      background: COLORS.card,
      borderRadius: 12,
      padding: "16px 18px",
      marginBottom: 10,
      cursor: "pointer",
      border: `1.5px solid ${COLORS.border}`,
      boxShadow: "0 2px 8px rgba(44,31,20,0.05)",
      transition: "box-shadow 0.15s",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 16, color: COLORS.mid, marginBottom: 4 }}>
            {entry.DreamTitle || "Untitled Dream"}
          </div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: COLORS.muted, letterSpacing: 0.5 }}>
            {entry.Date} · {"●".repeat(Number(entry.SleepQuality) || 0)}{"○".repeat(5 - (Number(entry.SleepQuality) || 0))}
          </div>
        </div>
        <span style={{ color: COLORS.muted, fontSize: 14, marginLeft: 12 }}>{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${COLORS.border}`, paddingTop: 14 }}>
          {entry.DreamSummary && (
            <div style={{ marginBottom: 12 }}>
              <Label>Dream</Label>
              <p style={{ fontFamily: "'Lora', serif", fontSize: 13, color: "#5a4a3a", lineHeight: 1.7, margin: 0 }}>{entry.DreamSummary}</p>
            </div>
          )}
          {emotions.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <Label>Emotions</Label>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{emotions.map(e => <Chip key={e} label={e} />)}</div>
            </div>
          )}
          {shadows.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <Label>Shadow Themes</Label>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{shadows.map(e => <Chip key={e} label={e} color={COLORS.accent} />)}</div>
            </div>
          )}
          {entry.Archetype && <InfoRow label="Archetype" value={entry.Archetype} />}
          {entry.RecurringSymbol && <InfoRow label="Symbol" value={entry.RecurringSymbol} />}
          {entry.ShadowMessage && <InfoRow label="Shadow Message" value={entry.ShadowMessage} />}
          {entry.ToEmbrace && <InfoRow label="To Embrace" value={entry.ToEmbrace} />}
          {entry.WakeFeeling && <InfoRow label="Wake Feeling" value={entry.WakeFeeling} />}
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <Label>{label}</Label>
      <p style={{ fontFamily: "'Lora', serif", fontSize: 13, color: "#5a4a3a", margin: 0, lineHeight: 1.6 }}>{value}</p>
    </div>
  );
}

function EntriesTab({ entries, loading }) {
  if (loading) return (
    <div style={{ textAlign: "center", padding: 60, color: COLORS.muted }}>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: 1 }}>Loading entries...</div>
    </div>
  );
  if (entries.length === 0) return (
    <div style={{ textAlign: "center", padding: 60, color: COLORS.muted }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>☽</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>No entries yet.</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#b0a090", marginTop: 6 }}>Log your first dream.</div>
    </div>
  );
  return (
    <div style={{ padding: "20px 20px 100px" }}>
      {entries.map((e, i) => <EntryCard key={i} entry={e} />)}
    </div>
  );
}

// ─── Insights Tab ─────────────────────────────────────────────────────────────

function InsightCard({ title, color, children, wide }) {
  return (
    <div style={{
      gridColumn: wide ? "1 / -1" : undefined,
      background: COLORS.card,
      borderRadius: 12,
      padding: "16px 18px",
      border: `1.5px solid ${color}33`,
      boxShadow: `0 2px 12px ${color}11`,
    }}>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 1.2, color, textTransform: "uppercase", marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}

function InsightsTab({ entries }) {
  if (entries.length < 2) return (
    <div style={{ textAlign: "center", padding: 60, color: COLORS.muted }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>◎</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>Add at least 2 entries</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#b0a090", marginTop: 6 }}>Patterns emerge over time.</div>
    </div>
  );

  const count = (field) => {
    const map = {};
    entries.forEach(e => {
      const val = e[field] || "";
      val.split(", ").filter(Boolean).forEach(v => { map[v] = (map[v] || 0) + 1; });
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };

  const topShadow = count("ShadowThemes").slice(0, 4);
  const topEmotions = count("Emotions").slice(0, 4);
  const topArch = count("Archetype")[0];
  const avgQ = (entries.reduce((s, e) => s + (Number(e.SleepQuality) || 0), 0) / entries.length).toFixed(1);
  const symbols = entries.map(e => e.RecurringSymbol).filter(Boolean);
  const toEmbrace = entries.map(e => e.ToEmbrace).filter(Boolean);

  return (
    <div style={{ padding: "20px 20px 100px" }}>
      <div style={{ background: "#fff8f2", border: `1.5px solid #e8d5c0`, borderRadius: 12, padding: "14px 16px", marginBottom: 20 }}>
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: COLORS.accent, letterSpacing: 1.2, textTransform: "uppercase", margin: "0 0 5px" }}>How to read this</p>
        <p style={{ fontFamily: "'Lora', serif", fontSize: 12, color: "#7a6a5a", margin: 0, lineHeight: 1.7 }}>
          A Shadow theme appearing repeatedly is something your unconscious is consistently working on — not to fix, but to own and integrate.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <InsightCard title="Shadow calling out" color={COLORS.accent}>
          {topShadow.length ? topShadow.map(([t, n]) => (
            <div key={t} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, alignItems: "center" }}>
              <span style={{ fontFamily: "'Lora', serif", fontSize: 12, color: "#5a4a3a", flex: 1, marginRight: 8 }}>{t}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: COLORS.accent }}>×{n}</span>
            </div>
          )) : <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#ccc" }}>—</span>}
        </InsightCard>

        <InsightCard title="Dominant emotions" color={COLORS.purple}>
          {topEmotions.length ? topEmotions.map(([t, n]) => (
            <div key={t} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontFamily: "'Lora', serif", fontSize: 12, color: "#5a4a3a" }}>{t}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: COLORS.purple }}>×{n}</span>
            </div>
          )) : <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#ccc" }}>—</span>}
        </InsightCard>

        <InsightCard title="Active archetype" color="#4a8a6a">
          {topArch
            ? <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: "#3a6a4a", margin: 0 }}>{topArch[0]}<br /><span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#6aaa8a" }}>×{topArch[1]} appearances</span></p>
            : <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#ccc" }}>—</span>}
        </InsightCard>

        <InsightCard title="Sleep quality" color="#6a7a9a">
          <div style={{ textAlign: "center", paddingTop: 4 }}>
            <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 40, color: "#6a7a9a", lineHeight: 1 }}>{avgQ}</div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: COLORS.muted, letterSpacing: 1, marginTop: 6 }}>AVG / 5 · {entries.length} ENTRIES</div>
          </div>
        </InsightCard>

        {symbols.length > 0 && (
          <InsightCard title="Recurring symbols" color="#9a6a4a" wide>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[...new Set(symbols)].map((s, i) => <Chip key={i} label={s} color="#9a6a4a" />)}
            </div>
          </InsightCard>
        )}

        {toEmbrace.length > 0 && (
          <InsightCard title="Things to embrace" color={COLORS.purple} wide>
            {toEmbrace.slice(-3).map((t, i) => (
              <p key={i} style={{ fontFamily: "'Lora', serif", fontStyle: "italic", fontSize: 13, color: "#5a4a5a", margin: "0 0 8px", lineHeight: 1.6 }}>"{t}"</p>
            ))}
          </InsightCard>
        )}
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("log");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(SCRIPT_URL + "?action=get");
      const data = await res.json();
      if (data.success) setEntries(data.entries.reverse());
    } catch (e) {
      console.error("Fetch error", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchEntries();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, [fetchEntries]);

  const handleSaved = () => {
    setToast("Dream saved ✓");
    setTimeout(() => setToast(""), 2500);
    setTab("entries");
    fetchEntries();
  };

  const tabs = [
    { key: "log", icon: "✦", label: "Log" },
    { key: "entries", icon: "☽", label: "Entries" },
    { key: "insights", icon: "◎", label: "Insights" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, maxWidth: 480, margin: "0 auto", position: "relative" }}>
      {/* Header */}
      <div style={{
        background: COLORS.dark,
        padding: "env(safe-area-inset-top, 20px) 24px 20px",
        paddingTop: "max(env(safe-area-inset-top), 20px)",
      }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 2.5, color: COLORS.accent, textTransform: "uppercase", marginBottom: 6 }}>
          Jungian Dream Journal
        </div>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: "#f5e6d3", fontWeight: 400, margin: 0 }}>
          The Unconscious speaks
        </h1>
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#6a5a4a", marginTop: 6 }}>
          {entries.length} {entries.length === 1 ? "entry" : "entries"} · synced to Sheets
        </p>
      </div>

      {/* Content */}
      <div style={{ paddingBottom: 80 }}>
        {tab === "log" && <LogTab onSaved={handleSaved} />}
        {tab === "entries" && <EntriesTab entries={entries} loading={loading} />}
        {tab === "insights" && <InsightsTab entries={entries} />}
      </div>

      {/* Bottom Nav */}
      <div style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: 480,
        background: COLORS.dark,
        borderTop: `1px solid #3a2a1a`,
        display: "flex",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}>
        {tabs.map(({ key, icon, label }) => (
          <button key={key} onClick={() => { setTab(key); if (key === "entries") fetchEntries(); }} style={{
            flex: 1,
            background: "none",
            border: "none",
            padding: "14px 8px",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            opacity: tab === key ? 1 : 0.4,
            transition: "opacity 0.15s",
          }}>
            <span style={{ fontSize: 18, color: tab === key ? COLORS.accent : "#f5e6d3" }}>{icon}</span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 1, color: tab === key ? COLORS.accent : "#f5e6d3", textTransform: "uppercase" }}>{label}</span>
          </button>
        ))}
      </div>

      {toast && <Toast message={toast} />}
    </div>
  );
}
