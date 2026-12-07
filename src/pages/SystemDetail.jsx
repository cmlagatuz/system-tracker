import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ref, remove } from "firebase/database";
import { db } from "../firebase.js";
import Badges from "../components/Badges.jsx";
import { useToast } from "../components/Toast.jsx";
import { SECTIONS, URL_KEYS, DATE_KEYS } from "../schema.js";
import { fmtDate, safeUrl } from "../utils.js";

function Row({ label, value, isUrl, full }) {
  if (!value) return null;
  return (
    <div className={full ? "full" : ""}>
      <small>{label}</small>
      <span>
        {isUrl && safeUrl(value)
          ? <a href={value} target="_blank" rel="noopener noreferrer">{value}</a>
          : value}
      </span>
    </div>
  );
}

export default function SystemDetail({ items }) {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const s = items[id];

  if (!s) return <Navigate to="/" replace />;

  async function del() {
    if (!window.confirm(`Delete “${s.name}”? This cannot be undone.`)) return;
    try {
      await remove(ref(db, "systems/" + id));
      toast("Deleted");
      nav("/");
    } catch (e) {
      toast("Delete failed: " + e.message);
    }
  }

  return (
    <>
      <p><Link to="/">← Back</Link></p>

      <div className="page-head">
        <div>
          <Badges item={s} />
          <h1>{s.name}</h1>
          <div className="muted">{s.clientName}</div>
        </div>
        <div className="actions">
          <Link className="btn primary" to={`/edit/${id}`}>✏️ Edit</Link>
          <button className="btn danger" onClick={del}>🗑 Delete</button>
        </div>
      </div>

      {SECTIONS.map((sec) => {
        let body = null;

        if (sec.special === "features") {
          const f = (s.features || []).filter(Boolean);
          if (f.length) body = <ul className="plain">{f.map((x, i) => <li key={i}>{x}</li>)}</ul>;
        } else if (sec.special === "updates") {
          const u = [...(s.updates || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
          if (u.length) body = u.map((x, i) => (
            <div className="log" key={i}>
              <small>{fmtDate(x.date)}{x.version ? ` · v${x.version}` : ""}</small>
              <div>{x.change}</div>
            </div>
          ));
        } else if (sec.fields.some(([k]) => s[k])) {
          body = (
            <div className="kv">
              {sec.fields.map(([k, label, , extra]) => (
                <Row key={k} label={label.replace(" *", "")}
                  value={DATE_KEYS.includes(k) ? fmtDate(s[k]) : s[k]}
                  isUrl={URL_KEYS.includes(k)}
                  full={extra && !Array.isArray(extra) && extra.full} />
              ))}
            </div>
          );
        }

        return body && (
          <section className="card section" key={sec.id}>
            <h2>{sec.title}</h2>
            {body}
          </section>
        );
      })}
    </>
  );
}
