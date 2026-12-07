import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase.js";

// Live subscription to /systems. Returns { items, loaded, error }
export default function useSystems(user) {
  const [state, setState] = useState({ items: {}, loaded: false, error: null });

  useEffect(() => {
    if (!user || !db) {
      setState({ items: {}, loaded: false, error: null });
      return;
    }
    return onValue(
      ref(db, "systems"),
      (snap) => setState({ items: snap.val() || {}, loaded: true, error: null }),
      (err) => setState({ items: {}, loaded: true, error: err.message })
    );
  }, [user]);

  return state;
}
