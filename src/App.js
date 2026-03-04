import { useState, useEffect } from "react";

const EXPENSE_CATEGORIES = [
  { id: "food", label: "Еда", icon: "🍔", color: "#FF6B6B" },
  { id: "transport", label: "Транспорт", icon: "🚗", color: "#4ECDC4" },
  { id: "shopping", label: "Покупки", icon: "🛍️", color: "#FFE66D" },
  { id: "health", label: "Здоровье", icon: "💊", color: "#A8E6CF" },
  { id: "entertainment", label: "Развлечения", icon: "🎮", color: "#C9B1FF" },
  { id: "home", label: "Жильё", icon: "🏠", color: "#FF9F43" },
  { id: "other", label: "Прочее", icon: "📦", color: "#B0BEC5" },
];

const INCOME_CATEGORIES = [
  { id: "salary", label: "Зарплата", icon: "💼", color: "#26de81" },
  { id: "freelance", label: "Фриланс", icon: "💻", color: "#45aaf2" },
  { id: "investment", label: "Инвестиции", icon: "📈", color: "#fd9644" },
  { id: "gift", label: "Подарок", icon: "🎁", color: "#fc5c65" },
  { id: "other_income", label: "Прочее", icon: "💰", color: "#a55eea" },
];

const formatNum = (n) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(n);

const today = () => new Date().toISOString().split("T")[0];

const SAMPLE = [
  { id: 1, type: "income", categoryId: "salary", amount: 85000, note: "Зарплата за март", date: "2026-03-01" },
  { id: 2, type: "expense", categoryId: "food", amount: 3200, note: "Продукты", date: "2026-03-01" },
  { id: 3, type: "expense", categoryId: "transport", amount: 1800, note: "Метро + такси", date: "2026-03-01" },
  { id: 4, type: "income", categoryId: "freelance", amount: 25000, note: "Проект логотип", date: "2026-02-28" },
  { id: 5, type: "expense", categoryId: "entertainment", amount: 2400, note: "Кино и кафе", date: "2026-02-28" },
  { id: 6, type: "expense", categoryId: "home", amount: 18000, note: "Аренда", date: "2026-02-27" },
  { id: 7, type: "expense", categoryId: "health", amount: 4500, note: "Аптека", date: "2026-02-27" },
  { id: 8, type: "income", categoryId: "investment", amount: 5200, note: "Дивиденды", date: "2026-02-25" },
];

