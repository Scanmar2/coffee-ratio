import { useState, useEffect, useRef } from "react";

const PRESETS = [
  { name: "Espresso", ratio: "1:2", icon: "◉" },
  { name: "Aeropress", ratio: "1:12", icon: "▽" },
  { name: "V60", ratio: "1:15", icon: "◇" },
  { name: "Chemex", ratio: "1:16", icon: "◈" },
  { name: "French Press", ratio: "1:17", icon: "▣" },
  { name: "Cold Brew", ratio: "1:8", icon: "❄" },
];

function GlowOrb({ x, y, size, delay }) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(56,138,255,0.08) 0%, transparent 70%)",
        animation: `pulse ${3 + delay}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        pointerEvents: "none",
      }}
    />
  );
}

function InputField({ label, value, onChange, unit, sublabel, disabled = false }) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ position: "relative", flex: 1 }}>
      <label
        style={{
          display: "block",
          fontSize: "0.7rem",
          fontFamily: "'JetBrains Mono', monospace",
          textTransform: "uppercase",
          letterSpacing: "0.15em",
          color: focused ? "#388AFF" : "#6b7a8d",
          marginBottom: 8,
          transition: "color 0.3s ease",
        }}
      >
        {label}
        {sublabel && (
          <span style={{ opacity: 0.5, marginLeft: 6, textTransform: "none", letterSpacing: 0 }}>
            {sublabel}
          </span>
        )}
      </label>
      <div
        style={{
          position: "relative",
          borderRadius: 14,
          background: disabled ? "rgba(15,22,36,0.4)" : "rgba(15,22,36,0.7)",
          border: `1.5px solid ${focused ? "rgba(56,138,255,0.6)" : "rgba(56,138,255,0.12)"}`,
          boxShadow: focused
            ? "0 0 20px rgba(56,138,255,0.15), inset 0 1px 0 rgba(255,255,255,0.03)"
            : "inset 0 1px 0 rgba(255,255,255,0.03)",
          transition: "all 0.3s ease",
          overflow: "hidden",
        }}
      >
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          min="0"
          step="any"
          style={{
            width: "100%",
            padding: "16px 50px 16px 18px",
            background: "transparent",
            border: "none",
            outline: "none",
            color: disabled ? "#4a5568" : "#e8edf5",
            fontSize: "1.4rem",
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 500,
            boxSizing: "border-box",
            opacity: disabled ? 0.5 : 1,
          }}
        />
        <span
          style={{
            position: "absolute",
            right: 16,
            top: "50%",
            transform: "translateY(-50%)",
            color: "#4a6180",
            fontSize: "0.85rem",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 500,
          }}
        >
          {unit}
        </span>
      </div>
    </div>
  );
}

function PresetChip({ preset, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "8px 14px",
        borderRadius: 10,
        border: `1px solid ${active ? "rgba(56,138,255,0.5)" : "rgba(56,138,255,0.1)"}`,
        background: active
          ? "linear-gradient(135deg, rgba(56,138,255,0.2), rgba(56,138,255,0.08))"
          : "rgba(15,22,36,0.5)",
        color: active ? "#70b0ff" : "#5a6a7e",
        fontSize: "0.78rem",
        fontFamily: "'JetBrains Mono', monospace",
        cursor: "pointer",
        transition: "all 0.25s ease",
        display: "flex",
        alignItems: "center",
        gap: 6,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: "0.9rem" }}>{preset.icon}</span>
      <span>{preset.name}</span>
      <span style={{ opacity: 0.5, fontSize: "0.7rem" }}>{preset.ratio}</span>
    </button>
  );
}

export default function CoffeeRatioCalculator() {
  const [mode, setMode] = useState("calc_ratio"); // calc_ratio | calc_water
  const [coffee, setCoffee] = useState("18");
  const [water, setWater] = useState("270");
  const [ratioNum, setRatioNum] = useState("15");
  const [result, setResult] = useState("");
  const [activePreset, setActivePreset] = useState(null);

  useEffect(() => {
    const c = parseFloat(coffee);

    if (mode === "calc_ratio") {
      const w = parseFloat(water);
      if (c > 0 && w > 0) {
        const r = w / c;
        setResult(`1:${r.toFixed(1)}`);
        setRatioNum(r.toFixed(1));
      } else {
        setResult("—");
      }
    } else {
      const r = parseFloat(ratioNum);
      if (c > 0 && r > 0) {
        const calculatedWater = c * r;
        setResult(`${calculatedWater.toFixed(0)} ml`);
        setWater(calculatedWater.toFixed(0));
      } else {
        setResult("—");
      }
    }
  }, [coffee, water, ratioNum, mode]);

  const handlePreset = (preset) => {
    setActivePreset(preset.name);
    const r = preset.ratio.split(":")[1];
    setRatioNum(r);
    setMode("calc_water");
  };

  const strengthLabel = (() => {
    const r = mode === "calc_ratio" ? parseFloat(water) / parseFloat(coffee) : parseFloat(ratioNum);
    if (isNaN(r) || r <= 0) return { text: "—", color: "#5a6a7e" };
    if (r <= 3) return { text: "Espresso", color: "#ff6b6b" };
    if (r <= 10) return { text: "Concentrado", color: "#ffa94d" };
    if (r <= 14) return { text: "Fuerte", color: "#ffd43b" };
    if (r <= 16) return { text: "Equilibrado", color: "#69db7c" };
    if (r <= 18) return { text: "Suave", color: "#74c0fc" };
    return { text: "Muy suave", color: "#b197fc" };
  })();

  const barPercent = (() => {
    const r = mode === "calc_ratio" ? parseFloat(water) / parseFloat(coffee) : parseFloat(ratioNum);
    if (isNaN(r) || r <= 0) return 0;
    return Math.min(Math.max(((r - 1) / 19) * 100, 2), 100);
  })();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #080e1a 0%, #0c1525 40%, #0f1a2e 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "'Space Grotesk', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes countUp {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] { -moz-appearance: textfield; }

        button:hover {
          filter: brightness(1.15);
          transform: translateY(-1px);
        }
        button:active {
          transform: translateY(0);
        }

        .result-value {
          animation: countUp 0.3s ease-out;
        }
      `}</style>

      <GlowOrb x="-5%" y="10%" size="300px" delay={0} />
      <GlowOrb x="80%" y="60%" size="250px" delay={1.5} />
      <GlowOrb x="40%" y="-10%" size="200px" delay={0.8} />

      <div
        style={{
          width: "100%",
          maxWidth: 460,
          position: "relative",
          zIndex: 1,
          animation: "fadeUp 0.6s ease-out",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <span style={{ fontSize: "1.6rem" }}>☕</span>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 600,
                color: "#e8edf5",
                letterSpacing: "-0.02em",
              }}
            >
              Coffee Ratio
            </h1>
          </div>
          <p
            style={{
              color: "#4a6180",
              fontSize: "0.82rem",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            Calcula tu ratio perfecto
          </p>
        </div>

        {/* Mode Toggle */}
        <div
          style={{
            display: "flex",
            background: "rgba(15,22,36,0.6)",
            borderRadius: 12,
            padding: 4,
            marginBottom: 28,
            border: "1px solid rgba(56,138,255,0.08)",
          }}
        >
          {[
            { id: "calc_ratio", label: "Calcular Ratio" },
            { id: "calc_water", label: "Calcular Agua" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                setActivePreset(null);
              }}
              style={{
                flex: 1,
                padding: "12px 16px",
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                fontSize: "0.82rem",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 500,
                transition: "all 0.3s ease",
                background:
                  mode === m.id
                    ? "linear-gradient(135deg, rgba(56,138,255,0.18), rgba(56,138,255,0.08))"
                    : "transparent",
                color: mode === m.id ? "#70b0ff" : "#4a6180",
                boxShadow:
                  mode === m.id ? "0 2px 8px rgba(56,138,255,0.1)" : "none",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Main Card */}
        <div
          style={{
            background:
              "linear-gradient(145deg, rgba(16,24,40,0.85), rgba(12,18,30,0.95))",
            borderRadius: 20,
            padding: 28,
            border: "1px solid rgba(56,138,255,0.08)",
            backdropFilter: "blur(20px)",
            boxShadow:
              "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.02) inset",
          }}
        >
          {/* Inputs */}
          <div style={{ display: "flex", gap: 14, marginBottom: 20 }}>
            <InputField
              label="Café"
              sublabel="(dosis)"
              value={coffee}
              onChange={(v) => {
                setCoffee(v);
                setActivePreset(null);
              }}
              unit="g"
            />
            {mode === "calc_ratio" ? (
              <InputField
                label="Agua"
                value={water}
                onChange={(v) => {
                  setWater(v);
                  setActivePreset(null);
                }}
                unit="ml"
              />
            ) : (
              <InputField
                label="Ratio"
                sublabel="(1:X)"
                value={ratioNum}
                onChange={(v) => {
                  setRatioNum(v);
                  setActivePreset(null);
                }}
                unit="x"
              />
            )}
          </div>

          {/* Divider */}
          <div
            style={{
              height: 1,
              background:
                "linear-gradient(90deg, transparent, rgba(56,138,255,0.15), transparent)",
              margin: "24px 0",
            }}
          />

          {/* Result */}
          <div style={{ textAlign: "center", padding: "8px 0" }}>
            <div
              style={{
                fontSize: "0.7rem",
                fontFamily: "'JetBrains Mono', monospace",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "#4a6180",
                marginBottom: 12,
              }}
            >
              {mode === "calc_ratio" ? "Ratio" : "Agua necesaria"}
            </div>
            <div
              key={result}
              className="result-value"
              style={{
                fontSize: "2.8rem",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                background: "linear-gradient(135deg, #e8edf5 30%, #388AFF 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                lineHeight: 1.1,
              }}
            >
              {result}
            </div>

            {/* Strength indicator */}
            <div style={{ marginTop: 20 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontFamily: "'JetBrains Mono', monospace",
                    color: "#4a6180",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                  }}
                >
                  Intensidad
                </span>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontFamily: "'JetBrains Mono', monospace",
                    color: strengthLabel.color,
                    fontWeight: 600,
                  }}
                >
                  {strengthLabel.text}
                </span>
              </div>
              <div
                style={{
                  height: 5,
                  borderRadius: 3,
                  background: "rgba(56,138,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${barPercent}%`,
                    borderRadius: 3,
                    background: `linear-gradient(90deg, #ff6b6b, #ffa94d, #ffd43b, #69db7c, #74c0fc, #b197fc)`,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 5,
                  fontSize: "0.6rem",
                  fontFamily: "'JetBrains Mono', monospace",
                  color: "#3a4a5e",
                }}
              >
                <span>fuerte</span>
                <span>suave</span>
              </div>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              fontSize: "0.7rem",
              fontFamily: "'JetBrains Mono', monospace",
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              color: "#4a6180",
              marginBottom: 12,
            }}
          >
            Presets
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {PRESETS.map((p) => (
              <PresetChip
                key={p.name}
                preset={p}
                active={activePreset === p.name}
                onClick={() => handlePreset(p)}
              />
            ))}
          </div>
        </div>

        {/* Footer info */}
        {mode === "calc_water" && result !== "—" && (
          <div
            style={{
              marginTop: 24,
              padding: "14px 18px",
              borderRadius: 14,
              background: "rgba(56,138,255,0.04)",
              border: "1px solid rgba(56,138,255,0.08)",
              animation: "fadeUp 0.3s ease-out",
            }}
          >
            <div
              style={{
                fontSize: "0.78rem",
                color: "#6b8aad",
                fontFamily: "'JetBrains Mono', monospace",
                lineHeight: 1.6,
              }}
            >
              <span style={{ color: "#388AFF" }}>{coffee}g</span> café ×{" "}
              <span style={{ color: "#388AFF" }}>{ratioNum}</span> ={" "}
              <span style={{ color: "#e8edf5", fontWeight: 600 }}>
                {result}
              </span>{" "}
              de agua
            </div>
          </div>
        )}

        {mode === "calc_ratio" && result !== "—" && (
          <div
            style={{
              marginTop: 24,
              padding: "14px 18px",
              borderRadius: 14,
              background: "rgba(56,138,255,0.04)",
              border: "1px solid rgba(56,138,255,0.08)",
              animation: "fadeUp 0.3s ease-out",
            }}
          >
            <div
              style={{
                fontSize: "0.78rem",
                color: "#6b8aad",
                fontFamily: "'JetBrains Mono', monospace",
                lineHeight: 1.6,
              }}
            >
              <span style={{ color: "#388AFF" }}>{water}ml</span> ÷{" "}
              <span style={{ color: "#388AFF" }}>{coffee}g</span> ={" "}
              <span style={{ color: "#e8edf5", fontWeight: 600 }}>
                {result}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
