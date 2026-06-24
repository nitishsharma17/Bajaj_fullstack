import { useEffect, useState } from "react";
import InputForm from "./components/InputForm.jsx";
import HierarchyCard from "./components/HierarchyCard.jsx";
import SummarySection from "./components/SummarySection.jsx";
import TagList from "./components/TagList.jsx";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export default function App() {
  const [dark, setDark] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const handleSubmit = async (data, parseError) => {
    if (parseError) {
      setError(parseError);
      setResponse(null);
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const url = `${API_URL}/bfhl`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });

      const body = await res.json();

      if (!res.ok) {
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      setResponse(body);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-surface-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              BFHL Hierarchy Builder
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Chitkara Full Stack Engineering Challenge — Round 1
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            {dark ? "Light" : "Dark"} mode
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <InputForm
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          loading={loading}
        />

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
            <p className="font-semibold">Error</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}

        {response && (
          <div className="space-y-6">
            <section className="card">
              <h2 className="mb-4 text-xl font-semibold">Student Info</h2>
              <dl className="grid gap-3 sm:grid-cols-3">
                <div>
                  <dt className="text-sm text-slate-500 dark:text-slate-400">User ID</dt>
                  <dd className="font-mono font-medium">{response.user_id}</dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500 dark:text-slate-400">Email</dt>
                  <dd className="font-mono text-sm">{response.email_id}</dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500 dark:text-slate-400">Roll Number</dt>
                  <dd className="font-mono font-medium">{response.college_roll_number}</dd>
                </div>
              </dl>
            </section>

            <SummarySection summary={response.summary} />

            <TagList
              title="Invalid Entries"
              items={response.invalid_entries}
              variant="red"
            />
            <TagList
              title="Duplicate Edges"
              items={response.duplicate_edges}
              variant="orange"
            />

            <section>
              <h2 className="mb-4 text-xl font-semibold">
                Hierarchies ({response.hierarchies?.length ?? 0})
              </h2>
              {response.hierarchies?.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No hierarchies found.
                </p>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {response.hierarchies.map((h, i) => (
                    <HierarchyCard key={`${h.root}-${i}`} hierarchy={h} index={i} />
                  ))}
                </div>
              )}
            </section>

            <details className="card">
              <summary className="cursor-pointer font-semibold">
                Raw JSON Response
              </summary>
              <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-emerald-300">
                {JSON.stringify(response, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        POST <code className="font-mono">/bfhl</code> · Node.js + Express + React
      </footer>
    </div>
  );
}
