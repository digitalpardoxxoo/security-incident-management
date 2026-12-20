import { Link } from "react-router-dom";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ClipboardList,
  FilePlus2,
  Search,
  ShieldAlert,
  UserRoundCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const severityData = [
  { name: "Critical", value: 2, color: "#ef4444" },
  { name: "High", value: 3, color: "#f97316" },
  { name: "Medium", value: 2, color: "#eab308" },
  { name: "Low", value: 1, color: "#38bdf8" },
];

const statusData = [
  { name: "New", value: 2, color: "#38bdf8" },
  { name: "Investigating", value: 3, color: "#8b5cf6" },
  { name: "Resolved", value: 3, color: "#10b981" },
];

const workflow = [
  {
    number: "01",
    title: "Report",
    description: "Capture what happened, where it happened and who is responding.",
    icon: FilePlus2,
  },
  {
    number: "02",
    title: "Triage",
    description: "Review severity and status to prioritize the work that needs attention.",
    icon: ShieldAlert,
  },
  {
    number: "03",
    title: "Investigate",
    description: "Keep analyst notes and status changes together in the incident record.",
    icon: Search,
  },
  {
    number: "04",
    title: "Resolve",
    description: "Mark the incident resolved and keep its activity history for review.",
    icon: UserRoundCheck,
  },
];

const features = [
  {
    title: "Incident queue",
    text: "Search and filter incidents by severity or status, then sort by report time.",
    icon: ClipboardList,
  },
  {
    title: "Investigation record",
    text: "See affected IP, category, assigned analyst, notes and a chronological activity timeline.",
    icon: Activity,
  },
  {
    title: "Team visibility",
    text: "Use summary counts and charts to understand current workload at a glance.",
    icon: UserRoundCheck,
  },
];

export default function Guide() {
  return (
    <div className="mx-auto max-w-[1500px] p-5 pt-16 lg:p-8 lg:pt-8">
      <header className="rounded-2xl border border-line bg-panel p-6 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">SentinelDesk guide</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
          Security incidents, from first report to resolution.
        </h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-400">
          SentinelDesk gives security teams one place to log incidents, prioritize response,
          record investigation notes and see what still needs attention.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/incidents/new" className="rounded-lg bg-cyan px-4 py-2.5 text-sm font-bold text-[#07110f]">
            Create an incident
          </Link>
          <Link to="/" className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold hover:bg-white/5">
            View operations overview
          </Link>
        </div>
      </header>

      <section className="mt-8" aria-labelledby="workflow-heading">
        <SectionHeading
          eyebrow="How the workflow moves"
          title="A clear path through incident response"
          description="Each stage keeps essential context attached to the incident so responders can pick up where the last update left off."
          id="workflow-heading"
        />
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {workflow.map(({ number, title, description, icon: Icon }, index) => (
            <div key={number} className="relative rounded-xl border border-line bg-panel p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-cyan">{number}</span>
                <Icon className="h-5 w-5 text-cyan" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
              {index < workflow.length - 1 && (
                <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-slate-500 md:block" aria-hidden="true" />
              )}
              {index < workflow.length - 1 && (
                <ArrowDown className="absolute -bottom-3 left-1/2 z-10 h-5 w-5 -translate-x-1/2 text-slate-500 md:hidden" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-9" aria-labelledby="charts-heading">
        <SectionHeading
          eyebrow="Reading the dashboard"
          title="Turn incident records into a quick status check"
          description="These example charts show the kinds of questions the live operations dashboard answers."
          id="charts-heading"
        />
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <ChartCard title="How severe is the current workload?" description="Incidents grouped by severity help teams spot urgent cases.">
            <div className="h-56" role="img" aria-label="Example incident counts: 2 critical, 3 high, 2 medium and 1 low">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={severityData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>
                    {severityData.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#101721", border: "1px solid #202a38" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ChartLegend data={severityData} />
          </ChartCard>
          <ChartCard title="Where are incidents in the response process?" description="Status totals show what is new, being investigated or resolved.">
            <div className="h-56" role="img" aria-label="Example status counts: 2 new, 3 investigating and 3 resolved">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} layout="vertical" margin={{ left: 12, right: 12 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "#ffffff08" }} contentStyle={{ background: "#101721", border: "1px solid #202a38" }} />
                  <Bar dataKey="value" name="Incidents" radius={[0, 5, 5, 0]}>
                    {statusData.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ChartLegend data={statusData} />
          </ChartCard>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Illustrative values shown here. The Operations Overview charts use your connected incident data.
        </p>
      </section>

      <section className="mt-9" aria-labelledby="features-heading">
        <SectionHeading
          eyebrow="What you can find"
          title="The details responders need, in one place"
          description="Open an incident to move from the queue into its full investigation record."
          id="features-heading"
        />
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {features.map(({ title, text, icon: Icon }) => (
            <article key={title} className="rounded-xl border border-line bg-panel p-5">
              <Icon className="h-5 w-5 text-cyan" aria-hidden="true" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, id }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}

function ChartCard({ title, description, children }) {
  return (
    <article className="rounded-xl border border-line bg-panel p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
      <div className="mt-2">{children}</div>
    </article>
  );
}

function ChartLegend({ data }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
      {data.map((item) => (
        <li key={item.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
          {item.name}: {item.value}
        </li>
      ))}
    </ul>
  );
}
