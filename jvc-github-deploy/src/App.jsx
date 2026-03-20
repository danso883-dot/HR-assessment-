import { useState, useEffect, useRef, useCallback } from "react";

// ===== JVC BRAND SYSTEM =====
const JVC = {
  blue: "#1B75BC", darkBlue: "#0D4F82", navy: "#1A1A2E", green: "#8DC63F", darkGreen: "#5A8A1E",
  gold: "#FDB913", darkGold: "#D49A00", white: "#FFFFFF", cream: "#FFF8E1",
  lightBlue: "#E3F2FD", lightGreen: "#E8F5E9", lightGold: "#FFF8E1", lightRed: "#FFEBEE",
  gray: "#F5F5F5", midGray: "#9E9E9E", darkGray: "#424242", red: "#C62828"
};

const GROUPS = [
  { min: 80, lbl: "Group 1", pct: 100, cat: "Above average", clr: "#2E7D32", bg: JVC.lightGreen, act: "Promotable / Full bonus", icon: "★" },
  { min: 70, lbl: "Group 2", pct: 75, cat: "Good", clr: "#388E3C", bg: JVC.lightGreen, act: "Renewal / 75% bonus", icon: "●" },
  { min: 60, lbl: "Group 3", pct: 60, cat: "Average", clr: "#F57F17", bg: JVC.lightGold, act: "Remain / 60% bonus", icon: "◆" },
  { min: 50, lbl: "Group 4", pct: 50, cat: "Below average", clr: "#E65100", bg: "#FFF3E0", act: "PIP / 50% bonus", icon: "▲" },
  { min: 0, lbl: "No bonus", pct: 0, cat: "Poor", clr: JVC.red, bg: JVC.lightRed, act: "Retrain or dismiss", icon: "✕" }
];
const getG = p => GROUPS.find(g => p >= g.min) || GROUPS[4];

const DEFAULT_DIMS = [
  { name: "Safety", mandatory: true, criteria: [
    { text: "Follows safety rules and guidelines", max: 5, type: "scale" },
    { text: "H&S incident (10=No, 0=Yes)", max: 10, type: "binary" }
  ]},
  { name: "Attendance", mandatory: true, criteria: [
    { text: "Punctual, present for full shift", max: 5, type: "scale" },
    { text: "AWOL (10=None, 3=Once, 0=2+)", max: 10, type: "awol" }
  ]},
  { name: "Job Knowledge", criteria: [
    { text: "Understands role requirements", max: 5, type: "scale" },
    { text: "Applies skills effectively", max: 5, type: "scale" }
  ]},
  { name: "Quality of Work", criteria: [
    { text: "Work meets required standard", max: 5, type: "scale" },
    { text: "Minimal rework needed", max: 5, type: "scale" }
  ]},
  { name: "Productivity", criteria: [
    { text: "Meets output targets", max: 5, type: "scale" },
    { text: "Efficient use of resources", max: 5, type: "scale" }
  ]},
  { name: "Teamwork & Conduct", criteria: [
    { text: "Cooperates with team", max: 5, type: "scale" },
    { text: "Professional conduct", max: 5, type: "scale" }
  ]}
];

// ===== SIGNATURE PAD =====
function SigPad({ label, value, onChange, locked }) {
  const ref = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [signed, setSigned] = useState(!!value);

  useEffect(() => {
    if (value && ref.current) {
      const img = new Image();
      img.onload = () => { const ctx = ref.current.getContext("2d"); ctx.clearRect(0,0,ref.current.width,ref.current.height); ctx.drawImage(img,0,0); };
      img.src = value;
      setSigned(true);
    }
  }, []);

  const pos = e => { const r = ref.current.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return { x: (t.clientX-r.left)*(ref.current.width/r.width), y: (t.clientY-r.top)*(ref.current.height/r.height) }; };
  const start = e => { if (locked) return; e.preventDefault(); setDrawing(true); const ctx = ref.current.getContext("2d"); const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const move = e => { if (!drawing || locked) return; e.preventDefault(); const ctx = ref.current.getContext("2d"); const p = pos(e); ctx.lineTo(p.x,p.y); ctx.strokeStyle = JVC.navy; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); setSigned(true); };
  const end = () => { if (!drawing) return; setDrawing(false); if (ref.current) onChange(ref.current.toDataURL("image/png")); };
  const clear = () => { if (locked) return; const ctx = ref.current.getContext("2d"); ctx.clearRect(0,0,ref.current.width,ref.current.height); setSigned(false); onChange(""); };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: signed ? JVC.green : JVC.midGray }}></div>
          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>{label}</span>
        </div>
        {!locked && <button onClick={clear} style={{ fontSize: 12, color: JVC.red, background: "transparent", border: "none", cursor: "pointer", padding: "4px 8px" }}>Clear</button>}
      </div>
      <div style={{ border: `2px ${signed ? "solid " + JVC.blue : "dashed " + JVC.midGray}`, borderRadius: 12, background: "#FAFAFA", overflow: "hidden", touchAction: "none", position: "relative" }}>
        <canvas ref={ref} width={640} height={200}
          onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
          onTouchStart={start} onTouchMove={move} onTouchEnd={end}
          style={{ width: "100%", height: 100, cursor: locked ? "default" : "crosshair", display: "block" }} />
        {!signed && !locked && <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 13, color: JVC.midGray, pointerEvents: "none" }}>Sign here</div>}
      </div>
      {signed && <div style={{ fontSize: 10, color: JVC.green, marginTop: 3 }}>Signature captured</div>}
    </div>
  );
}

