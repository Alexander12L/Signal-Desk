import { useState } from "react";

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');";

const C = {
  ink: "#12181B",
  panel: "#1A2226",
  panel2: "#212B30",
  hair: "#2C3237",
  paper: "#EAE4D3",
  paperDim: "#9A9585",
  gold: "#C9A227",
  goldDim: "#8A7423",
  gain: "#5FAE79",
  loss: "#C4674A",
  mist: "#7E8A8F",
};

function Gauge({ score }) {
  const s = Math.max(-100, Math.min(100, score));
  const angleDeg = (s / 100) * 80; // -80..80
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const nx = 100 + 62 * Math.cos(rad);
  const ny = 100 + 62 * Math.sin(rad);
  const color = s > 15 ? C.gain : s < -15 ? C.loss : C.gold;
  const label = s > 40 ? "Bullish tilt" : s > 15 ? "Mild bullish tilt" : s < -40 ? "Bearish tilt" : s < -15 ? "Mild bearish tilt" : "Balanced / mixed";
  const ticks = [-80, -40, 0, 40, 80];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg viewBox="0 0 200 116" width="176" height="102">
        <path d="M 22 100 A 78 78 0 0 1 178 100" fill="none" stroke={C.hair} strokeWidth="9" strokeLinecap="round" />
        <path
          d={s >= 0 ? "M 100 100 L 100 22" : "M 100 100 L 100 22"}
          style={{ display: "none" }}
        />
        {ticks.map((t, i) => {
          const r = ((t - 90) * Math.PI) / 180;
          const x1 = 100 + 68 * Math.cos(r), y1 = 100 + 68 * Math.sin(r);
          const x2 = 100 + 78 * Math.cos(r), y2 = 100 + 78 * Math.sin(r);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.mist} strokeWidth="1.5" />;
        })}
        <line x1="100" y1="100" x2={nx} y2={ny} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="100" cy="100" r="5.5" fill={color} />
      </svg>
      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.06em", color, textTransform: "uppercase" }}>
        {label}
      </div>
    </div>
  );
}

