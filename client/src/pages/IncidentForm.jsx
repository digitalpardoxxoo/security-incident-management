import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { incidentApi } from "../services/api";
import { ErrorState, Loading } from "../components/UI";

const empty = { title: "", description: "", severity: "Medium", status: "New", affectedIp: "", category: "", assignedAnalyst: "", reportedAt: new Date().toISOString().slice(0, 16) };

export default function IncidentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    incidentApi.get(id).then((res) => {
      const item = res.data.data.incident;
      setForm({ ...item, reportedAt: item.reportedAt ? new Date(item.reportedAt).toISOString().slice(0, 16) : "" });
    }).catch((err) => setError(err.response?.data?.message || "Unable to load incident")).finally(() => setLoading(false));
  }, [id]);

  function change(e) { setForm((current) => ({ ...current, [e.target.name]: e.target.value })); }
  async function submit(e) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const payload = { ...form, reportedAt: new Date(form.reportedAt).toISOString() };
      const res = id ? await incidentApi.update(id, payload) : await incidentApi.create(payload);
      navigate(`/incidents/${res.data.data._id}`);
    } catch (err) { setError(err.response?.data?.message || "Unable to save incident"); }
    finally { setSaving(false); }
  }

  if (loading) return <Loading />;
  return (
    <div className="mx-auto max-w-4xl p-5 pt-16 lg:p-8 lg:pt-8">
      <Link to={id ? `/incidents/${id}` : "/incidents"} className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4" />Back</Link>
      <div className="rounded-xl border border-line bg-panel">
        <div className="border-b border-line px-6 py-5"><p className="text-xs uppercase tracking-[0.18em] text-cyan">{id ? "Update record" : "New incident"}</p><h1 className="mt-1 text-xl font-bold">{id ? "Edit incident" : "Create incident"}</h1></div>
        <form onSubmit={submit} className="grid gap-5 p-6 md:grid-cols-2">
          {error && <div className="md:col-span-2"><ErrorState message={error} /></div>}
          <Field label="Incident title" className="md:col-span-2"><input name="title" value={form.title} onChange={change} required maxLength={160} className="input" placeholder="Describe the incident" /></Field>
          <Field label="Description" className="md:col-span-2"><textarea name="description" value={form.description} onChange={change} required rows={4} maxLength={5000} className="input resize-y" placeholder="Provide relevant context and evidence" /></Field>
          <Field label="Severity"><select name="severity" value={form.severity} onChange={change} className="input">{["Critical","High","Medium","Low"].map((v) => <option key={v}>{v}</option>)}</select></Field>
          <Field label="Status"><select name="status" value={form.status} onChange={change} className="input">{["New","Investigating","Resolved"].map((v) => <option key={v}>{v}</option>)}</select></Field>
          <Field label="Affected IP address"><input name="affectedIp" value={form.affectedIp} onChange={change} required className="input font-mono" placeholder="10.24.8.16" /></Field>
          <Field label="Category"><input name="category" value={form.category} onChange={change} required className="input" placeholder="Malware, Phishing, Policy..." /></Field>
          <Field label="Assigned analyst"><input name="assignedAnalyst" value={form.assignedAnalyst} onChange={change} required className="input" placeholder="Analyst name" /></Field>
          <Field label="Date reported"><input name="reportedAt" type="datetime-local" value={form.reportedAt} onChange={change} required className="input" /></Field>
          <div className="flex justify-end gap-3 border-t border-line pt-5 md:col-span-2"><Link to={id ? `/incidents/${id}` : "/incidents"} className="rounded-lg border border-line px-4 py-2.5 text-sm hover:bg-white/5">Cancel</Link><button disabled={saving} className="flex items-center gap-2 rounded-lg bg-cyan px-4 py-2.5 text-sm font-bold text-[#07110f] disabled:opacity-60"><Save className="h-4 w-4" />{saving ? "Saving..." : "Save incident"}</button></div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, className = "", children }) {
  return <label className={`block ${className}`}><span className="mb-2 block text-sm font-medium text-slate-300">{label}</span>{children}</label>;
}
