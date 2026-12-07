import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { configured } from "./config.js";
import useAuth from "./hooks/useAuth.js";
import useSystems from "./hooks/useSystems.js";
import { ToastProvider } from "./components/Toast.jsx";
import Header from "./components/Header.jsx";
import Login from "./components/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import SystemDetail from "./pages/SystemDetail.jsx";
import SystemForm from "./pages/SystemForm.jsx";

function Setup() {
  return (
    <main className="container">
      <div className="card">
        <h2>Setup needed</h2>
        <p>Add your Firebase values as <code>VITE_FIREBASE_*</code> environment variables
          (see <code>.env.example</code>), then rebuild / redeploy.</p>
      </div>
    </main>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  const { items, loaded, error } = useSystems(user);

  if (!configured) return <Setup />;
  if (loading) return null;

  return (
    <ToastProvider>
      {!user ? (
        <Login />
      ) : (
        <BrowserRouter>
          <Header items={items} />
          <main className="container">
            {error && (
              <div className="card">
                <p className="error">Cannot read database: {error}</p>
                <p className="muted">Check database.rules.json (your UID) in the Firebase console.</p>
              </div>
            )}
            <Routes>
              <Route path="/" element={<Dashboard items={items} />} />
              <Route path="/new" element={<SystemForm items={items} loaded={loaded} />} />
              <Route path="/edit/:id" element={<SystemForm items={items} loaded={loaded} />} />
              <Route path="/system/:id" element={loaded ? <SystemDetail items={items} /> : null} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </BrowserRouter>
      )}
    </ToastProvider>
  );
}
