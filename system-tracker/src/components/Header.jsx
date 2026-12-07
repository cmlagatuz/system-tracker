import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase.js";
import Brand from "./Brand.jsx";
import { downloadJson, today } from "../utils.js";

export default function Header({ items }) {
  return (
    <header className="topbar">
      <Brand asLink />
      <div className="top-actions">
        <Link to="/new" className="btn primary sm">+ Add</Link>
        <button className="btn ghost sm" title="Download JSON backup"
          onClick={() => downloadJson(items, `systems-backup-${today()}.json`)}>Backup</button>
        <button className="btn ghost sm" onClick={() => signOut(auth)}>Sign out</button>
      </div>
    </header>
  );
}
