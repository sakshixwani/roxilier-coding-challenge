
// App.jsx
// Frontend-only single file for the "FullStack Intern Coding Challenge"
// Tech: React + React Router (drop this into a Vite/CRA project src/ as App.jsx)
// Install deps: npm i react-router-dom
// Set your backend base URL (same-origin by default) in API_BASE below.

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";

/* =========================== Config =========================== */

const API_BASE = ""; // e.g. "" for same-origin, or "http://localhost:3000"

/* ====================== Helper: Validators ===================== */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hasUppercase = /[A-Z]/;
const hasSpecial = /[!@#$%^&*(),.?":{}|<>_\-+=\\/\[\];'`~]/;

export function validateName(name) {
  if (typeof name !== "string") return "Name must be a string";
  const n = name.trim();
  if (n.length < 20 || n.length > 60) return "Name must be 20-60 characters long";
  return null;
}
export function validateAddress(address) {
  if (typeof address !== "string") return "Address must be a string";
  if (address.length > 400) return "Address must be at most 400 characters";
  return null;
}
export function validateEmail(email) {
  if (!emailRegex.test(email)) return "Invalid email";
  return null;
}
export function validatePassword(pw) {
  if (typeof pw !== "string") return "Password must be a string";
  if (pw.length < 8 || pw.length > 16) return "Password must be 8-16 characters long";
  if (!hasUppercase.test(pw)) return "Password must include at least one uppercase letter";
  if (!hasSpecial.test(pw)) return "Password must include at least one special character";
  return null;
}

/* =================== Helper: Fetch API wrapper =================== */

async function apiFetch(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) throw Object.assign(new Error(data?.error || "Request failed"), { status: res.status, data });
  return data;
}

/* ========================= Auth Context ========================= */

const AuthContext = createContext(null);

function useAuth() {
  return useContext(AuthContext);
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  const login = (tk, usr) => {
    setToken(tk);
    setUser(usr);
    localStorage.setItem("token", tk);
    localStorage.setItem("user", JSON.stringify(usr));
  };
  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const value = useMemo(() => ({ token, user, login, logout }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ========================= UI Components ========================= */

function Page({ title, children }) {
  useEffect(() => { document.title = title ? `${title} — Ratings App` : "Ratings App"; }, [title]);
  return (
    <div style={{ minHeight: "100vh", background: "#0b1020", color: "#f1f5f9" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "#111827", borderBottom: "1px solid #1f2937" }}>
        <Link to="/" style={{ color: "#e5e7eb", textDecoration: "none", fontWeight: 700, letterSpacing: 0.5 }}>⭐ Store Ratings</Link>
        <NavBar />
      </header>
      <main style={{ maxWidth: 1100, margin: "0 auto", padding: 16 }}>{children}</main>
      <footer style={{ color: "#94a3b8", fontSize: 12, textAlign: "center", padding: 24 }}>Frontend demo • Connect to your backend at <code>{API_BASE || "(same-origin)"}</code></footer>
    </div>
  );
}

function NavBar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {user ? (
        <>
          <span style={{ fontSize: 12, color: "#94a3b8" }}>{user.name} • {user.role}</span>
          <button onClick={() => nav("/account")} className="btn">Account</button>
          <button onClick={() => { logout(); nav("/"); }} className="btn ghost">Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" className="btn">Login</Link>
          <Link to="/signup" className="btn ghost">Signup</Link>
        </>
      )}
    </div>
  );
}

/* ============================ Reusable UI ============================ */

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", fontSize: 13, color: "#cbd5e1", marginBottom: 6 }}>{label}</label>
      {children}
      {error ? <div style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>{error}</div> : null}
    </div>
  );
}

function TextInput(props) {
  return <input {...props} className="input" />;
}

function Select(props) {
  return <select {...props} className="input" />;
}

function Card({ title, children, footer }) {
  return (
    <div className="card">
      {title ? <div className="card-title">{title}</div> : null}
      <div>{children}</div>
      {footer ? <div className="card-footer">{footer}</div> : null}
    </div>
  );
}

