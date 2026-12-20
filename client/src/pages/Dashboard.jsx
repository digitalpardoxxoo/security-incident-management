import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, FolderOpen, Siren } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";
import { incidentApi } from "../services/api";
import { Badge, EmptyState, ErrorState, Loading } from "../components/UI";

const colors = { Critical: "#ef4444", High: "#f97316", Medium: "#eab308", Low: "#38bdf8", New: "#38bdf8", Investigating: "#8b5cf6", Resolved: "#10b981" };

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await incidentApi.dashboard();
      setData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) return <Loading />;
  if (error) return <div className="p-6"><ErrorState message={error} retry={load} /></div>;

  const cards = [
    ["Total incidents", data.stats.total, Siren, "text-slate-100"],
    ["Open incidents", data.stats.open, FolderOpen, "text-sky-300"],
    ["Critical incidents", data.stats.critical, AlertTriangle, "text-red-300"],
    ["Resolved incidents", data.stats.resolved, CheckCircle2, "text-emerald-300"],
  ];

  return (
    <div className="mx-auto max-w-[1500px] p-5 pt-16 lg:p-8 lg:pt-8">
      <div className="mb-7 flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Security Operations</p><h1 className="mt-1 text-2xl font-bold">Operations overview</h1></div></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, color]) => (
          <div key={label} className="rounded-xl border border-line bg-panel p-5 shadow-panel">
            <div className="flex items-center justify-between"><p className="text-sm text-slate-400">{label}</p><Icon className={`h-5 w-5 ${color}`} /></div>
            <p className="mt-4 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <ChartCard title="Incidents by severity">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart><Pie data={data.severity} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>{data.severity.map((item) => <Cell key={item.name} fill={colors[item.name]} />)}</Pie><Tooltip contentStyle={{ background: "#101721", border: "1px solid #202a38" }} /></PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Incidents by status">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.status} layout="vertical" margin={{ left: 18 }}>{/* <XAxis type="number" /> */}<XAxis type="number" hide /><YAxis type="category" dataKey="name" width={90} tick={{ fill: "#94a3b8", fontSize: 12 }} /><Tooltip cursor={{ fill: "#ffffff08" }} contentStyle={{ background: "#101721", border: "1px solid #202a38" }} /><Bar dataKey="value" radius={[0, 5, 5, 0]}>{data.status.map((item) => <Cell key={item.name} fill={colors[item.name]} />)}</Bar></BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-semibold">Recently reported</h2><Link to="/incidents" className="text-sm text-cyan hover:underline">View all</Link></div>
        {data.recent.length ? (
          <div className="divide-y divide-line">
            {data.recent.map((incident) => (
              <Link key={incident._id} to={`/incidents/${incident._id}`} className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-white/[0.02]">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{incident.title}</p><p className="mt-1 text-xs text-slate-500">{incident.affectedIp} · {incident.category}</p></div>
                <Badge value={incident.severity} /><Badge value={incident.status} /><span className="w-24 text-right text-xs text-slate-500">{new Date(incident.reportedAt).toLocaleDateString()}</span>
              </Link>
            ))}
          </div>
        ) : <div className="p-5"><EmptyState title="No incidents reported" /></div>}
      </div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return <div className="rounded-xl border border-line bg-panel p-5"><h2 className="font-semibold">{title}</h2><div className="mt-2">{children}</div></div>;
}