// ===== SCORE BUTTON (Mobile optimised - large tap target) =====
function SBtn({ v, sel, onClick, clr, label }) {
  return (
    <button onClick={onClick} style={{
      minWidth: 48, height: 48, borderRadius: 10, fontSize: 16, fontWeight: sel ? 700 : 400, cursor: "pointer",
      border: sel ? `2.5px solid ${clr}` : "1.5px solid #E0E0E0",
      background: sel ? clr : "var(--color-background-primary)", color: sel ? "#fff" : "var(--color-text-primary)",
      transition: "all 0.1s", WebkitTapHighlightColor: "transparent",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0
    }}>
      <span>{v}</span>
      {label && <span style={{ fontSize: 8, opacity: 0.7 }}>{label}</span>}
    </button>
  );
}

// ===== LOGO COMPONENT =====
function Logo({ size }) {
  const s = size || 40;
  return (
    <div style={{ width: s, height: s, borderRadius: s * 0.2, background: JVC.blue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px rgba(27,117,188,0.3)" }}>
      <span style={{ color: JVC.gold, fontWeight: 800, fontSize: s * 0.35, letterSpacing: -0.5 }}>JVC</span>
    </div>
  );
}

// ===== MAIN APP =====
export default function App() {
  const [view, setView] = useState("splash");
  const [role, setRole] = useState(null);
  const [data, setData] = useState([]);
  const [tpls, setTpls] = useState([]);
  const [cur, setCur] = useState(null);
  const [tplEdit, setTplEdit] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState("list");

  useEffect(() => {
    try {
      const d = localStorage.getItem("jvc-a3"); if (d) setData(JSON.parse(d));
      const t = localStorage.getItem("jvc-t3"); if (t) setTpls(JSON.parse(t));
      const r = localStorage.getItem("jvc-role"); if (r) { setRole(r); setView("home"); }
    } catch(e) {}
    if (view === "splash") setTimeout(() => { if (!role) setView("login"); }, 1800);
  }, []);

  const sv = d => { setData(d); try { localStorage.setItem("jvc-a3", JSON.stringify(d)); } catch(e) {} };
  const svT = t => { setTpls(t); try { localStorage.setItem("jvc-t3", JSON.stringify(t)); } catch(e) {} };
  const setR = r => { setRole(r); localStorage.setItem("jvc-role", r); setView("home"); };

  const calc = a => {
    let tot = 0, mx = 0;
    const ph2 = a.phase > 1;
    a.dims.forEach(d => d.criteria.forEach(c => { tot += (ph2 ? (c.cs ?? c.ss ?? 0) : (c.ss ?? 0)); mx += c.max; }));
    const pct = mx > 0 ? Math.round(tot / mx * 1000) / 10 : 0;
    let hsI = false, awI = false;
    const s0 = a.dims[0]?.criteria[1]; if (s0) { if ((ph2 ? (s0.cs ?? s0.ss) : s0.ss) === 0) hsI = true; }
    const s1 = a.dims[1]?.criteria[1]; if (s1) { if ((ph2 ? (s1.cs ?? s1.ss) : s1.ss) === 0) awI = true; }
    return { ...a, tot, mx, pct, hsI, awI };
  };

  const saveA = () => { const u = calc(cur); const nl = data.find(x => x.id === u.id) ? data.map(x => x.id === u.id ? u : x) : [...data, u]; sv(nl); setCur(null); setView("home"); };

  const newA = dims => {
    setCur({
      id: Date.now(), empNo: "", surname: "", name: "", dept: "", job: "", site: "Kansanshi",
      period: "", date: new Date().toISOString().slice(0,10), cEnd: "", assessor: "", assessorPos: "",
      chair: "", phase: 1, prevPct: "", prob: "",
      dims: (dims || DEFAULT_DIMS).map(d => ({ ...d, criteria: d.criteria.map(c => ({ ...c, ss: null, cs: null })) })),
      supRem: "", comRem: "", renew: "", pay: "", train: "",
      supSig: "", empSig: "", chairSig: "", tot: 0, mx: 0, pct: 0, hsI: false, awI: false
    });
    setView("form");
  };

  const expCSV = () => {
    if (!data.length) return;
    const h = "Employee#,Surname,Name,Department,JobTitle,Site,Period,Date,ContractEnd,Assessor,CommitteeChair,Phase,Score,Max,Percentage,BonusGroup,BonusPct,H&S_Disq,AWOL_Disq,Eligible,Renewal,PayAdjust,Training,Probation,SupRemarks,ComRemarks,PrevPct";
    const rows = data.map(a => {
      const g = getG(a.pct||0); const el = (a.hsI||a.awI)?"No":"Yes";
      return [a.empNo,a.surname,a.name,a.dept,a.job,a.site,a.period,a.date,a.cEnd,a.assessor,a.chair,
        `Phase ${a.phase}`,a.tot,a.mx,a.pct,g.lbl,(a.hsI||a.awI)?0:g.pct,a.hsI?"Yes":"No",a.awI?"Yes":"No",
        el,a.renew,a.pay,a.train,a.prob,`"${(a.supRem||"").replace(/"/g,'""')}"`,`"${(a.comRem||"").replace(/"/g,'""')}"`,a.prevPct].join(",");
    });
    const blob = new Blob([h+"\n"+rows.join("\n")], { type: "text/csv" });
    Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `JVC_Register_${new Date().toISOString().slice(0,10)}.csv` }).click();
  };

  // ===== SPLASH SCREEN =====
  if (view === "splash") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 500, background: `linear-gradient(135deg, ${JVC.navy} 0%, ${JVC.darkBlue} 50%, ${JVC.blue} 100%)`, borderRadius: 16, margin: "-1rem 0", padding: "2rem" }}>
        <Logo size={80} />
        <div style={{ fontSize: 24, fontWeight: 700, color: JVC.white, marginTop: 20, letterSpacing: 1 }}>JVCHANTETE</div>
        <div style={{ fontSize: 13, color: JVC.gold, fontWeight: 500, letterSpacing: 3, marginTop: 4 }}>EARTHWORKS LIMITED</div>
        <div style={{ width: 40, height: 3, background: JVC.gold, borderRadius: 2, margin: "20px 0" }}></div>
        <div style={{ fontSize: 15, color: "rgba(255,255,255,0.8)", fontWeight: 400 }}>Personnel Assessment System</div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 8 }}>Kansanshi Mining Operations</div>
        <div style={{ marginTop: 30, width: 24, height: 24, border: "3px solid rgba(255,255,255,0.3)", borderTopColor: JVC.gold, borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ===== LOGIN / ROLE SELECT =====
  if (view === "login") {
    const roles = [
      { id: "sup", icon: "👷", title: "Supervisor / PIC", desc: "Score employees (Phase 1)", color: JVC.blue },
      { id: "com", icon: "👥", title: "Committee chair", desc: "Review & finalise (Phase 2)", color: JVC.green },
      { id: "hr", icon: "📋", title: "HR team", desc: "Admin, exports, oversight", color: JVC.gold },
      { id: "emp", icon: "👤", title: "Employee", desc: "View results & sign", color: JVC.midGray }
    ];
    return (
      <div style={{ padding: "1rem 0" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Logo size={56} />
          <div style={{ fontSize: 18, fontWeight: 600, color: "var(--color-text-primary)", marginTop: 12 }}>Welcome</div>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Select your role to continue</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {roles.map(r => (
            <button key={r.id} onClick={() => setR(r.id)} style={{
              display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 12,
              border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)",
              cursor: "pointer", textAlign: "left", transition: "all 0.15s", WebkitTapHighlightColor: "transparent"
            }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: r.color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{r.icon}</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)" }}>{r.title}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{r.desc}</div>
              </div>
              <div style={{ marginLeft: "auto", fontSize: 18, color: "var(--color-text-tertiary)" }}>&rsaquo;</div>
            </button>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 20, fontSize: 10, color: "var(--color-text-tertiary)" }}>v1.0 | Offline-ready | Data stored on this device</div>
      </div>
    );
  }

  // ===== BOTTOM NAV (mobile pattern) =====
  const Nav = () => {
    const items = role === "hr"
      ? [{ id: "list", icon: "📊", l: "Dashboard" }, { id: "tpls", icon: "📝", l: "Templates" }, { id: "export", icon: "📥", l: "Export" }, { id: "settings", icon: "⚙", l: "Settings" }]
      : role === "emp"
      ? [{ id: "list", icon: "📄", l: "My results" }, { id: "settings", icon: "⚙", l: "Settings" }]
      : [{ id: "list", icon: "📋", l: "Assessments" }, { id: "tpls", icon: "📝", l: "Templates" }, { id: "settings", icon: "⚙", l: "Settings" }];

    return (
      <div style={{ display: "flex", borderTop: "0.5px solid var(--color-border-tertiary)", marginTop: 16, paddingTop: 8, background: "var(--color-background-primary)" }}>
        {items.map(i => (
          <button key={i.id} onClick={() => {
            if (i.id === "export") { expCSV(); return; }
            if (i.id === "settings") { setView("login"); localStorage.removeItem("jvc-role"); setRole(null); return; }
            if (i.id === "tpls") { setView("tpls"); return; }
            setTab(i.id); setView("home");
          }} style={{
            flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "6px 0",
            background: "transparent", border: "none", cursor: "pointer",
            color: (tab === i.id && view === "home") || (view === "tpls" && i.id === "tpls") ? JVC.blue : "var(--color-text-tertiary)", fontSize: 18
          }}>
            <span>{i.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 500 }}>{i.l}</span>
          </button>
        ))}
      </div>
    );
  };

  // ===== HOME =====
  if (view === "home") {
    const isHR = role === "hr";
    const isEmp = role === "emp";
    const filtered = data.filter(a => {
      if (filter !== "all" && a.phase !== parseInt(filter)) return false;
      if (search) { const s = search.toLowerCase(); return [a.surname,a.name,a.empNo,a.job,a.dept].some(f => (f||"").toLowerCase().includes(s)); }
      return true;
    });
    const comp = data.filter(a => a.phase === 3);
    const avg = comp.length ? Math.round(comp.reduce((s,a) => s+a.pct,0)/comp.length) : 0;

    return (
      <div style={{ padding: "0.5rem 0", display: "flex", flexDirection: "column", minHeight: 480 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <Logo size={36} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--color-text-primary)" }}>Personnel assessments</div>
            <div style={{ fontSize: 10, color: "var(--color-text-tertiary)" }}>
              {role === "sup" ? "Supervisor view" : role === "com" ? "Committee view" : role === "hr" ? "HR admin view" : "Employee view"}
              {" | Kansanshi"}
            </div>
          </div>
          <div style={{ fontSize: 10, padding: "4px 10px", borderRadius: 20, background: JVC.lightBlue, color: JVC.blue, fontWeight: 600 }}>
            {data.length} records
          </div>
        </div>
        <div style={{ height: 3, background: `linear-gradient(90deg,${JVC.blue},${JVC.gold},${JVC.green})`, borderRadius: 2, marginBottom: 12 }}></div>

        {/* Stats row */}
        {isHR && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 6, marginBottom: 12 }}>
            {[
              { l: "Total", v: data.length, c: JVC.blue },
              { l: "Phase 1", v: data.filter(a=>a.phase===1).length, c: JVC.gold },
              { l: "Phase 2", v: data.filter(a=>a.phase===2).length, c: JVC.green },
              { l: "Complete", v: comp.length, c: "#2E7D32" }
            ].map((m,i) => (
              <div key={i} style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: "10px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 600, color: m.c }}>{m.v}</div>
                <div style={{ fontSize: 9, color: "var(--color-text-tertiary)", fontWeight: 500 }}>{m.l}</div>
              </div>
            ))}
          </div>
        )}

        {/* New button */}
        {!isEmp && (
          <button onClick={() => newA(null)} style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: `linear-gradient(135deg, ${JVC.blue}, ${JVC.darkBlue})`,
            color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer", marginBottom: 12,
            boxShadow: "0 4px 12px rgba(27,117,188,0.3)", letterSpacing: 0.3
          }}>+ New assessment</button>
        )}

        {/* Search */}
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, employee #..."
              style={{ width: "100%", padding: "10px 12px 10px 36px", borderRadius: 10, fontSize: 14, border: "1.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)" }} />
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "var(--color-text-tertiary)" }}>🔍</span>
          </div>
          <select value={filter} onChange={e => setFilter(e.target.value)}
            style={{ padding: "10px 8px", borderRadius: 10, fontSize: 13, border: "1.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)" }}>
            <option value="all">All</option><option value="1">Phase 1</option><option value="2">Phase 2</option><option value="3">Done</option>
          </select>
        </div>

        {/* Assessment list */}
        <div style={{ flex: 1 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--color-text-tertiary)" }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>📋</div>
              <div style={{ fontSize: 14, marginBottom: 4 }}>{data.length === 0 ? "No assessments yet" : "No matching results"}</div>
              <div style={{ fontSize: 12 }}>{data.length === 0 ? "Tap the button above to start" : "Try a different search"}</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filtered.map(a => {
                const g = getG(a.pct||0);
                const hasSigs = !!(a.supSig && a.empSig);
                return (
                  <div key={a.id} onClick={() => { setCur(a); setView("form"); }} style={{
                    border: "0.5px solid var(--color-border-tertiary)", borderRadius: 14, padding: "14px 16px", cursor: "pointer",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    background: "var(--color-background-primary)", transition: "all 0.1s",
                    borderLeft: `4px solid ${g.clr}`
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.surname} {a.name}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 2 }}>{a.empNo} | {a.job}</div>
                      <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, fontWeight: 500,
                          background: a.phase===3 ? JVC.lightGreen : a.phase===2 ? JVC.lightBlue : JVC.lightGold,
                          color: a.phase===3 ? "#2E7D32" : a.phase===2 ? JVC.blue : JVC.darkGold
                        }}>Phase {a.phase}</span>
                        <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: g.bg, color: g.clr, fontWeight: 500 }}>{g.lbl}</span>
                        {(a.hsI||a.awI) && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: JVC.lightRed, color: JVC.red, fontWeight: 600 }}>DQ</span>}
                        {hasSigs && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: JVC.lightGreen, color: "#2E7D32" }}>Signed</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
                      <div style={{ fontSize: 28, fontWeight: 700, color: g.clr, lineHeight: 1 }}>{a.pct}<span style={{ fontSize: 14 }}>%</span></div>
                      <div style={{ fontSize: 10, color: "var(--color-text-tertiary)", marginTop: 2 }}>{a.period || "No period"}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <Nav />
      </div>
    );
  }

  // ===== TEMPLATES =====
  if (view === "tpls") {
    return (
      <div style={{ padding: "0.5rem 0", display: "flex", flexDirection: "column", minHeight: 480 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <button onClick={() => setView("home")} style={{ fontSize: 22, background: "transparent", border: "none", cursor: "pointer", padding: 0, color: "var(--color-text-secondary)" }}>&larr;</button>
          <div style={{ fontSize: 17, fontWeight: 600 }}>Position templates</div>
        </div>
        <p style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 14, lineHeight: 1.5 }}>
          Create role-specific forms. Safety & Attendance locked. Total = 100 points, max 20 criteria.
        </p>
        <button onClick={() => { setTplEdit({ name: "", dims: JSON.parse(JSON.stringify(DEFAULT_DIMS)) }); setView("tplEdit"); }}
          style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: `linear-gradient(135deg,${JVC.blue},${JVC.darkBlue})`, color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer", marginBottom: 14, boxShadow: "0 4px 12px rgba(27,117,188,0.3)" }}>+ New template</button>

        <div style={{ flex: 1 }}>
          {tpls.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-tertiary)", fontSize: 12 }}>No templates yet. Default form will be used.</div>
          ) : tpls.map((t,i) => {
            const mx = t.dims.reduce((s,d) => s+d.criteria.reduce((ss,c)=>ss+c.max,0),0);
            return (
              <div key={i} style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: 14, marginBottom: 8 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{t.name}</div>
                <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 10 }}>{t.dims.length} dims | {t.dims.reduce((s,d)=>s+d.criteria.length,0)} criteria | {mx} pts</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => newA(t.dims)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: JVC.blue, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Use</button>
                  <button onClick={() => { setTplEdit(JSON.parse(JSON.stringify(t))); setView("tplEdit"); }} style={{ padding: "10px 14px", borderRadius: 8, border: `1.5px solid ${JVC.blue}`, background: "transparent", color: JVC.blue, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>Edit</button>
                  <button onClick={() => svT(tpls.filter((_,j)=>j!==i))} style={{ padding: "10px 14px", borderRadius: 8, border: "1.5px solid #FFCDD2", background: "transparent", color: JVC.red, fontSize: 13, cursor: "pointer" }}>Del</button>
                </div>
              </div>
            );
          })}
        </div>
        <Nav />
      </div>
    );
  }

  // ===== TEMPLATE EDITOR =====
  if (view === "tplEdit" && tplEdit) {
    const t = tplEdit;
    const mx = t.dims.reduce((s,d) => s+d.criteria.reduce((ss,c)=>ss+c.max,0),0);
    const nc = t.dims.reduce((s,d) => s+d.criteria.length,0);
    return (
      <div style={{ padding: "0.5rem 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <button onClick={() => setView("tpls")} style={{ fontSize: 22, background: "transparent", border: "none", cursor: "pointer", color: "var(--color-text-secondary)" }}>&larr;</button>
          <button onClick={() => {
            if (!t.name.trim()) return alert("Enter a name");
            if (mx !== 100) return alert(`Total must be 100 (now ${mx})`);
            if (nc > 20) return alert(`Max 20 criteria (now ${nc})`);
            svT([...tpls.filter(x => x.name !== t.name), t]); setView("tpls");
          }} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: JVC.blue, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Save</button>
        </div>
        <input value={t.name} onChange={e => setTplEdit({...t, name: e.target.value})} placeholder="Position name e.g. ADT Operator"
          style={{ width: "100%", padding: "12px 14px", borderRadius: 10, fontSize: 15, marginBottom: 8, border: `1.5px solid ${JVC.blue}` }} />
        <div style={{ display: "flex", gap: 12, marginBottom: 12, fontSize: 13 }}>
          <span style={{ color: mx === 100 ? "#2E7D32" : JVC.red, fontWeight: 600 }}>Points: {mx}/100</span>
          <span style={{ color: nc <= 20 ? "#2E7D32" : JVC.red, fontWeight: 600 }}>Criteria: {nc}/20</span>
        </div>
        {t.dims.map((d,di) => (
          <div key={di} style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, marginBottom: 8, overflow: "hidden" }}>
            <div style={{ background: d.mandatory ? JVC.blue : "var(--color-background-secondary)", padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <input value={d.name} disabled={d.mandatory} onChange={e => { const ds=[...t.dims]; ds[di]={...d,name:e.target.value}; setTplEdit({...t,dims:ds}); }}
                style={{ background: "transparent", border: "none", fontWeight: 600, fontSize: 15, color: d.mandatory ? "#fff" : "inherit", width: "70%" }} />
              {d.mandatory ? <span style={{ fontSize: 10, color: JVC.gold, fontWeight: 600 }}>Locked</span> :
                <button onClick={() => setTplEdit({...t,dims:t.dims.filter((_,j)=>j!==di)})} style={{ fontSize: 12, color: JVC.red, background: "transparent", border: "none", cursor: "pointer" }}>Remove</button>}
            </div>
            {d.criteria.map((c,ci) => (
              <div key={ci} style={{ padding: "8px 14px", display: "flex", gap: 8, alignItems: "center", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
                <input value={c.text} disabled={d.mandatory} onChange={e => { const ds=[...t.dims]; ds[di].criteria[ci]={...c,text:e.target.value}; setTplEdit({...t,dims:ds}); }}
                  style={{ flex: 1, fontSize: 13, padding: "8px 10px", borderRadius: 8 }} />
                <select value={c.max} disabled={d.mandatory} onChange={e => { const ds=[...t.dims]; ds[di].criteria[ci]={...c,max:parseInt(e.target.value)}; setTplEdit({...t,dims:ds}); }}
                  style={{ width: 60, fontSize: 13, padding: "8px 4px", borderRadius: 8 }}>
                  <option value={5}>5 pts</option><option value={10}>10 pts</option>
                </select>
                {!d.mandatory && <button onClick={() => { const ds=[...t.dims]; ds[di].criteria.splice(ci,1); setTplEdit({...t,dims:ds}); }}
                  style={{ fontSize: 18, color: "#999", background: "transparent", border: "none", cursor: "pointer", padding: "0 4px" }}>&times;</button>}
              </div>
            ))}
            {!d.mandatory && <button onClick={() => { const ds=[...t.dims]; ds[di].criteria.push({text:"New criterion",max:5,type:"scale"}); setTplEdit({...t,dims:ds}); }}
              style={{ width: "calc(100% - 28px)", margin: "6px 14px 10px", padding: "8px", borderRadius: 8, border: "1.5px dashed var(--color-border-secondary)", background: "transparent", fontSize: 12, cursor: "pointer" }}>+ Add criterion</button>}
          </div>
        ))}
        <button onClick={() => setTplEdit({...t,dims:[...t.dims,{name:"New dimension",criteria:[{text:"Criterion",max:5,type:"scale"}]}]})}
          style={{ width: "100%", padding: "12px", borderRadius: 10, border: "1.5px dashed var(--color-border-secondary)", background: "transparent", fontSize: 14, cursor: "pointer", marginTop: 4 }}>+ Add dimension</button>
      </div>
    );
  }

  // ===== ASSESSMENT FORM =====
  if (view === "form" && cur) {
    const scored = calc(cur);
    const g = getG(scored.pct);
    const u = (f,v) => setCur({...cur,[f]:v});
    const uS = (di,ci,f,v) => { const ds = JSON.parse(JSON.stringify(cur.dims)); ds[di].criteria[ci][f]=v; setCur({...cur,dims:ds}); };
    const ph = cur.phase;
    const isEmp = role === "emp";
    const canScore = role === "sup" || role === "hr" || (role === "com" && ph >= 2);

    return (
      <div style={{ padding: "0.5rem 0" }}>
        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <button onClick={() => { setCur(null); setView("home"); }} style={{ fontSize: 22, background: "transparent", border: "none", cursor: "pointer", color: "var(--color-text-secondary)" }}>&larr;</button>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Assessment</div>
          {!isEmp && <button onClick={saveA} style={{ padding: "8px 18px", borderRadius: 8, border: "none", background: JVC.blue, color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Save</button>}
          {isEmp && <div></div>}
        </div>
        <div style={{ height: 3, background: `linear-gradient(90deg,${JVC.blue},${JVC.gold},${JVC.green})`, borderRadius: 2, marginBottom: 12 }}></div>

        {/* Live score banner */}
        <div style={{ background: `linear-gradient(135deg, ${g.clr}22, ${g.bg})`, border: `2px solid ${g.clr}44`, borderRadius: 14, padding: "14px 16px", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: g.clr }}>{g.cat}</div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 2 }}>{scored.tot}/{scored.mx} pts | {g.lbl}</div>
            {(scored.hsI||scored.awI) && <div style={{ fontSize: 11, color: JVC.red, fontWeight: 600, marginTop: 4 }}>BONUS DISQUALIFIED</div>}
          </div>
          <div style={{ fontSize: 36, fontWeight: 800, color: g.clr, lineHeight: 1 }}>{scored.pct}<span style={{ fontSize: 16 }}>%</span></div>
        </div>

        {/* Phase tabs */}
        {!isEmp && (
          <div style={{ display: "flex", gap: 4, marginBottom: 14 }}>
            {[{n:1,l:"Supervisor",c:JVC.blue},{n:2,l:"Committee",c:JVC.green},{n:3,l:"Verified",c:"#2E7D32"}].map(p => (
              <button key={p.n} onClick={() => u("phase",p.n)} style={{
                flex: 1, padding: "12px 4px", borderRadius: 10, cursor: "pointer", textAlign: "center",
                border: ph===p.n ? `2.5px solid ${p.c}` : "1.5px solid var(--color-border-tertiary)",
                background: ph===p.n ? p.c+"15" : "transparent"
              }}>
                <div style={{ fontSize: 13, fontWeight: ph===p.n ? 700 : 400, color: ph===p.n ? p.c : "var(--color-text-tertiary)" }}>Phase {p.n}</div>
                <div style={{ fontSize: 10, color: ph===p.n ? p.c : "var(--color-text-tertiary)" }}>{p.l}</div>
              </button>
            ))}
          </div>
        )}

        {/* Employee details */}
        <details style={{ marginBottom: 14 }}>
          <summary style={{ fontSize: 14, fontWeight: 600, cursor: "pointer", padding: "10px 0", color: JVC.blue }}>
            {cur.surname && cur.name ? `${cur.surname} ${cur.name}` : "Employee details"} {cur.empNo && <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>({cur.empNo})</span>}
          </summary>
          <div style={{ padding: "4px 0" }}>
            {[
              ["period","Period","sel",["","June 2025","December 2025","June 2026","December 2026"]],
              ["date","Date","date"],["empNo","Employee #"],["surname","Surname"],["name","First name"],
              ["dept","Department"],["job","Job title"],["cEnd","Contract end","date"],["prevPct","Previous %"],
              ["assessor","Assessor"],["chair","Committee chair"],["prob","Probation","sel",["","N/A","On Probation","Closed","Extended"]]
            ].map(([f,l,t,o]) => (
              <div key={f} style={{ marginBottom: 6 }}>
                <label style={{ fontSize: 11, color: "var(--color-text-tertiary)", display: "block", marginBottom: 2 }}>{l}</label>
                {t==="sel" ? (
                  <select value={cur[f]} onChange={e => u(f,e.target.value)} disabled={isEmp} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, fontSize: 14, border: "1.5px solid var(--color-border-tertiary)" }}>
                    {o.map(v => <option key={v} value={v}>{v||"Select..."}</option>)}
                  </select>
                ) : (
                  <input type={t||"text"} value={cur[f]} onChange={e => u(f,e.target.value)} readOnly={isEmp}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, fontSize: 14, border: "1.5px solid var(--color-border-tertiary)" }} />
                )}
              </div>
            ))}
          </div>
        </details>

        {/* Scoring dimensions */}
        {cur.dims.map((d,di) => (
          <div key={di} style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 14, marginBottom: 10, overflow: "hidden" }}>
            <div style={{ background: d.mandatory ? `linear-gradient(135deg,${JVC.blue},${JVC.darkBlue})` : "var(--color-background-secondary)", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: d.mandatory ? "#fff" : "var(--color-text-primary)" }}>{di+1}. {d.name}</span>
              {d.mandatory && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: JVC.gold+"33", color: JVC.gold, fontWeight: 600 }}>Required</span>}
            </div>
            {d.criteria.map((c,ci) => (
              <div key={ci} style={{ padding: "12px 14px", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 10, lineHeight: 1.5 }}>{c.text}</div>
                {/* Supervisor */}
                <div style={{ marginBottom: ph >= 2 ? 10 : 0 }}>
                  <div style={{ fontSize: 10, color: JVC.blue, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Supervisor</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(c.max===10 ? (c.type==="awol" ? [10,3,0] : [10,0]) : [5,4,3,2,1]).map(v => (
                      <SBtn key={v} v={v} sel={c.ss===v} onClick={() => canScore && uS(di,ci,"ss",v)} clr={JVC.blue} />
                    ))}
                  </div>
                </div>
                {ph >= 2 && (
                  <div>
                    <div style={{ fontSize: 10, color: JVC.green, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Committee</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {(c.max===10 ? (c.type==="awol" ? [10,3,0] : [10,0]) : [5,4,3,2,1]).map(v => (
                        <SBtn key={v} v={v} sel={c.cs===v} onClick={() => canScore && uS(di,ci,"cs",v)} clr={JVC.green} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}

        {/* Remarks */}
        {!isEmp && (
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6, color: JVC.blue }}>Supervisor remarks</label>
            <textarea value={cur.supRem} onChange={e => u("supRem",e.target.value)} rows={3}
              style={{ width: "100%", borderRadius: 10, padding: 12, fontSize: 14, border: "1.5px solid var(--color-border-tertiary)", resize: "vertical" }} />
          </div>
        )}
        {ph >= 2 && !isEmp && (
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6, color: JVC.green }}>Committee remarks</label>
            <textarea value={cur.comRem} onChange={e => u("comRem",e.target.value)} rows={3}
              style={{ width: "100%", borderRadius: 10, padding: 12, fontSize: 14, border: "1.5px solid var(--color-border-tertiary)", resize: "vertical" }} />
          </div>
        )}

        {/* Decisions */}
        {ph >= 2 && !isEmp && (
          <div style={{ border: `1.5px solid ${JVC.blue}33`, borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
            <div style={{ background: `linear-gradient(135deg,${JVC.blue},${JVC.darkBlue})`, padding: "12px 14px", color: "#fff", fontWeight: 600, fontSize: 14 }}>Decisions</div>
            <div style={{ padding: 14 }}>
              {[
                ["renew","Contract renewal","sel",["","Yes - Renew","No - Do not renew","Pending"]],
                ["pay","Pay scale","sel",["","Promote","No change","Demotion"]],
                ["train","Training","sel",["","On the job","External","Not required"]]
              ].map(([f,l,t,o]) => (
                <div key={f} style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: 11, color: "var(--color-text-tertiary)", display: "block", marginBottom: 2 }}>{l}</label>
                  <select value={cur[f]} onChange={e => u(f,e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, fontSize: 14, border: "1.5px solid var(--color-border-tertiary)" }}>
                    {o.map(v => <option key={v} value={v}>{v||"Select..."}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Digital Signatures */}
        <div style={{ border: `1.5px solid ${JVC.navy}33`, borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
          <div style={{ background: `linear-gradient(135deg,${JVC.navy},#2C2C4A)`, padding: "12px 14px", color: "#fff", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>✍️</span> Digital signatures
          </div>
          <div style={{ padding: 14 }}>
            <SigPad label="Supervisor signature" value={cur.supSig} onChange={v => u("supSig",v)} locked={isEmp} />
            {ph >= 2 && <SigPad label="Committee chair signature" value={cur.chairSig} onChange={v => u("chairSig",v)} locked={isEmp} />}
            <SigPad label="Employee signature" value={cur.empSig} onChange={v => u("empSig",v)} locked={false} />
            <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", padding: "4px 0", lineHeight: 1.5, borderTop: "0.5px solid var(--color-border-tertiary)", marginTop: 8, paddingTop: 10 }}>
              By signing, the employee acknowledges they have read and understood this assessment. Signatures are captured digitally and stored with the assessment record.
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {!isEmp && (
            <button onClick={saveA} style={{
              flex: 1, padding: "14px", borderRadius: 12, border: "none",
              background: `linear-gradient(135deg,${JVC.blue},${JVC.darkBlue})`,
              color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer",
              boxShadow: "0 4px 12px rgba(27,117,188,0.3)"
            }}>Save assessment</button>
          )}
          {isEmp && cur.empSig && (
            <button onClick={saveA} style={{
              flex: 1, padding: "14px", borderRadius: 12, border: "none",
              background: `linear-gradient(135deg,${JVC.green},${JVC.darkGreen})`,
              color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer"
            }}>Submit signature</button>
          )}
          {data.find(x => x.id === cur.id) && !isEmp && (
            <button onClick={() => { sv(data.filter(x => x.id !== cur.id)); setCur(null); setView("home"); }}
              style={{ padding: "14px 18px", borderRadius: 12, border: `1.5px solid ${JVC.red}33`, background: "transparent", color: JVC.red, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Delete</button>
          )}
        </div>
      </div>
    );
  }

  return null;
}