function Notifier({ msg }) {
  if (!msg) return null;
  return <div style={{ background: "#065f46", color: "#d1fae5", padding: 10, borderRadius: 8, marginBottom: 12 }}>{msg}</div>;
}

function ErrorBox({ error }) {
  if (!error) return null;
  const text = typeof error === "string" ? error : (error?.message || "Something went wrong");
  return <div style={{ background: "#7f1d1d", color: "#fecaca", padding: 10, borderRadius: 8, marginBottom: 12 }}>{text}</div>;
}

function Spinner({ label="Loading..." }) {
  return <div style={{ opacity: 0.8, fontSize: 14 }}>{label}</div>;
}

/* ======================= Protected Route Wrapper ======================= */

function Protected({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <OutletShim />;
}
// React Router v6 needs an element; we render nested <Routes> in place
function OutletShim() { return <></>; }

/* ========================== Auth: Login / Signup ========================== */

function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (validateEmail(email)) return setError(validateEmail(email));
    if (!password) return setError("Password required");
    try {
      setLoading(true);
      const data = await apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
      login(data.token, data.user);
      nav("/");
    } catch (err) {
      setError(err?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Login">
      <div className="grid two">
        <Card title="Welcome Back">
          <form onSubmit={submit}>
            <Field label="Email" error={null}>
              <TextInput placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} />
            </Field>
            <Field label="Password" error={null}>
              <TextInput type="password" placeholder="••••••••" value={password} onChange={(e)=>setPassword(e.target.value)} />
            </Field>
            <button className="btn" type="submit" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
          </form>
        </Card>
        <Card title="New here?" footer={<Link to="/signup" className="btn ghost">Go to Signup</Link>}>
          <p style={{ color: "#94a3b8" }}>Create an account to rate stores and explore the platform.</p>
        </Card>
      </div>
    </Page>
  );
}

function SignupPage() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const set = (k,v) => setForm(s => ({ ...s, [k]: v }));

  const validate = () => {
    const e = {};
    const n = validateName(form.name); if (n) e.name = n;
    const em = validateEmail(form.email); if (em) e.email = em;
    const a = validateAddress(form.address); if (a) e.address = a;
    const p = validatePassword(form.password); if (p) e.password = p;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    try {
      setLoading(true);
      await apiFetch("/api/auth/signup", { method: "POST", body: form });
      nav("/login");
    } catch (err) {
      setServerError(err?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Signup">
      <div className="grid one">
        <Card title="Create your account">
          <ErrorBox error={serverError} />
          <form onSubmit={submit}>
            <Field label="Full Name" error={errors.name}>
              <TextInput value={form.name} onChange={(e)=>set("name", e.target.value)} placeholder="At least 20 characters"/>
            </Field>
            <Field label="Email" error={errors.email}>
              <TextInput value={form.email} onChange={(e)=>set("email", e.target.value)} placeholder="you@example.com"/>
            </Field>
            <Field label="Address" error={errors.address}>
              <TextInput value={form.address} onChange={(e)=>set("address", e.target.value)} placeholder="Address (<= 400 chars)"/>
            </Field>
            <Field label="Password" error={errors.password}>
              <TextInput type="password" value={form.password} onChange={(e)=>set("password", e.target.value)} placeholder="8-16 chars, 1 uppercase, 1 special"/>
            </Field>
            <button className="btn" type="submit" disabled={loading}>{loading ? "Creating..." : "Sign up"}</button>
          </form>
        </Card>
      </div>
    </Page>
  );
}

/* ============================== Account Page ============================== */

function AccountPage() {
  const { user, token, logout } = useAuth();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  if (!user) return <Navigate to="/login" replace />;

  const updatePassword = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    const pv = validatePassword(newPassword);
    if (pv) return setError(pv);
    try {
      setLoading(true);
      await apiFetch("/api/auth/update-password", { method: "POST", token, body: { oldPassword, newPassword } });
      setMsg("Password updated successfully.");
      setOldPassword(""); setNewPassword("");
    } catch (err) {
      setError(err?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Account">
      <div className="grid two">
        <Card title="Profile">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Address:</strong> {user.address}</p>
          <p><strong>Role:</strong> {user.role}</p>
          <div style={{ marginTop: 12 }}>
            <button className="btn ghost" onClick={logout}>Logout</button>
          </div>
        </Card>
        <Card title="Update Password">
          <Notifier msg={msg} />
          <ErrorBox error={error} />
          <form onSubmit={updatePassword}>
            <Field label="Old Password">
              <TextInput type="password" value={oldPassword} onChange={(e)=>setOldPassword(e.target.value)} />
            </Field>
            <Field label="New Password">
              <TextInput type="password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} placeholder="8-16, uppercase, special"/>
            </Field>
            <button className="btn" type="submit" disabled={loading}>{loading ? "Updating..." : "Update Password"}</button>
          </form>
        </Card>
      </div>
    </Page>
  );
}

/* ============================== Admin Pages =============================== */

function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch("/api/admin/stats", { token });
        setStats(data);
      } catch (e) {
        setError(e?.data?.error || e.message);
      }
    })();
  }, [token]);
  return (
    <Page title="Admin Dashboard">
      <ErrorBox error={error} />
      {!stats ? <Spinner /> : (
        <div className="grid three">
          <Card title="Total Users"><h2>{stats.totalUsers ?? "-"}</h2></Card>
          <Card title="Total Stores"><h2>{stats.totalStores ?? "-"}</h2></Card>
          <Card title="Total Ratings"><h2>{stats.totalRatings ?? "-"}</h2></Card>
        </div>
      )}
      <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link className="btn" to="/admin/users">Manage Users</Link>
        <Link className="btn" to="/admin/stores">Manage Stores</Link>
        <Link className="btn ghost" to="/admin/create-user">Add User</Link>
        <Link className="btn ghost" to="/admin/create-store">Add Store</Link>
      </div>
    </Page>
  );
}

