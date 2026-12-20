import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";
import { incidentApi } from "../services/api";
import { Badge, EmptyState, ErrorState, Loading } from "../components/UI";

export default function Incidents() {
  const [params, setParams] = useSearchParams();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [demoError, setDemoError] = useState("");
  const [demoMessage, setDemoMessage] = useState("");
  const [loadingDemo, setLoadingDemo] = useState(false);

  const query = {
    search: params.get("search") || "",
    severity: params.get("severity") || "",
    status: params.get("status") || "",
    sort: params.get("sort") || "newest",
  };

  async function load() { setLoading(true); setError(""); try { const res = await incidentApi.list(query); setIncidents(res.data.data); } catch (err) { setError(err.response?.data?.message || "Unable to load incidents"); } finally { setLoading(false); } }
  useEffect(() => { load(); }, [params]);

  async function loadDemoData() {
    setLoadingDemo(true);
    setDemoError("");
    setDemoMessage("");
    try {
      const res = await incidentApi.loadDemoData();
      setDemoMessage(
        res.data.count
          ? `Added ${res.data.count} demo incidents. Existing incidents were kept.`
          : "Demo incidents are already loaded."
      );
      await load();
    } catch (err) {
      if (err.response?.status === 409) {
        await load();
      } else {
        setDemoError(err.response?.data?.message || "Unable to load demo incidents");
      }
    } finally {
      setLoadingDemo(false);
    }
  }

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  }
  function clear() { setParams({}); }
  const hasFilters = Boolean(query.search || query.severity || query.status);

  return (
    <div className="mx-auto max-w-[1500px] p-5 pt-16 lg:p-8 lg:pt-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Incident Queue</p><h1 className="mt-1 text-2xl font-bold">Incidents</h1></div><div className="flex flex-wrap gap-2">{!hasFilters && <button type="button" onClick={loadDemoData} disabled={loadingDemo} className="rounded-lg border border-cyan/40 px-4 py-2.5 text-sm font-semibold text-cyan hover:bg-cyan/10 disabled:opacity-60">{loadingDemo ? "Adding demo incidents..." : "Add 7 demo incidents"}</button>}<Link to="/incidents/new" className="flex items-center gap-2 rounded-lg bg-cyan px-4 py-2.5 text-sm font-bold text-[#07110f]"><Plus className="h-4 w-4" />Create incident</Link></div></div>
      {demoMessage && <p role="status" className="mb-4 text-sm text-emerald-300">{demoMessage}</p>}
      {demoError && <p role="alert" className="mb-4 text-sm text-red-300">{demoError}</p>}
      <div className="mb-4 grid gap-3 rounded-xl border border-line bg-panel p-3 md:grid-cols-[minmax(180px,1fr)_160px_160px_150px_auto]">
        <label className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" /><input value={query.search} onChange={(e) => update("search", e.target.value)} placeholder="Search incident title..." className="input pl-9" /></label>
        <select value={query.severity} onChange={(e) => update("severity", e.target.value)} className="input"><option value="">All severities</option>{["Critical","High","Medium","Low"].map((v) => <option key={v}>{v}</option>)}</select>
        <select value={query.status} onChange={(e) => update("status", e.target.value)} className="input"><option value="">All statuses</option>{["New","Investigating","Resolved"].map((v) => <option key={v}>{v}</option>)}</select>
        <select value={query.sort} onChange={(e) => update("sort", e.target.value)} className="input"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
        <button onClick={clear} className="flex items-center justify-center gap-1 rounded-lg border border-line px-3 text-sm text-slate-400 hover:text-white"><X className="h-4 w-4" />Clear</button>
      </div>
      {loading ? <Loading /> : error ? <ErrorState message={error} retry={load} /> : !incidents.length ? (
        <EmptyState
          title={hasFilters ? "No incidents found" : "No incidents yet"}
          text={hasFilters ? "Adjust filters or create a new incident." : "Create an incident or add fictional demo data."}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full min-w-[900px] text-left"><thead className="border-b border-line text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Incident</th><th className="px-4 py-3">Severity</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Affected IP</th><th className="px-4 py-3">Analyst</th><th className="px-4 py-3">Reported</th></tr></thead>
            <tbody className="divide-y divide-line">{incidents.map((incident) => <tr key={incident._id} className="text-sm hover:bg-white/[0.02]"><td className="px-5 py-4"><Link to={`/incidents/${incident._id}`} className="font-medium hover:text-cyan">{incident.title}</Link><p className="mt-1 text-xs text-slate-500">{incident.category}</p></td><td className="px-4 py-4"><Badge value={incident.severity} /></td><td className="px-4 py-4"><Badge value={incident.status} /></td><td className="px-4 py-4 font-mono text-xs text-slate-300">{incident.affectedIp}</td><td className="px-4 py-4 text-slate-300">{incident.assignedAnalyst}</td><td className="px-4 py-4 text-slate-400">{new Date(incident.reportedAt).toLocaleString()}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
