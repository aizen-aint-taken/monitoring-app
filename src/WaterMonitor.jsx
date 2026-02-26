import { useState, useEffect } from "react";
import logo from "./assets/SAN-ISIDRO-LOGO-copy.jpg";

const initialData = [
  { id: 1, timeStamp: "11:12:12", date: "1/12/26", collectedWater: "234.25 ml", cercanaeCount: 16.2 },
  { id: 2, timeStamp: "12:42:45", date: "1/12/26", collectedWater: "25256 ml", cercanaeCount: 17 },
  { id: 3, timeStamp: "12:42:45", date: "1/12/26", collectedWater: "278 ml", cercanaeCount: 18.3 },
  { id: 4, timeStamp: "12:59:01", date: "1/12/26", collectedWater: "312 ml", cercanaeCount: 19.4 },
  { id: 5, timeStamp: "1:11:18", date: "1/12/26", collectedWater: "415", cercanaeCount: 64.1 },
  { id: 6, timeStamp: "2:12:14", date: "1/12/26", collectedWater: "412", cercanaeCount: 73 },
];

const RISK_LEVELS = {
  low: { label: "Low", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  moderate: { label: "Moderate", color: "bg-amber-100 text-amber-700 border-amber-200" },
  high: { label: "High", color: "bg-red-100 text-red-700 border-red-200" },
};

function getRisk(count) {
  if (count < 20) return "low";
  if (count < 50) return "moderate";
  return "high";
}

function LoadingDots() {
  return (
    <div className="flex items-center justify-center gap-1 py-6">
      <span className="text-xs text-slate-400 mr-2 tracking-widest uppercase">Loading</span>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400"
          style={{ animation: "bounce 1.4s infinite ease-in-out", animationDelay: `${i * 0.15}s` }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.4); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function Modal({ open, onClose, onSave, editData }) {
  const [form, setForm] = useState(
    editData || { timeStamp: "", date: "", collectedWater: "", cercanaeCount: "" }
  );
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(editData || { timeStamp: "", date: "", collectedWater: "", cercanaeCount: "" });
    setError("");
  }, [editData, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          {editData ? "Edit Record" : "Add New Record"}
        </h2>
        <div className="space-y-3">
          {[
            { label: "Time Stamp", key: "timeStamp", placeholder: "e.g. 11:12:12" },
            { label: "Date", key: "date", placeholder: "e.g. 1/12/26" },
            { label: "Collected Water", key: "collectedWater", placeholder: "e.g. 234.25 ml" },
            { label: "Cercanae Count", key: "cercanaeCount", placeholder: "e.g. 16.2", type: "number" },
          ].map(({ label, key, placeholder, type }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
              <input
                type={type || "text"}
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
          ))}
        </div>
        {error && (
          <p className="text-xs text-red-500 font-medium mt-3 text-center">{error}</p>
        )}
        <div className="flex gap-2 mt-3">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50">
            Cancel
          </button>
          <button
            onClick={() => {
              if (!form.timeStamp.trim() || !form.date.trim() || !form.collectedWater.trim() || !String(form.cercanaeCount).trim()) {
                setError("All fields are required.");
                return;
              }
              setError("");
              onSave(form);
              onClose();
            }}
            className="flex-1 py-2 rounded-lg bg-cyan-500 text-white text-sm font-semibold hover:bg-cyan-600"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WaterMonitor() {
  const [records, setRecords] = useState(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterRisk, setFilterRisk] = useState("all");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = now.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const formattedDate = now.toLocaleDateString("en-PH", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const filtered = records.filter((r) => {
    const matchSearch =
      r.timeStamp.includes(search) ||
      r.date.includes(search) ||
      String(r.cercanaeCount).includes(search);
    const matchRisk = filterRisk === "all" || getRisk(r.cercanaeCount) === filterRisk;
    return matchSearch && matchRisk;
  });

  const avgCount = records.length
    ? (records.reduce((a, b) => a + Number(b.cercanaeCount), 0) / records.length).toFixed(1)
    : 0;
  const highRiskCount = records.filter((r) => getRisk(r.cercanaeCount) === "high").length;

  const handleSave = (form) => {
    if (editRecord) {
      setRecords(records.map((r) =>
        r.id === editRecord.id ? { ...r, ...form, cercanaeCount: Number(form.cercanaeCount) } : r
      ));
    } else {
      setRecords([...records, { ...form, id: Date.now(), cercanaeCount: Number(form.cercanaeCount) }]);
    }
    setEditRecord(null);
  };

  const confirmDelete = () => {
    setRecords(records.filter((r) => r.id !== confirmId));
    setConfirmId(null);
  };

  const tableHead = (
    <thead>
      <tr className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white">
        {["Time Stamp", "Date", "Collected Water", "Cercanae Count", "Risk", "Actions"].map((h) => (
          <th key={h} className="text-left px-4 py-3 font-semibold text-xs tracking-wide whitespace-nowrap">{h}</th>
        ))}
      </tr>
    </thead>
  );

  const tableRows = filtered.map((r, i) => {
    const risk = RISK_LEVELS[getRisk(r.cercanaeCount)];
    return (
      <tr key={r.id} className={`border-t border-slate-50 hover:bg-cyan-50/50 transition-colors ${i % 2 === 0 ? "" : "bg-slate-50/50"}`}>
        <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">{r.timeStamp}</td>
        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.date}</td>
        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{r.collectedWater}</td>
        <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{r.cercanaeCount}</td>
        <td className="px-4 py-3 whitespace-nowrap">
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${risk.color}`}>{risk.label}</span>
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          <div className="flex gap-2">
            <button onClick={() => { setEditRecord(r); setModalOpen(true); }} className="text-xs text-cyan-600 hover:text-cyan-800 font-medium">Edit</button>
            <button onClick={() => setConfirmId(r.id)} className="text-xs text-red-400 hover:text-red-600 font-medium">Del</button>
          </div>
        </td>
      </tr>
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-teal-50 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur border-b border-cyan-100 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <img src={logo} alt="San Isidro Official Seal" className="w-12 h-12 rounded-full object-cover shadow border-2 border-yellow-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-slate-800 leading-tight truncate">Brgy. San Isidro, Bislig City</h1>
            <p className="text-xs text-slate-400">Barangay Health Center — Water Monitor</p>
          </div>
          <button
            onClick={() => { setEditRecord(null); setModalOpen(true); }}
            className="bg-cyan-500 hover:bg-cyan-600 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow transition-colors whitespace-nowrap"
          >
            + Add
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">

        {/* Real-Time Clock */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-0.5">Current Date</p>
            <p className="text-sm font-semibold text-slate-700">{formattedDate}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-0.5">Current Time</p>
            <p className="text-3xl font-extrabold font-mono bg-gradient-to-r from-cyan-500 to-teal-500 bg-clip-text text-transparent">{formattedTime}</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total Records", value: records.length, accent: "from-blue-400 to-cyan-400" },
            { label: "Avg. Cercanae", value: avgCount, accent: "from-teal-400 to-emerald-400" },
            { label: "High Risk", value: highRiskCount, accent: "from-rose-400 to-red-400" },
          ].map(({ label, value, accent }) => (
            <div key={label} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-3 text-center">
              <div className={`text-2xl font-extrabold bg-gradient-to-r ${accent} bg-clip-text text-transparent`}>{value}</div>
              <div className="text-xs text-slate-400 mt-0.5 leading-tight">{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Search by time, date, or count..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 bg-white"
          />
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 bg-white"
          >
            <option value="all">All Risk Levels</option>
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Table - Desktop */}
        <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            {tableHead}
            <tbody>
              {tableRows}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400 text-sm">No records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table - Mobile (swipeable) */}
        <div className="sm:hidden">
          <p className="text-xs text-slate-400 mb-1 text-right pr-1">← swipe to see more →</p>
          <div className="overflow-x-auto rounded-2xl shadow-sm border border-slate-100 bg-white" style={{ WebkitOverflowScrolling: "touch" }}>
            <table className="text-sm" style={{ minWidth: "580px", width: "100%" }}>
              {tableHead}
              <tbody>
                {tableRows}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-8 text-slate-400 text-sm">No records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <LoadingDots />
      </main>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditRecord(null); }}
        onSave={handleSave}
        editData={editRecord}
      />

      {/* Delete Confirmation Dialog */}
      {confirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6 text-red-500">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4h6v2" />
              </svg>
            </div>
            <h2 className="text-base font-bold text-slate-800 mb-1">Delete Record?</h2>
            <p className="text-sm text-slate-400 mb-5">This action cannot be undone. Are you sure you want to delete this record?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmId(null)}
                className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600"

              >
                Yes, Delete 
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}