function SortableFilterTable({ columns, rows, defaultSort }) {
  const [sortKey, setSortKey] = useState(defaultSort?.key || columns[0]?.key);
  const [sortDir, setSortDir] = useState(defaultSort?.dir || "asc");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const keywords = q.trim().toLowerCase();
    let r = rows;
    if (keywords) {
      r = r.filter(row => {
        return columns.some(col => {
          if (!["name","email","address","role","rating"].includes(col.key)) return false;
          const v = (row[col.key] ?? "").toString().toLowerCase();
          return v.includes(keywords);
        });
      });
    }
    const s = [...r].sort((a,b)=>{
      const va = a[sortKey]; const vb = b[sortKey];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === "number" && typeof vb === "number") return sortDir==="asc"? va-vb : vb-va;
      return sortDir==="asc" ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });
    return s;
  }, [rows, q, sortKey, sortDir, columns]);

  return (
    <div>
      <div style={{ marginBottom: 8, display: "flex", gap: 8 }}>
        <input className="input" placeholder="Filter by name, email, address, role..." value={q} onChange={(e)=>setQ(e.target.value)} />
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key}>
                  <button className="link" onClick={()=>{
                    if (sortKey === col.key) setSortDir(d => d==="asc" ? "desc" : "asc");
                    else { setSortKey(col.key); setSortDir("asc"); }
                  }}>
                    {col.label} {sortKey===col.key ? (sortDir==="asc" ? "▲" : "▼") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => (
              <tr key={row.id ?? idx}>
                {columns.map(col => (
                  <td key={col.key}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminUsersPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  useEffect(()=>{
    (async () => {
      try {
        const data = await apiFetch("/api/admin/users", { token });
        setRows(data?.users || []);
      } catch (e) {
        setError(e?.data?.error || e.message);
      }
    })();
  }, [token]);
  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address" },
    { key: "role", label: "Role" },
  ];
  return (
    <Page title="Manage Users">
      <ErrorBox error={error} />
      <div style={{ marginBottom: 12 }}><Link className="btn" to="/admin/create-user">Add User</Link></div>
      <SortableFilterTable columns={columns} rows={rows} />
    </Page>
  );
}

function AdminCreateUserPage() {
  const { token } = useAuth();
  const [form, setForm] = useState({ name:"", email:"", address:"", password:"", role:"USER" });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const set = (k,v)=>setForm(s=>({...s,[k]:v}));
  const submit = async (e)=>{
    e.preventDefault();
    setMsg(""); setError("");
    const e1 = validateName(form.name);
    const e2 = validateEmail(form.email);
    const e3 = validateAddress(form.address);
    const e4 = validatePassword(form.password);
    const errs = {};
    if (e1) errs.name = e1; if (e2) errs.email = e2; if (e3) errs.address = e3; if (e4) errs.password = e4;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      await apiFetch("/api/admin/users", { method: "POST", token, body: form });
      setMsg("User created.");
      setForm({ name:"", email:"", address:"", password:"", role:"USER" });
    } catch (err) {
      setError(err?.data?.error || err.message);
    }
  };
  return (
    <Page title="Add User">
      <Card title="Create User">
        <Notifier msg={msg} />
        <ErrorBox error={error} />
        <form onSubmit={submit}>
          <Field label="Name" error={errors.name}>
            <TextInput value={form.name} onChange={(e)=>set("name", e.target.value)} />
          </Field>
          <Field label="Email" error={errors.email}>
            <TextInput value={form.email} onChange={(e)=>set("email", e.target.value)} />
          </Field>
          <Field label="Address" error={errors.address}>
            <TextInput value={form.address} onChange={(e)=>set("address", e.target.value)} />
          </Field>
          <Field label="Password" error={errors.password}>
            <TextInput type="password" value={form.password} onChange={(e)=>set("password", e.target.value)} />
          </Field>
          <Field label="Role">
            <Select value={form.role} onChange={(e)=>set("role", e.target.value)}>
              <option value="USER">USER</option>
              <option value="OWNER">OWNER</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
          </Field>
          <button className="btn" type="submit">Create</button>
        </form>
      </Card>
    </Page>
  );
}

function AdminStoresPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  useEffect(()=>{
    (async ()=>{
      try {
        const data = await apiFetch("/api/admin/stores", { token });
        setRows(data?.stores || []);
      } catch (e) {
        setError(e?.data?.error || e.message);
      }
    })();
  }, [token]);
  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address" },
    { key: "rating", label: "Rating", render: (v)=> v ?? "-" },
  ];
  return (
    <Page title="Manage Stores">
      <ErrorBox error={error} />
      <div style={{ marginBottom: 12 }}><Link className="btn" to="/admin/create-store">Add Store</Link></div>
      <SortableFilterTable columns={columns} rows={rows} />
    </Page>
  );
}

