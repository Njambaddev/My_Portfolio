import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../components/api";
import keycloak from "../keycloak";

export default function TicketsSupervisor() {
  const navigate = useNavigate();
  const tokenParsed = keycloak.tokenParsed;
  const authenticated = keycloak.authenticated;
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [includeClosed, setIncludeClosed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");



  useEffect(() => {
    let cancel = false;
    async function run() {
      setLoading(true);
      setErr("");
      try {
        const r = await api.get("/znuny/supervisor/tickets", {
          params: { page, page_size: pageSize, include_closed: includeClosed ? 1 : 0 },
        });
        if (!cancel) setRows(Array.isArray(r.data?.items) ? r.data.items : []);
      } catch (e) {
        if (!cancel) setErr(e.message || "Failed to load supervisor tickets");
      } finally {
        if (!cancel) setLoading(false);
      }
    }
    run();
    return () => { cancel = true; };
  }, [ page, pageSize, includeClosed]);


  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            className="accent-slate-600"
            checked={includeClosed}
            onChange={(e) => setIncludeClosed(e.target.checked)}
          />
          <span>Include closed</span>
        </label>
        <select
          value={pageSize}
          onChange={(e) => { setPage(1); setPageSize(Number(e.target.value)); }}
          className="border rounded px-2 py-1"
        >
          {[10, 25, 50, 100].map(n => <option key={n} value={n}>{n} / page</option>)}
        </select>
        <button
          className="ml-auto px-3 py-1 rounded bg-slate-800 text-white disabled:opacity-50"
          onClick={() => setPage(1)}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {err && <div className="text-red-600">{err}</div>}

      <div className="overflow-x-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-3 py-2 w-24">Ticket ID</th>
              <th className="text-left px-3 py-2">Title</th>
              <th className="text-left px-3 py-2 w-48">Queue</th>
              <th className="text-left px-3 py-2 w-36">State</th>
              <th className="text-left px-3 py-2 w-36">Priority</th>
              <th className="text-left px-3 py-2 w-48">Owner</th>
            </tr>
          </thead>
          <tbody>
            {!loading && rows.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-6 text-slate-500">No tickets.</td></tr>
            )}
            {rows.map((t) => (
              <tr
                key={t.ticket_id}
                className="border-t hover:bg-slate-50 cursor-pointer"
                onClick={() => navigate(`/tickets/${t.ticket_id}`)}
              >
                <td className="px-3 py-2">{t.ticket_id}</td>
                <td className="px-3 py-2">{t.title}</td>
                <td className="px-3 py-2">{t.queue}</td>
                <td className="px-3 py-2">{t.state}</td>
                <td className="px-3 py-2">{t.priority}</td>
                <td className="px-3 py-2">{t.owner}</td>
              </tr>
            ))}
            {loading && (
              <tr><td colSpan={6} className="px-3 py-6 text-slate-500">Loading…</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
