import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock3, Pencil, Trash2, Send } from "lucide-react";
import { incidentApi } from "../services/api";
import { Badge, EmptyState, ErrorState, Loading } from "../components/UI";

export default function IncidentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [activities, setActivities] = useState([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() { setLoading(true); setError(""); try { const res = await incidentApi.get(id); setIncident(res.data.data.incident); setActivities(res.data.data.activities); } catch (err) { setError(err.response?.data?.message || "Unable to load incident"); } finally { setLoading(false); } }
  useEffect(() => { load(); }, [id]);

  async function addNote(e) {
    e.preventDefault(); setError(""); setSuccess("");
    try { const res = await incidentApi.addNote(id, { text: note, analyst: incident.assignedAnalyst }); setIncident(res.data.data); setNote(""); setSuccess("Investigation note added"); await load(); } catch (err) { setError(err.response?.data?.message || "Unable to add note"); }
  }

  async function removeIncident() {
    if (!window.confirm("Delete this incident and all related activity records?")) return;
    try { await incidentApi.delete(id); navigate("/incidents"); } catch (err) { setError(err.response?.data?.message || "Unable to delete incident"); }
  }

  if (loading) return <Loading />;
  if (error && !incident) return <div className="p-6"><ErrorState message={error} retry={load} /></div>;
  if (!incident) return null;

  return (
    <div className="mx-auto max-w-[1500px] p-5 pt-16 lg:p-8 lg:pt-8">
      <Link to="/incidents" className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4" />All incidents</Link>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 flex gap-2"><Badge value={incident.severity} /><Badge value={incident.status} /></div><h1 className="text-2xl font-bold">{incident.title}</h1><p className="mt-1 text-sm text-slate-500">Incident ID {incident._id}</p></div><div className="flex gap-2"><Link to={`/incidents/${id}/edit`} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm hover:bg-white/5"><Pencil className="h-4 w-4" />Edit</Link><button onClick={removeIncident} className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"><Trash2 className="h-4 w-4" />Delete</button></div></div>
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      {success && <div className="mb-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm text-emerald-300">{success}</div>}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,.65fr)]">
        <div className="space-y-5">
          <section className="rounded-xl border border-line bg-panel p-5"><h2 className="font-semibold">Incident information</h2><p className="mt-4 text-sm leading-6 text-slate-300">{incident.description}</p><div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3"><Info label="Affected IP" value={incident.affectedIp} mono /><Info label="Category" value={incident.category} /><Info label="Assigned analyst" value={incident.assignedAnalyst} /><Info label="Reported" value={new Date(incident.reportedAt).toLocaleString()} /><Info label="Created" value={new Date(incident.createdAt).toLocaleString()} /><Info label="Last updated" value={new Date(incident.updatedAt).toLocaleString()} /></div></section>
          <section className="rounded-xl border border-line bg-panel p-5"><h2 className="font-semibold">Investigation notes</h2>{incident.investigationNotes?.length ? <div className="mt-4 space-y-3">{[...incident.investigationNotes].reverse().map((item, index) => <div key={item._id || index} className="rounded-lg border border-line bg-canvas/40 p-4"><p className="text-sm leading-6 text-slate-300">{item.text}</p><p className="mt-3 text-xs text-slate-500">{item.analyst} · {item.createdAt ? new Date(item.createdAt).toLocaleString() : "Just now"}</p></div>)}</div> : <div className="mt-4"><EmptyState title="No investigation notes" text="Add the first analyst note below." /></div>}<form onSubmit={addNote} className="mt-4"><textarea value={note} onChange={(e) => setNote(e.target.value)} required rows={3} maxLength={5000} className="input resize-y" placeholder="Document findings, evidence or next actions..." /><button className="mt-3 flex items-center gap-2 rounded-lg bg-cyan px-4 py-2.5 text-sm font-bold text-[#07110f]" disabled={!note.trim()}><Send className="h-4 w-4" />Add note</button></form></section>
        </div>
        <section className="h-fit rounded-xl border border-line bg-panel p-5"><h2 className="flex items-center gap-2 font-semibold"><Clock3 className="h-4 w-4 text-cyan" />Activity timeline</h2>{activities.length ? <div className="mt-5 space-y-0">{activities.map((activity, index) => <div key={activity._id} className="relative ml-2 border-l border-line pb-6 pl-5 last:pb-0"><span className="absolute -left-1.5 top-1 h-3 w-3 rounded-full border-2 border-panel bg-cyan" /><p className="text-sm font-medium">{activity.message}</p>{activity.previousValue && activity.newValue && <p className="mt-1 text-xs text-slate-500">{activity.previousValue} → {activity.newValue}</p>}<p className="mt-2 text-xs text-slate-500">{new Date(activity.createdAt).toLocaleString()}</p></div>)}</div> : <p className="mt-5 text-sm text-slate-500">No activity recorded.</p>}</section>
      </div>
    </div>
  );
}

function Info({ label, value, mono = false }) { return <div><p className="text-xs text-slate-500">{label}</p><p className={`mt-1 text-sm text-slate-200 ${mono ? "font-mono" : ""}`}>{value}</p></div>; }