function AdminCreateStorePage() {
  const { token } = useAuth();
  const [form, setForm] = useState({ name:"", email:"", address:"", ownerUserId:"" });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const set = (k,v)=>setForm(s=>({...s,[k]:v}));
  const submit = async (e)=>{
    e.preventDefault();
    setMsg(""); setError("");
    const e1 = validateName(form.name);
    const e2 = validateEmail(form.email);
    const e3 = validateAddress(form.address);
    const errs = {};
    if (e1) errs.name=e1; if (e2) errs.email=e2; if (e3) errs.address=e3;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      await apiFetch("/api/admin/stores", { method: "POST", token, body: { ...form, ownerUserId: form.ownerUserId ? Number(form.ownerUserId) : null } });
      setMsg("Store created.");
      setForm({ name:"", email:"", address:"", ownerUserId:"" });
    } catch (err) {
      setError(err?.data?.error || err.message);
    }
  };
  return (
    <Page title="Add Store">
      <Card title="Create Store">
        <Notifier msg={msg} />
        <ErrorBox error={error} />
        <form onSubmit={submit}>
          <Field label="Name" error={errors.name}><TextInput value={form.name} onChange={(e)=>set("name", e.target.value)} /></Field>
          <Field label="Email" error={errors.email}><TextInput value={form.email} onChange={(e)=>set("email", e.target.value)} /></Field>
          <Field label="Address" error={errors.address}><TextInput value={form.address} onChange={(e)=>set("address", e.target.value)} /></Field>
          <Field label="Owner User ID (optional)"><TextInput value={form.ownerUserId} onChange={(e)=>set("ownerUserId", e.target.value)} placeholder="Numeric user ID of OWNER"/></Field>
          <button className="btn" type="submit">Create</button>
        </form>
      </Card>
    </Page>
  );
}

