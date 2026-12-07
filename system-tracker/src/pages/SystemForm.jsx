import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ref, push, set as dbSet } from "firebase/database";
import { db } from "../firebase.js";
import Field from "../components/Field.jsx";
import { useToast } from "../components/Toast.jsx";
import { SECTIONS, ALL_FIELDS, URL_KEYS, newRecordDefaults } from "../schema.js";
import { safeUrl, today } from "../utils.js";

function FormInner({ id, initial }) {
  const nav = useNavigate();
  const toast = useToast();
  const editing = Boolean(id);
  const back = editing ? `/system/${id}` : "/";

  const [d, setD] = useState(() => ({ ...newRecordDefaults(today()), ...(initial || {}) }));
  const [features, setFeatures] = useState(() => (initial?.features?.length ? initial.features : [""]));
  const [updates, setUpdates] = useState(() => initial?.updates || []);
  const [busy, setBusy] = useState(false);

  const setField = (k, v) => setD((p) => ({ ...p, [k]: v }));
  const setFeat = (i, v) => setFeatures((p) => p.map((x, j) => (j === i ? v : x)));
  const setUpd = (i, k, v) => setUpdates((p) => p.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  async function submit(e) {
    e.preventDefault();
    const rec = {};
    ALL_FIELDS.forEach(([k]) => { rec[k] = String(d[k] ?? "").trim(); });
    for (const k of URL_KEYS) {
      if (rec[k] && !safeUrl(rec[k])) { toast("URLs must start with http:// or https://"); return; }
    }
    rec.features = features.map((x) => x.trim()).filter(Boolean);
    rec.updates = updates
      .map((u) => ({ date: u.date || "", change: (u.change || "").trim(), version: (u.version || "").trim() }))
      .filter((u) => u.change);
    rec.createdAt = initial?.createdAt || Date.now();
    rec.updatedAt = Date.now();

    setBusy(true);
    try {
      const key = id || push(ref(db, "systems")).key;
      await dbSet(ref(db, "systems/" + key), rec);
      toast("Saved ✓");
      nav(`/system/${key}`);
    } catch (err) {
      toast("Save failed: " + err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <p><Link to={back}>← Cancel</Link></p>
      <h1>{editing ? "Edit" : "Add new"} system / website</h1>

      <form onSubmit={submit}>
        {SECTIONS.map((sec) => (
          <section className="card section" key={sec.id}>
            <h2>{sec.title}</h2>

            {sec.special === "features" && (
              <>
                {features.map((f, i) => (
                  <div className="feat-row" key={i}>
                    <input value={f} placeholder="e.g. Online appointment booking" onChange={(e) => setFeat(i, e.target.value)} />
                    <button type="button" className="btn danger sm" onClick={() => setFeatures((p) => p.filter((_, j) => j !== i))}>✕</button>
                  </div>
                ))}
                <button type="button" className="btn sm" onClick={() => setFeatures((p) => [...p, ""])}>+ Add feature</button>
              </>
            )}

            {sec.special === "updates" && (
              <>
                {updates.map((u, i) => (
                  <div className="dyn-row" key={i}>
                    <input type="date" value={u.date || ""} onChange={(e) => setUpd(i, "date", e.target.value)} />
                    <input placeholder="What changed" value={u.change || ""} onChange={(e) => setUpd(i, "change", e.target.value)} />
                    <input placeholder="Version" value={u.version || ""} onChange={(e) => setUpd(i, "version", e.target.value)} />
                    <button type="button" className="btn danger sm" onClick={() => setUpdates((p) => p.filter((_, j) => j !== i))}>✕</button>
                  </div>
                ))}
                <button type="button" className="btn sm"
                  onClick={() => setUpdates((p) => [...p, { date: today(), change: "", version: "" }])}>+ Add update</button>
              </>
            )}

            {sec.fields && (
              <div className="form-grid">
                {sec.fields.map((def) => (
                  <Field key={def[0]} def={def} value={d[def[0]]} onChange={setField} />
                ))}
              </div>
            )}
          </section>
        ))}

        <div className="form-actions">
          <Link className="btn" to={back}>Cancel</Link>
          <button className="btn primary" type="submit" disabled={busy}>{editing ? "Save changes" : "Save"}</button>
        </div>
      </form>
    </>
  );
}

export default function SystemForm({ items, loaded }) {
  const { id } = useParams();
  if (id && !loaded) return <p className="muted">Loading…</p>;
  if (id && !items[id]) return <p className="muted">Not found.</p>;
  // key remounts the form state when switching between records
  return <FormInner key={id || "new"} id={id} initial={id ? items[id] : null} />;
}