function EarningsHistory({ history }) {
  if (!history || history.length === 0) return null;
  const maxAbs = Math.max(8, ...history.map((h) => Math.abs(h.surprisePct || 0)));
  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: C.paperDim,
          marginBottom: 10,
          borderBottom: `0.5px solid ${C.hair}`,
          paddingBottom: 6,
        }}
      >
        Earnings track record · EPS surprise by quarter
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 92, marginBottom: 6 }}>
        {history.map((h, i) => {
          const pct = typeof h.surprisePct === "number" ? h.surprisePct : 0;
          const barH = Math.max(2, Math.min(66, (Math.abs(pct) / maxAbs) * 66));
          const color = pct > 0 ? C.gain : pct < 0 ? C.loss : C.mist;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9.5, color, marginBottom: 3 }}>
                {typeof h.surprisePct === "number" ? `${pct > 0 ? "+" : ""}${pct}%` : "—"}
              </div>
              <div style={{ width: "60%", height: barH, background: color, borderRadius: 2 }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 6, borderTop: `0.5px solid ${C.hair}`, paddingTop: 6 }}>
        {history.map((h, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: C.paperDim }}>{h.period}</div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: C.paper, marginTop: 1 }}>{h.revenue}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({ title, items, accent }) {
  if (!items || items.length === 0) return null;
  return (
    <div style={{ marginBottom: 18 }}>
      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: accent || C.paperDim,
          marginBottom: 8,
          borderBottom: `0.5px solid ${C.hair}`,
          paddingBottom: 6,
        }}
      >
        {title}
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
        {items.map((it, i) => (
          <li
            key={i}
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: 14,
              lineHeight: 1.55,
              color: C.paper,
              paddingLeft: 14,
              position: "relative",
              marginBottom: 6,
            }}
          >
            <span style={{ position: "absolute", left: 0, color: accent || C.gold }}>—</span>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SignalDesk() {
  const [tickers, setTickers] = useState([]); // { symbol, status, data, error }
  const [active, setActive] = useState(null);
  const [input, setInput] = useState("");
  const [formError, setFormError] = useState(null);

  async function analyze(symbolRaw) {
    const symbol = (symbolRaw || "").trim().toUpperCase();
    if (!symbol) {
      setFormError("Type a ticker symbol first, e.g. AAPL.");
      return;
    }
    setFormError(null);
    const existing = tickers.find((t) => t.symbol === symbol);
    if (existing && existing.status !== "error") {
      setActive(symbol);
      return;
    }
    if (!existing && tickers.length >= 8) {
      setFormError("Limit of 8 tickers reached — remove one to add another.");
      return;
    }

    setTickers((prev) =>
      existing ? prev.map((t) => (t.symbol === symbol ? { symbol, status: "loading" } : t)) : [...prev, { symbol, status: "loading" }]
    );
    setActive(symbol);
    setInput("");

    const system = `You are a careful, balanced equity research assistant. Use web search to find current, dated information about the given stock or ETF ticker: recent price context, news, earnings, and fundamentals. Respond with ONLY a single valid JSON object and nothing else — no markdown fences, no commentary before or after. Match exactly this shape:
{
  "company": string (full name),
  "asOf": string (date or period of the info you found, e.g. "Aug 2026"),
  "score": number from -100 (strongly bearish signals) to 100 (strongly bullish signals) reflecting the balance of what you found. This is descriptive, not a recommendation.
  "snapshot": string (1-2 sentences: what it does plus current price/context),
  "earningsHistory": array of up to 10 of the most recent quarterly earnings reports (fewer if the company doesn't have that history, e.g. recent IPO), ordered oldest first to most recent last, each item: { "period": string like "Q3 FY26", "revenue": short string like "$109.4B", "surprisePct": number, EPS surprise vs analyst estimate as a percent, positive means beat, negative means miss, 0 if in-line, null only if genuinely unknown },
  "developments": array of up to 3 short strings, recent news or catalysts, each under 18 words,
  "bullCase": array of up to 3 short strings, each under 18 words,
  "bearCase": array of up to 3 short strings, each under 18 words,
  "risks": array of up to 3 short strings, each under 18 words,
  "sources": array of up to 4 short strings naming outlets or reports used
}
Keep earningsHistory entries terse — just the period, revenue, and surprisePct, nothing else per entry. Never tell the user to buy or sell. Present balanced information only, citing what you actually found. If you cannot find current information for this symbol, say so plainly in "snapshot" and set score near 0.`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system,
          messages: [{ role: "user", content: `Ticker: ${symbol}` }],
          tools: [{ type: "web_search_20250305", name: "web_search" }],
        }),
      });
      clearTimeout(timeout);
      if (!res.ok) {
        const errBody = await res.text();
        let friendly = `API error ${res.status}`;
        try {
          const parsedErr = JSON.parse(errBody);
          if (res.status === 429) {
            let resetsAt = null;
            try {
              resetsAt = JSON.parse(parsedErr.error.message).resetsAt;
            } catch (_) {}
            const when = resetsAt ? new Date(resetsAt * 1000).toLocaleTimeString() : null;
            friendly = when
              ? `Rate limit reached for this feature. Try again after ${when}.`
              : "Rate limit reached for this feature. Wait a few minutes and try again.";
          } else if (parsedErr && parsedErr.error && parsedErr.error.message) {
            friendly = parsedErr.error.message;
          }
        } catch (_) {
          friendly = `API ${res.status}: ${errBody.slice(0, 150)}`;
        }
        throw new Error(friendly);
      }
      const data = await res.json();
      if (data.error) throw new Error(data.error.message || "API returned an error");
      const text = (data.content || [])
        .filter((b) => b.type === "text")
        .map((b) => b.text)
        .join("\n");
      if (!text.trim()) throw new Error("Empty response from model");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setTickers((prev) => prev.map((t) => (t.symbol === symbol ? { symbol, status: "done", data: parsed } : t)));
    } catch (e) {
      console.error("Signal Desk analyze() failed:", e);
      const msg = e && e.name === "AbortError" ? "Request timed out after 45s." : e && e.message ? e.message : "Unknown error.";
      setTickers((prev) => prev.map((t) => (t.symbol === symbol ? { symbol, status: "error", error: msg } : t)));
    }
  }

  function remove(symbol) {
    setTickers((prev) => prev.filter((t) => t.symbol !== symbol));
    setActive((cur) => {
      if (cur !== symbol) return cur;
      const rest = tickers.filter((t) => t.symbol !== symbol);
      return rest.length ? rest[rest.length - 1].symbol : null;
    });
  }

  const current = tickers.find((t) => t.symbol === active);

  return (
    <div
      style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        background: C.ink,
        color: C.paper,
        minHeight: 480,
        padding: "28px 24px 32px",
        borderRadius: 14,
      }}
    >
      <style>{FONT_IMPORT}</style>

      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 26, letterSpacing: "-0.01em" }}>
            Signal Desk
          </div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: C.mist, marginTop: 2 }}>
            live research, read against itself
          </div>
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 10.5,
            color: C.goldDim,
            border: `0.5px solid ${C.goldDim}`,
            borderRadius: 4,
            padding: "4px 8px",
            maxWidth: 260,
            lineHeight: 1.4,
          }}
        >
          Informational only — not financial advice. Verify before acting.
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              analyze(input);
            }
          }}
          placeholder="Ticker, e.g. AAPL"
          style={{
            flex: 1,
            background: C.panel2,
            border: `0.5px solid ${C.hair}`,
            borderRadius: 6,
            color: C.paper,
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 14,
            padding: "9px 12px",
            outline: "none",
          }}
        />
        <button
          type="button"
          onClick={() => analyze(input)}
          style={{
            background: C.gold,
            color: C.ink,
            border: "none",
            borderRadius: 6,
            padding: "9px 16px",
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Analyze
        </button>
      </div>

      {formError && (
        <div style={{ color: C.loss, fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, marginTop: -10, marginBottom: 16 }}>
          {formError}
        </div>
      )}
      {tickers.length >= 8 && (
        <div style={{ color: C.mist, fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, marginTop: -10, marginBottom: 16 }}>
          Limit of 8 tickers reached — remove one to add another.
        </div>
      )}

      {tickers.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
          {tickers.map((t) => (
            <button
              key={t.symbol}
              onClick={() => setActive(t.symbol)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: active === t.symbol ? C.panel2 : "transparent",
                border: `0.5px solid ${active === t.symbol ? C.gold : C.hair}`,
                borderRadius: 5,
                color: active === t.symbol ? C.gold : C.paperDim,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 12.5,
                padding: "6px 10px",
                cursor: "pointer",
              }}
            >
              {t.symbol}
              {t.status === "loading" && <span style={{ fontSize: 10 }}>···</span>}
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  remove(t.symbol);
                }}
                style={{ opacity: 0.6, marginLeft: 2 }}
              >
                ×
              </span>
            </button>
          ))}
        </div>
      )}

      {!current && (
        <div
          style={{
            border: `0.5px dashed ${C.hair}`,
            borderRadius: 8,
            padding: "36px 20px",
            textAlign: "center",
            color: C.mist,
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: 14,
          }}
        >
          Add a stock or ETF ticker above. Each one gets a fresh read of current news, fundamentals, and a balanced bull/bear breakdown.
        </div>
      )}

      {current && current.status === "loading" && (
        <div style={{ color: C.mist, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, padding: "24px 0" }}>
          Researching {current.symbol}…
        </div>
      )}

      {current && current.status === "error" && (
        <div style={{ color: C.loss, fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, padding: "16px 0" }}>
          <div>Couldn't complete analysis for {current.symbol}.</div>
          {current.error && (
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: C.mist, marginTop: 6 }}>
              {current.error}
            </div>
          )}
          <span
            style={{ textDecoration: "underline", cursor: "pointer", display: "inline-block", marginTop: 8 }}
            onClick={() => analyze(current.symbol)}
          >
            Retry
          </span>
        </div>
      )}

      {current && current.status === "done" && current.data && (
        <div style={{ background: C.panel, border: `0.5px solid ${C.hair}`, borderRadius: 10, padding: "22px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 22 }}>
                {current.symbol} <span style={{ color: C.paperDim, fontWeight: 400, fontSize: 16 }}>· {current.data.company}</span>
              </div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: C.mist, marginTop: 4 }}>
                as of {current.data.asOf}
              </div>
            </div>
            <Gauge score={current.data.score ?? 0} />
          </div>

          <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14.5, color: C.paper, lineHeight: 1.6, marginBottom: 20 }}>
            {current.data.snapshot}
          </div>

          <EarningsHistory history={current.data.earningsHistory} />

          <Section title="Recent developments" items={current.data.developments} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <Section title="Bull case" items={current.data.bullCase} accent={C.gain} />
            <Section title="Bear case" items={current.data.bearCase} accent={C.loss} />
          </div>
          <Section title="Risks to watch" items={current.data.risks} />

          {current.data.sources && current.data.sources.length > 0 && (
            <div style={{ marginTop: 8, paddingTop: 12, borderTop: `0.5px solid ${C.hair}` }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: C.mist }}>
                Sources: {current.data.sources.join(" · ")}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