/* ============================== Owner Pages =============================== */

function OwnerDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(()=>{
    (async ()=>{
      try {
        const d = await apiFetch("/api/owner/ratings", { token });
        setData(d); // expect: { store: {...}, average: 4.2, ratings: [{userName, rating}] }
      } catch (e) {
        setError(e?.data?.error || e.message);
      }
    })();
  }, [token]);
  return (
    <Page title="Owner Dashboard">
      <ErrorBox error={error} />
      {!data ? <Spinner /> : (
        <div className="grid two">
          <Card title="Your Store">
            <p><strong>Name:</strong> {data.store?.name}</p>
            <p><strong>Address:</strong> {data.store?.address}</p>
            <p><strong>Average Rating:</strong> {data.average ?? "-"}</p>
          </Card>
          <Card title="User Ratings">
            {data.ratings?.length ? (
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {data.ratings.map((r, i)=>(
                  <li key={i}>{r.userName} — {r.rating}★</li>
                ))}
              </ul>
            ) : <p>No ratings yet.</p>}
          </Card>
        </div>
      )}
    </Page>
  );
}

/* =============================== User Pages =============================== */

function StoreCard({ store, onRate }) {
  const [myRating, setMyRating] = useState(store.userRating || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const n = Number(myRating);
    if (!Number.isInteger(n) || n < 1 || n > 5) return setError("Rating must be 1-5");
    try {
      setLoading(true);
      await onRate(store.id, n);
    } catch (e) {
      setError(e?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-title">{store.name}</div>
      <div style={{ color: "#cbd5e1", fontSize: 14 }}>
        <div><strong>Address:</strong> {store.address}</div>
        <div><strong>Overall Rating:</strong> {store.overallRating ?? "-"}</div>
        <div><strong>Your Rating:</strong> {store.userRating ?? "-"}</div>
      </div>
      <div className="card-footer">
        <form onSubmit={submit} style={{ display: "flex", gap: 8 }}>
          <input className="input" type="number" min="1" max="5" value={myRating} onChange={(e)=>setMyRating(e.target.value)} placeholder="1-5"/>
          <button className="btn" type="submit" disabled={loading}>{loading ? "Saving..." : (store.userRating ? "Update Rating" : "Submit Rating")}</button>
        </form>
        {error ? <div style={{ color: "#fecaca", fontSize: 12, marginTop: 6 }}>{error}</div> : null}
      </div>
    </div>
  );
}

function UserStoresPage() {
  const { token } = useAuth();
  const [stores, setStores] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [qName, setQName] = useState("");
  const [qAddr, setQAddr] = useState("");

  const fetchStores = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (qName) params.append("name", qName);
      if (qAddr) params.append("address", qAddr);
      const data = await apiFetch(`/api/stores?${params.toString()}`, { token });
      setStores(data?.stores || []);
    } catch (e) {
      setError(e?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ fetchStores(); /* initial */ }, []); // eslint-disable-line

  const rate = async (storeId, rating) => {
    await apiFetch(`/api/stores/${storeId}/rate`, { method: "POST", token, body: { rating } });
    await fetchStores();
  };

  return (
    <Page title="Stores">
      <div className="grid one">
        <Card title="Search">
          <div className="grid two">
            <Field label="Store Name">
              <TextInput value={qName} onChange={(e)=>setQName(e.target.value)} placeholder="Search by name"/>
            </Field>
            <Field label="Address">
              <TextInput value={qAddr} onChange={(e)=>setQAddr(e.target.value)} placeholder="Search by address"/>
            </Field>
          </div>
          <button className="btn" onClick={fetchStores}>Search</button>
        </Card>
        <ErrorBox error={error} />
        {loading ? <Spinner /> : (
          <div className="grid three">
            {stores.map(s => <StoreCard key={s.id} store={s} onRate={rate} />)}
          </div>
        )}
      </div>
    </Page>
  );
}

/* =============================== Home Router =============================== */

function Home() {
  const { user } = useAuth();
  return (
    <Page title="Home">
      {!user ? (
        <div className="grid two">
          <Card title="Rate Stores Today" footer={<Link to="/signup" className="btn">Create Account</Link>}>
            <p style={{ color: "#94a3b8" }}>Signup and start rating your favorite stores. Simple and secure.</p>
          </Card>
          <Card title="Already have an account?" footer={<Link to="/login" className="btn ghost">Login</Link>}>
            <p style={{ color: "#94a3b8" }}>Use your credentials to access your dashboard.</p>
          </Card>
        </div>
      ) : (
        <div className="grid two">
          {user.role === "ADMIN" && (
            <Card title="Admin Shortcuts" footer={<Link className="btn" to="/admin">Go to Dashboard</Link>}>
              <p style={{ color: "#94a3b8" }}>Manage users, stores, and view platform stats.</p>
            </Card>
          )}
          {user.role === "OWNER" && (
            <Card title="Owner Shortcuts" footer={<Link className="btn" to="/owner">Go to Dashboard</Link>}>
              <p style={{ color: "#94a3b8" }}>See your store ratings and customer feedback.</p>
            </Card>
          )}
          {user.role === "USER" && (
            <Card title="Find Stores" footer={<Link className="btn" to="/stores">Browse Stores</Link>}>
              <p style={{ color: "#94a3b8" }}>Search for stores, rate them, and update your ratings any time.</p>
            </Card>
          )}
          <Card title="Your Account" footer={<Link className="btn ghost" to="/account">Manage Profile</Link>}>
            <p style={{ color: "#94a3b8" }}>Update your password and view profile details.</p>
          </Card>
        </div>
      )}
    </Page>
  );
}

/* ============================== App & Routes ============================== */

export default function App() {
  return (
    <BrowserRouter>
      <StyleTag />
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/account" element={<AccountPage />} />

          {/* Admin */}
          <Route path="/admin" element={<Require roles={["ADMIN"]}><AdminDashboard /></Require>} />
          <Route path="/admin/users" element={<Require roles={["ADMIN"]}><AdminUsersPage /></Require>} />
          <Route path="/admin/create-user" element={<Require roles={["ADMIN"]}><AdminCreateUserPage /></Require>} />
          <Route path="/admin/stores" element={<Require roles={["ADMIN"]}><AdminStoresPage /></Require>} />
          <Route path="/admin/create-store" element={<Require roles={["ADMIN"]}><AdminCreateStorePage /></Require>} />

          {/* Owner */}
          <Route path="/owner" element={<Require roles={["OWNER"]}><OwnerDashboard /></Require>} />

          {/* User */}
          <Route path="/stores" element={<Require roles={["USER","ADMIN","OWNER"]}><UserStoresPage /></Require>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

function Require({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

/* ============================== Minimal Styles ============================== */

function StyleTag() {
  const css = `
    *{box-sizing:border-box} body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Helvetica,Arial,sans-serif}
    .btn{background:#2563eb;color:#fff;border:none;padding:8px 12px;border-radius:10px;cursor:pointer;font-weight:600}
    .btn:hover{opacity:.95}
    .btn.ghost{background:#111827;color:#e5e7eb;border:1px solid #374151}
    .input{width:100%;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#e5e7eb}
    .card{background:#111827;border:1px solid #1f2937;border-radius:16px;padding:14px}
    .card-title{font-weight:700;margin-bottom:8px}
    .card-footer{margin-top:12px}
    .grid{display:grid;gap:14px}
    .grid.one{grid-template-columns:1fr}
    .grid.two{grid-template-columns:repeat(2,1fr)} 
    .grid.three{grid-template-columns:repeat(3,1fr)}
    @media (max-width:900px){.grid.two,.grid.three{grid-template-columns:1fr}}
    .table-wrap{overflow:auto;border:1px solid #1f2937;border-radius:12px}
    table.table{width:100%;border-collapse:collapse}
    table.table th, table.table td{padding:10px;border-bottom:1px solid #1f2937;text-align:left}
    table.table th{background:#0f172a;font-weight:700}
    .link{background:none;border:none;color:#93c5fd;cursor:pointer;font-weight:700}
  `;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
