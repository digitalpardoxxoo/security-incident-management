import { AlertTriangle, LoaderCircle } from "lucide-react";

export function Badge({ value }) {
  const colors = {
    Critical: "border-red-500/30 bg-red-500/10 text-red-300",
    High: "border-orange-500/30 bg-orange-500/10 text-orange-300",
    Medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
    Low: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    New: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    Investigating: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    Resolved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  };
  return (
    <span className={`inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${colors[value] || "border-slate-600 text-slate-300"}`}>
      {value}
    </span>
  );
}

export function Loading() {
  return (
    <div className="flex min-h-48 items-center justify-center text-slate-400">
      <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading...
    </div>
  );
}

export function ErrorState({ message, retry }) {
  return (
    <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-5 text-red-200">
      <div className="flex items-center gap-2"><AlertTriangle className="h-5 w-5" />{message}</div>
      {retry && <button className="mt-3 text-sm text-red-300 underline" onClick={retry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title, text }) {
  return (
    <div className="rounded-lg border border-dashed border-line py-12 text-center">
      <p className="font-semibold text-slate-200">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
    </div>
  );
}