export default function FinanceTracker() {
  const [transactions, setTransactions] = useState(SAMPLE);
  const [tab, setTab] = useState("home"); // home | add | stats
  const [addType, setAddType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [categoryId, setCategoryId] = useState("food");
  const [date, setDate] = useState(today());
  const [filterType, setFilterType] = useState("all");
  const [toast, setToast] = useState(null);
  const [animKey, setAnimKey] = useState(0);

  const categories = addType === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  useEffect(() => {
    if (addType === "expense") setCategoryId("food");
    else setCategoryId("salary");
  }, [addType]);

  const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const getCat = (t) => {
    const list = t.type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    return list.find(c => c.id === t.categoryId) || { label: "Прочее", icon: "💰", color: "#aaa" };
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleAdd = () => {
    const val = parseFloat(amount.replace(",", "."));
    if (!val || val <= 0) { showToast("Введите корректную сумму"); return; }
    const newT = {
      id: Date.now(),
      type: addType,
      categoryId,
      amount: val,
      note: note.trim() || (categories.find(c => c.id === categoryId)?.label),
      date,
    };
    setTransactions(prev => [newT, ...prev]);
    setAmount("");
    setNote("");
    setDate(today());
    setAnimKey(k => k + 1);
    showToast(addType === "expense" ? "Расход добавлен ✓" : "Доход добавлен ✓");
    setTab("home");
  };

  const handleDelete = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const filtered = transactions.filter(t => filterType === "all" ? true : t.type === filterType);

  // Stats
  const expCats = EXPENSE_CATEGORIES.map(c => ({
    ...c,
    total: transactions.filter(t => t.type === "expense" && t.categoryId === c.id).reduce((s, t) => s + t.amount, 0),
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const incCats = INCOME_CATEGORIES.map(c => ({
    ...c,
    total: transactions.filter(t => t.type === "income" && t.categoryId === c.id).reduce((s, t) => s + t.amount, 0),
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const maxExp = expCats[0]?.total || 1;
  const maxInc = incCats[0]?.total || 1;

  return (
    <div style={s.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 0; }
        input, textarea { outline: none; border: none; background: transparent; font-family: inherit; }
        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pop { 0%,100% { transform:scale(1); } 50% { transform:scale(1.08); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(10px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
        .tx-row { animation: slideUp 0.3s ease both; }
        .tx-row:hover .del-btn { opacity:1 !important; }
        .tab-btn:active { transform: scale(0.92); }
        .cat-chip:active { transform: scale(0.94); }
        .add-btn:active { transform: scale(0.97); }
        .bar-fill { transition: width 0.8s cubic-bezier(.22,1,.36,1); }
      `}</style>

      {/* Phone frame */}
      <div style={s.phone}>

        {/* Toast */}
        {toast && (
          <div style={s.toast}>{toast}</div>
        )}

        {/* ── HOME ── */}
        {tab === "home" && (
          <div style={s.screen}>
            {/* Header card */}
            <div style={s.headerCard}>
              <div style={s.headerTop}>
                <div>
                  <div style={s.headerLabel}>Общий баланс</div>
                  <div style={{ ...s.balanceNum, color: balance >= 0 ? "#26de81" : "#fc5c65" }}>
                    {formatNum(balance)}
                  </div>
                </div>
                <div style={s.avatar}>👤</div>
              </div>
              <div style={s.summaryRow}>
                <div style={s.summaryBox}>
                  <span style={{ ...s.dot, background: "#26de81" }}/>
                  <div>
                    <div style={s.summaryLabel}>Доходы</div>
                    <div style={{ ...s.summaryVal, color: "#26de81" }}>{formatNum(totalIncome)}</div>
                  </div>
                </div>
                <div style={s.divider}/>
                <div style={s.summaryBox}>
                  <span style={{ ...s.dot, background: "#fc5c65" }}/>
                  <div>
                    <div style={s.summaryLabel}>Расходы</div>
                    <div style={{ ...s.summaryVal, color: "#fc5c65" }}>{formatNum(totalExpense)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filter */}
            <div style={s.filterRow}>
              {[["all","Все"],["income","Доходы"],["expense","Расходы"]].map(([v,l]) => (
                <button key={v} style={{ ...s.filterBtn, ...(filterType===v ? s.filterActive : {}) }}
                  onClick={() => setFilterType(v)}>{l}</button>
              ))}
            </div>

            {/* Transactions */}
            <div style={s.txList} key={animKey}>
              {filtered.length === 0 && (
                <div style={s.empty}>Нет записей 🌿</div>
              )}
              {filtered.map((t, i) => {
                const cat = getCat(t);
                return (
                  <div key={t.id} className="tx-row" style={{ ...s.txRow, animationDelay: `${i * 0.04}s` }}>
                    <div style={{ ...s.txIcon, background: cat.color + "22", border: `1.5px solid ${cat.color}44` }}>
                      {cat.icon}
                    </div>
                    <div style={s.txInfo}>
                      <div style={s.txNote}>{t.note}</div>
                      <div style={s.txMeta}>{cat.label} • {t.date}</div>
                    </div>
                    <div style={s.txRight}>
                      <div style={{ ...s.txAmount, color: t.type === "income" ? "#26de81" : "#fc5c65" }}>
                        {t.type === "income" ? "+" : "−"}{formatNum(t.amount)}
                      </div>
                      <button className="del-btn" style={s.delBtn} onClick={() => handleDelete(t.id)}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── ADD ── */}
        {tab === "add" && (
          <div style={s.screen}>
            <div style={s.addHeader}>Новая запись</div>

            {/* Type toggle */}
            <div style={s.typeToggle}>
              <button style={{ ...s.typeBtn, ...(addType==="expense" ? { ...s.typeBtnActive, background:"#fc5c65" } : {}) }}
                onClick={() => setAddType("expense")}>💸 Расход</button>
              <button style={{ ...s.typeBtn, ...(addType==="income" ? { ...s.typeBtnActive, background:"#26de81" } : {}) }}
                onClick={() => setAddType("income")}>💰 Доход</button>
            </div>

            {/* Amount */}
            <div style={s.amountCard}>
              <div style={s.amountLabel}>Сумма (₽)</div>
              <input
                style={s.amountInput}
                type="number"
                placeholder="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                inputMode="decimal"
              />
            </div>

            {/* Category */}
            <div style={s.sectionLabel}>Категория</div>
            <div style={s.catGrid}>
              {categories.map(c => (
                <button key={c.id} className="cat-chip"
                  style={{ ...s.catChip, ...(categoryId===c.id ? { background: c.color+"33", border:`2px solid ${c.color}`, transform:"scale(1.06)" } : {}) }}
                  onClick={() => setCategoryId(c.id)}>
                  <div style={s.catChipIcon}>{c.icon}</div>
                  <div style={{ ...s.catChipLabel, color: categoryId===c.id ? c.color : "#aaa" }}>{c.label}</div>
                </button>
              ))}
            </div>

            {/* Note */}
            <div style={s.sectionLabel}>Комментарий</div>
            <input style={s.noteInput} placeholder="Необязательно..." value={note} onChange={e => setNote(e.target.value)} />

            {/* Date */}
            <div style={s.sectionLabel}>Дата</div>
            <input style={s.dateInput} type="date" value={date} onChange={e => setDate(e.target.value)} />

            {/* Submit */}
            <button className="add-btn" style={{
              ...s.addSubmit,
              background: addType === "expense"
                ? "linear-gradient(135deg,#fc5c65,#ff6b6b)"
                : "linear-gradient(135deg,#20bf6b,#26de81)"
            }} onClick={handleAdd}>
              Добавить
            </button>
          </div>
        )}

        {/* ── STATS ── */}
        {tab === "stats" && (
          <div style={s.screen}>
            <div style={s.addHeader}>Статистика</div>

            <div style={s.statCard}>
              <div style={s.statCardTitle}>📊 Расходы по категориям</div>
              {expCats.length === 0 && <div style={s.empty}>Нет данных</div>}
              {expCats.map(c => (
                <div key={c.id} style={s.statRow}>
                  <div style={s.statRowTop}>
                    <span>{c.icon} {c.label}</span>
                    <span style={{ color: "#fc5c65", fontWeight: 700 }}>{formatNum(c.total)}</span>
                  </div>
                  <div style={s.barBg}>
                    <div className="bar-fill" style={{ ...s.barFill, width: `${(c.total/maxExp)*100}%`, background: c.color }}/>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ ...s.statCard, marginTop: 12 }}>
              <div style={s.statCardTitle}>📈 Доходы по категориям</div>
              {incCats.length === 0 && <div style={s.empty}>Нет данных</div>}
              {incCats.map(c => (
                <div key={c.id} style={s.statRow}>
                  <div style={s.statRowTop}>
                    <span>{c.icon} {c.label}</span>
                    <span style={{ color: "#26de81", fontWeight: 700 }}>{formatNum(c.total)}</span>
                  </div>
                  <div style={s.barBg}>
                    <div className="bar-fill" style={{ ...s.barFill, width: `${(c.total/maxInc)*100}%`, background: c.color }}/>
                  </div>
                </div>
              ))}
            </div>

            {/* Savings rate */}
            <div style={{ ...s.statCard, marginTop: 12 }}>
              <div style={s.statCardTitle}>🎯 Норма сбережений</div>
              <div style={{ textAlign:"center", padding:"12px 0" }}>
                <div style={{ fontSize: 36, fontWeight: 900, color: totalIncome > 0 && balance >= 0 ? "#26de81" : "#fc5c65" }}>
                  {totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0}%
                </div>
                <div style={{ color:"#888", fontSize:13, marginTop:4 }}>от общего дохода</div>
              </div>
              <div style={s.barBg}>
                <div className="bar-fill" style={{
                  ...s.barFill,
                  width: totalIncome > 0 ? `${Math.max(0,Math.min(100,Math.round((balance/totalIncome)*100)))}%` : "0%",
                  background: balance >= 0 ? "linear-gradient(90deg,#20bf6b,#26de81)" : "linear-gradient(90deg,#fc5c65,#ff6b6b)"
                }}/>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Nav */}
        <div style={s.nav}>
          {[
            { id:"home", icon:"🏠", label:"Главная" },
            { id:"add", icon:"➕", label:"Добавить" },
            { id:"stats", icon:"📊", label:"Статистика" },
          ].map(n => (
            <button key={n.id} className="tab-btn" style={{ ...s.navBtn, ...(tab===n.id ? s.navBtnActive : {}) }}
              onClick={() => setTab(n.id)}>
              <span style={{ fontSize: n.id==="add" && tab!=="add" ? 22 : 20 }}>{n.icon}</span>
              <span style={s.navLabel}>{n.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const s = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Nunito', sans-serif",
    padding: 20,
  },
  phone: {
    width: 390,
    height: 780,
    background: "#0d0d0d",
    borderRadius: 44,
    border: "2px solid #222",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    boxShadow: "0 40px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
  },
  toast: {
    position: "absolute",
    bottom: 90,
    left: "50%",
    transform: "translateX(-50%)",
    background: "#1e1e1e",
    color: "#fff",
    padding: "10px 22px",
    borderRadius: 30,
    fontSize: 13,
    fontWeight: 700,
    zIndex: 100,
    border: "1px solid #333",
    animation: "toastIn 0.3s ease",
    whiteSpace: "nowrap",
    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
  },
  screen: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 16px 16px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  headerCard: {
    background: "linear-gradient(135deg,#1a1a2e,#16213e)",
    borderRadius: 24,
    padding: "20px 20px 16px",
    border: "1px solid #ffffff0d",
  },
  headerTop: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 },
  headerLabel: { color:"#888", fontSize:12, fontWeight:600, textTransform:"uppercase", letterSpacing:1, marginBottom:6 },
  balanceNum: { fontSize:34, fontWeight:900, letterSpacing:-1 },
  avatar: { width:44, height:44, background:"#1e1e2e", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, border:"1px solid #333" },
  summaryRow: { display:"flex", gap:0, background:"#ffffff08", borderRadius:16, overflow:"hidden" },
  summaryBox: { flex:1, display:"flex", alignItems:"center", gap:10, padding:"12px 14px" },
  dot: { width:8, height:8, borderRadius:"50%", flexShrink:0 },
  summaryLabel: { color:"#666", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:0.8 },
  summaryVal: { fontSize:16, fontWeight:800, marginTop:2 },
  divider: { width:1, background:"#ffffff10" },
  filterRow: { display:"flex", gap:8 },
  filterBtn: { flex:1, padding:"8px 0", borderRadius:12, background:"#1a1a1a", border:"1px solid #2a2a2a", color:"#666", fontSize:13, fontWeight:700, cursor:"pointer", transition:"all 0.2s" },
  filterActive: { background:"#1e2a3a", border:"1px solid #4a90d9", color:"#4a90d9" },
  txList: { display:"flex", flexDirection:"column", gap:8, flex:1 },
  empty: { textAlign:"center", color:"#444", fontSize:15, padding:"40px 0" },
  txRow: {
    display:"flex", alignItems:"center", gap:12,
    background:"#111", borderRadius:18,
    padding:"12px 14px",
    border:"1px solid #1e1e1e",
    position:"relative",
    transition:"background 0.2s",
  },
  txIcon: { width:44, height:44, borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 },
  txInfo: { flex:1, minWidth:0 },
  txNote: { color:"#e8e8e8", fontSize:14, fontWeight:700, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" },
  txMeta: { color:"#555", fontSize:12, marginTop:2 },
  txRight: { display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 },
  txAmount: { fontSize:15, fontWeight:800 },
  delBtn: { opacity:0, background:"none", border:"none", color:"#555", cursor:"pointer", fontSize:11, fontWeight:700, padding:"2px 4px", transition:"opacity 0.2s" },
  // Add screen
  addHeader: { color:"#fff", fontSize:22, fontWeight:900, letterSpacing:-0.5, marginBottom:4 },
  typeToggle: { display:"flex", gap:8 },
  typeBtn: { flex:1, padding:"12px 0", borderRadius:16, background:"#1a1a1a", border:"2px solid #2a2a2a", color:"#666", fontSize:14, fontWeight:800, cursor:"pointer", transition:"all 0.2s" },
  typeBtnActive: { border:"2px solid transparent", color:"#fff" },
  amountCard: { background:"#111", borderRadius:20, padding:"16px 20px", border:"1px solid #222" },
  amountLabel: { color:"#555", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:8 },
  amountInput: { color:"#fff", fontSize:38, fontWeight:900, width:"100%", letterSpacing:-1 },
  sectionLabel: { color:"#555", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:1 },
  catGrid: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 },
  catChip: { background:"#111", border:"2px solid #222", borderRadius:14, padding:"10px 4px", display:"flex", flexDirection:"column", alignItems:"center", gap:4, cursor:"pointer", transition:"all 0.2s" },
  catChipIcon: { fontSize:22 },
  catChipLabel: { fontSize:10, fontWeight:700, textAlign:"center" },
  noteInput: { background:"#111", border:"1px solid #222", borderRadius:14, padding:"13px 16px", color:"#fff", fontSize:14, width:"100%", fontFamily:"inherit" },
  dateInput: { background:"#111", border:"1px solid #222", borderRadius:14, padding:"13px 16px", color:"#aaa", fontSize:14, width:"100%", fontFamily:"inherit", colorScheme:"dark" },
  addSubmit: { borderRadius:18, padding:"16px 0", color:"#fff", fontSize:16, fontWeight:900, cursor:"pointer", border:"none", letterSpacing:0.5, boxShadow:"0 8px 24px rgba(0,0,0,0.4)", marginTop:4 },
  // Stats
  statCard: { background:"#111", borderRadius:20, padding:"16px", border:"1px solid #1e1e1e" },
  statCardTitle: { color:"#ccc", fontSize:14, fontWeight:800, marginBottom:14 },
  statRow: { marginBottom:12 },
  statRowTop: { display:"flex", justifyContent:"space-between", color:"#ddd", fontSize:13, fontWeight:700, marginBottom:6 },
  barBg: { height:6, background:"#1e1e1e", borderRadius:99, overflow:"hidden" },
  barFill: { height:"100%", borderRadius:99 },
  // Nav
  nav: { display:"flex", background:"#0a0a0a", borderTop:"1px solid #1a1a1a", padding:"10px 0 16px" },
  navBtn: { flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4, background:"none", border:"none", cursor:"pointer", transition:"all 0.15s" },
  navBtnActive: {},
  navLabel: { fontSize:10, fontWeight:700, color:"#555" },
};