
import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  useNavigate,
} from "react-router-dom";
import axios from "axios";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  ChartNoAxesCombined,
  UserRound,
  LogOut,
  Menu,
  X,
  Clock3,
  LogIn,
  LogOut as LogOutIcon,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  BriefcaseBusiness,
  CalendarCheck,
  Timer,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "./App.css";

// --------------------------------------------------
// API CONFIGURATION
// --------------------------------------------------

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

const getToken = () => localStorage.getItem("attendease_token");

const getStoredEmployee = () => {
  try {
    return JSON.parse(localStorage.getItem("attendease_employee")) || null;
  } catch {
    return null;
  }
};

const saveAuth = (data) => {
  const token =
    data?.token ||
    data?.accessToken ||
    data?.data?.token ||
    data?.data?.accessToken;

  const employee =
    data?.employee ||
    data?.user ||
    data?.data?.employee ||
    data?.data?.user;

  if (token) localStorage.setItem("attendease_token", token);
  if (employee) {
    localStorage.setItem("attendease_employee", JSON.stringify(employee));
  }

  window.dispatchEvent(new Event("attendease-auth-change"));
};

API.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const getResponseData = (response) =>
  response?.data?.data ?? response?.data;

// --------------------------------------------------
// SMALL REUSABLE COMPONENTS
// --------------------------------------------------

function Toast({ message, type = "success", onClose }) {
  if (!message) return null;

  return (
    <div className={`toast toast-${type}`}>
      {type === "success" ? (
        <CheckCircle2 size={19} />
      ) : (
        <AlertCircle size={19} />
      )}
      <span>{message}</span>
      <button onClick={onClose} aria-label="Close notification">
        <X size={16} />
      </button>
    </div>
  );
}

function Loading({ message = "Loading..." }) {
  return (
    <div className="loading-state">
      <RefreshCw className="spin" size={22} />
      <p>{message}</p>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>
      <h2>{value}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "Unknown").toLowerCase();

  let className = "status-neutral";

  if (
    normalized.includes("present") ||
    normalized.includes("completed") ||
    normalized.includes("checked")
  ) {
    className = "status-success";
  } else if (
    normalized.includes("absent") ||
    normalized.includes("late") ||
    normalized.includes("missed")
  ) {
    className = "status-danger";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("progress")
  ) {
    className = "status-warning";
  }

  return (
    <span className={`status-badge ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatWorkingHours(record) {
  if (
    record?.workingMinutes !== undefined &&
    record?.workingMinutes !== null
  ) {
    const minutes = Number(record.workingMinutes);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  }

  const hours = record?.totalHours ?? record?.workingHours;

  return hours !== undefined && hours !== null && hours !== ""
    ? `${hours}h`
    : "—";
}

function getRecords(response) {
  if (Array.isArray(response)) return response;

  return (
    response?.records ||
    response?.attendance ||
    response?.history ||
    response?.employees ||
    response?.data ||
    []
  );
}

// --------------------------------------------------
// AUTHENTICATION
// --------------------------------------------------

function AuthPage({ mode }) {
  const navigate = useNavigate();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  
const handleSubmit = async (event) => {
  event.preventDefault();
  setError("");

  if (isRegister && !name.trim()) {
    setError("Please enter your full name.");
    return;
  }

  if (!email.trim() || !password) {
    setError("Please enter your email and password.");
    return;
  }

  if (password.length < 6) {
    setError("Password must contain at least 6 characters.");
    return;
  }

  try {
    setLoading(true);

    if (isRegister) {
      await API.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      navigate("/login", {
        state: { registered: true },
      });

      return;
    }

    const response = await API.post("/auth/login", {
      email: email.trim(),
      password,
    });

    const data = getResponseData(response);

    if (!data?.token) {
      setError("Login response did not contain a token. Please check the backend login response.");
      return;
    }

    saveAuth(data);
    navigate("/");

  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="brand">
          <div className="brand-mark">A</div>
          <span>AttendEase</span>
        </div>

        <div className="auth-brand-content">
          <span className="eyebrow">SMART ATTENDANCE MANAGEMENT</span>
          <h1>Make every workday count.</h1>
          <p>
            A simpler way to manage attendance, track working hours,
            and stay on top of your workday.
          </p>
          <div className="auth-feature">
            <CheckCircle2 size={18} />
            <span>Simple and secure attendance tracking</span>
          </div>
          <div className="auth-feature">
            <CheckCircle2 size={18} />
            <span>Clear attendance history and insights</span>
          </div>
        </div>

        <p className="auth-footer-text">
          © {new Date().getFullYear()} AttendEase
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand">
            <div className="brand-mark">A</div>
            <span>AttendEase</span>
          </div>

          <span className="eyebrow">
            {isRegister ? "GET STARTED" : "WELCOME BACK"}
          </span>

          <h2>
            {isRegister ? "Create your account" : "Welcome back"}
          </h2>

          <p className="auth-description">
            {isRegister
              ? "Enter your details to create your AttendEase account."
              : "Sign in to continue to your attendance dashboard."}
          </p>

          {error && (
            <div className="form-error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <label className="form-field">
                <span>Full name</span>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}

            <label className="form-field">
              <span>Email address</span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>Password</span>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <button className="primary-button auth-submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
              {!loading && <ChevronRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to AttendEase?"}{" "}
            <button
              type="button"
              onClick={() =>
                navigate(isRegister ? "/login" : "/register")
              }
            >
              {isRegister ? "Sign in" : "Create account"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN APPLICATION LAYOUT
// --------------------------------------------------

function AppLayout({ employee, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const employeeName =
    employee?.name || employee?.fullName || employee?.username || "Employee";

  const isAdmin = String(employee?.role || "").toLowerCase() === "admin";

  const links = isAdmin
    ? [
        { to: "/", label: "Admin Dashboard", icon: LayoutDashboard },
        { to: "/profile", label: "Profile & Settings", icon: UserRound },
      ]
    : [
        { to: "/", label: "Dashboard", icon: LayoutDashboard },
        { to: "/attendance", label: "Attendance", icon: CalendarCheck },
        { to: "/history", label: "Attendance History", icon: ClipboardList },
        { to: "/reports", label: "Reports & Analytics", icon: ChartNoAxesCombined },
        { to: "/profile", label: "Profile & Settings", icon: UserRound },
      ];

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">A</div>
          <span>AttendEase</span>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {employeeName.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <strong>{employeeName}</strong>
              <span>{employee?.email || "Employee account"}</span>
            </div>
          </div>

          <button className="logout-button" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-heading">
            <span>AttendEase Workspace</span>
          </div>

          <div className="topbar-user">
            <div className="avatar avatar-small">
              {employeeName.charAt(0).toUpperCase()}
            </div>
            <span>{employeeName}</span>
          </div>
        </header>

        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

function Dashboard({ employee, notify }) {
  const [history, setHistory] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const today = new Date().toDateString();

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const response = await API.get("/attendance/history");
      const data = getResponseData(response);
      const records = getRecords(data);

      setHistory(records);

      const todayData = records.find((record) => {
        const recordDate =
          record.date || record.checkIn || record.checkinTime;

        return recordDate && new Date(recordDate).toDateString() === today;
      });

      setTodayRecord(todayData || null);
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const checkIn = async () => {
    try {
      setActionLoading(true);
      const response = await API.post("/attendance/checkin");
      const data = getResponseData(response);

      if (data && typeof data === "object") {
        setTodayRecord(data.attendance || data.record || data);
      }

      notify("Check-in request completed successfully.");
      await loadDashboard();
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const checkOut = async () => {
    try {
      setActionLoading(true);
      const response = await API.post("/attendance/checkout");
      const data = getResponseData(response);

      if (data && typeof data === "object") {
        setTodayRecord(data.attendance || data.record || data);
      }

      notify("Check-out request completed successfully.");
      await loadDashboard();
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const checkInTime =
    todayRecord?.checkIn ||
    todayRecord?.checkinTime ||
    todayRecord?.check_in ||
    null;

  const checkOutTime =
    todayRecord?.checkOut ||
    todayRecord?.checkoutTime ||
    todayRecord?.check_out ||
    null;

  const isCheckedIn = Boolean(checkInTime && !checkOutTime);

  const employeeName =
    employee?.name || employee?.fullName || "there";

  const presentDays = history.filter((record) =>
    String(record.status || "").toLowerCase().includes("present")
  ).length;

  const attendancePercentage = history.length
    ? Math.round((presentDays / history.length) * 100)
    : 0;

  const weeklyData = useMemo(() => {
    return history.slice(0, 7).reverse().map((record, index) => ({
      day: record.date
        ? new Date(record.date).toLocaleDateString("en-IN", {
            weekday: "short",
          })
        : `Day ${index + 1}`,
      hours: Number(
        record.workingMinutes ??
        (Number(record.totalHours ?? record.workingHours ?? 0) * 60)
      ) / 60,
    }));
  }, [history]);

  if (loading) return <Loading message="Loading your dashboard..." />;

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>Good day, {employeeName.split(" ")[0]} 👋</h1>
          <p>Here's what's happening with your attendance today.</p>
        </div>
        <div className="date-display">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Attendance records"
          value={history.length}
          subtitle="Records available"
          icon={CalendarCheck}
        />
        <StatCard
          title="Present days"
          value={presentDays}
          subtitle="Based on recorded status"
          icon={CheckCircle2}
        />
        <StatCard
          title="Attendance rate"
          value={`${attendancePercentage}%`}
          subtitle="From available records"
          icon={TrendingUp}
        />
        <StatCard
          title="Today's status"
          value={isCheckedIn ? "Checked in" : checkOutTime ? "Completed" : "Not started"}
          subtitle={checkInTime ? `In: ${formatTime(checkInTime)}` : "No check-in recorded"}
          icon={Clock3}
        />
      </div>

      <div className="dashboard-grid">
        <section className="content-card attendance-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">TODAY'S ATTENDANCE</span>
              <h2>Your workday</h2>
            </div>
            <StatusBadge
              status={
                isCheckedIn
                  ? "In progress"
                  : checkOutTime
                    ? "Completed"
                    : "Not started"
              }
            />
          </div>

          <div className="attendance-time-grid">
            <div className="time-block">
              <div className="time-icon">
                <LogIn size={20} />
              </div>
              <span>Check-in</span>
              <strong>{formatTime(checkInTime)}</strong>
            </div>

            <div className="time-block">
              <div className="time-icon">
                <LogOutIcon size={20} />
              </div>
              <span>Check-out</span>
              <strong>{formatTime(checkOutTime)}</strong>
            </div>
          </div>

          {!checkInTime && (
            <p className="muted-message">
              You haven't checked in today.
            </p>
          )}

          {isCheckedIn && (
            <p className="muted-message">
              Your attendance is currently in progress.
            </p>
          )}

          {checkInTime && checkOutTime && (
            <p className="muted-message">
              Your attendance for today has been completed.
            </p>
          )}

          <div className="attendance-actions">
            {!checkInTime && (
              <button
                className="primary-button"
                onClick={checkIn}
                disabled={actionLoading}
              >
                <LogIn size={18} />
                {actionLoading ? "Processing..." : "Check in"}
              </button>
            )}

            {isCheckedIn && (
              <button
                className="primary-button"
                onClick={checkOut}
                disabled={actionLoading}
              >
                <LogOutIcon size={18} />
                {actionLoading ? "Processing..." : "Check out"}
              </button>
            )}

            {checkInTime && checkOutTime && (
              <div className="completed-message">
                <CheckCircle2 size={19} />
                Attendance completed for today
              </div>
            )}

            <button
              className="secondary-button"
              onClick={loadDashboard}
              disabled={actionLoading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </section>

        <section className="content-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">RECENT ACTIVITY</span>
              <h2>Attendance history</h2>
            </div>
            <CalendarDays size={20} />
          </div>

          {history.length === 0 ? (
            <div className="empty-state">
              <CalendarDays size={30} />
              <p>No attendance records available yet.</p>
            </div>
          ) : (
            <div className="activity-list">
              {history.slice(0, 5).map((record, index) => (
                <div className="activity-item" key={record._id || index}>
                  <div className="activity-dot" />
                  <div className="activity-info">
                    <strong>
                      {formatDate(record.date || record.checkIn)}
                    </strong>
                    <span>
                      In: {formatTime(record.checkIn || record.checkinTime)}
                      {" · "}
                      Out: {formatTime(record.checkOut || record.checkoutTime)}
                    </span>
                  </div>
                  <StatusBadge status={record.status || "Recorded"} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="content-card chart-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">ATTENDANCE OVERVIEW</span>
            <h2>Recent working hours</h2>
          </div>
        </div>

        {weeklyData.length === 0 ? (
          <div className="empty-state">
            <ChartNoAxesCombined size={30} />
            <p>Working-hour data will appear when records are available.</p>
          </div>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar
                  dataKey="hours"
                  name="Working hours"
                  fill="#16856b"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </>
  );
}

// --------------------------------------------------
// ATTENDANCE PAGE
// --------------------------------------------------

function AttendancePage({ notify }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const response = await API.get("/attendance/history");
      setRecords(getRecords(getResponseData(response)));
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const today = new Date().toDateString();

  const todayRecord = records.find((record) => {
    const date = record.date || record.checkIn || record.checkinTime;
    return date && new Date(date).toDateString() === today;
  });

  const checkInTime =
    todayRecord?.checkIn ||
    todayRecord?.checkinTime ||
    todayRecord?.check_in;

  const checkOutTime =
    todayRecord?.checkOut ||
    todayRecord?.checkoutTime ||
    todayRecord?.check_out;

  const isCheckedIn = Boolean(checkInTime && !checkOutTime);

  const handleAction = async (type) => {
    try {
      setActionLoading(true);

      await API.post(
        type === "checkin"
          ? "/attendance/checkin"
          : "/attendance/checkout"
      );

      notify(
        type === "checkin"
          ? "You have successfully checked in."
          : "You have successfully checked out."
      );

      await loadRecords();
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loading message="Loading attendance..." />;

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ATTENDANCE MANAGEMENT</span>
          <h1>Attendance</h1>
          <p>Manage your daily check-in and check-out activity.</p>
        </div>
      </div>

      <section className="content-card attendance-main-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">TODAY</span>
            <h2>
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </h2>
          </div>
          <StatusBadge
            status={
              isCheckedIn
                ? "In progress"
                : checkOutTime
                  ? "Completed"
                  : "Not started"
            }
          />
        </div>

        <div className="attendance-time-grid">
          <div className="time-block">
            <div className="time-icon">
              <LogIn size={22} />
            </div>
            <span>Check-in time</span>
            <strong>{formatTime(checkInTime)}</strong>
          </div>
          <div className="time-block">
            <div className="time-icon">
              <LogOutIcon size={22} />
            </div>
            <span>Check-out time</span>
            <strong>{formatTime(checkOutTime)}</strong>
          </div>
        </div>

        <div className="attendance-actions">
          {!checkInTime && (
            <button
              className="primary-button"
              disabled={actionLoading}
              onClick={() => handleAction("checkin")}
            >
              <LogIn size={18} />
              {actionLoading ? "Processing..." : "Check in"}
            </button>
          )}

          {isCheckedIn && (
            <button
              className="primary-button"
              disabled={actionLoading}
              onClick={() => handleAction("checkout")}
            >
              <LogOutIcon size={18} />
              {actionLoading ? "Processing..." : "Check out"}
            </button>
          )}

          {checkInTime && checkOutTime && (
            <div className="completed-message">
              <CheckCircle2 size={19} />
              Today's attendance is complete.
            </div>
          )}

          <button className="secondary-button" onClick={loadRecords}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </section>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">ACTIVITY</span>
            <h2>Recent attendance records</h2>
          </div>
        </div>

        <AttendanceTable records={records.slice(0, 10)} />
      </section>
    </>
  );
}

// --------------------------------------------------
// ATTENDANCE TABLE
// --------------------------------------------------

function AttendanceTable({ records }) {
  if (!records.length) {
    return (
      <div className="empty-state">
        <ClipboardList size={30} />
        <p>No attendance records found.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Working hours</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <tr key={record._id || index}>
              <td>{formatDate(record.date || record.checkIn)}</td>
              <td>{formatTime(record.checkIn || record.checkinTime)}</td>
              <td>{formatTime(record.checkOut || record.checkoutTime)}</td>
              <td>{formatWorkingHours(record)}</td>
              <td>
                <StatusBadge status={record.status || "Recorded"} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --------------------------------------------------
// HISTORY PAGE
// --------------------------------------------------

function HistoryPage({ notify }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await API.get("/attendance/history");
        setRecords(getRecords(getResponseData(response)));
      } catch (err) {
        notify(getErrorMessage(err), "error");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filteredRecords = records.filter((record) => {
    const date = formatDate(record.date || record.checkIn);
    const status = record.status || "";

    return `${date} ${status}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  if (loading) return <Loading message="Loading attendance history..." />;

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR RECORDS</span>
          <h1>Attendance History</h1>
          <p>Review and search your recorded attendance.</p>
        </div>
      </div>

      <section className="content-card">
        <div className="card-heading history-heading">
          <div>
            <h2>All attendance records</h2>
            <p>{records.length} records available</p>
          </div>

          <input
            className="search-input"
            type="search"
            placeholder="Search date or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <AttendanceTable records={filteredRecords} />
      </section>
    </>
  );
}

// --------------------------------------------------
// REPORTS PAGE
// --------------------------------------------------

function ReportsPage({ notify }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await API.get("/attendance/history");
        setRecords(getRecords(getResponseData(response)));
      } catch (err) {
        notify(getErrorMessage(err), "error");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <Loading message="Preparing your reports..." />;

  const present = records.filter((record) =>
    String(record.status || "").toLowerCase().includes("present")
  ).length;

  const absent = records.filter((record) =>
    String(record.status || "").toLowerCase().includes("absent")
  ).length;

  const other = Math.max(0, records.length - present - absent);

  const chartData = [
    { name: "Present", value: present },
    { name: "Absent", value: absent },
    { name: "Other", value: other },
  ].filter((item) => item.value > 0);

  const colors = ["#16856b", "#e07865", "#e7b65c"];

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PERFORMANCE INSIGHTS</span>
          <h1>Reports & Analytics</h1>
          <p>Understand your attendance using your recorded data.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total records"
          value={records.length}
          subtitle="Available attendance entries"
          icon={ClipboardList}
        />
        <StatCard
          title="Present"
          value={present}
          subtitle="Records marked present"
          icon={CheckCircle2}
        />
        <StatCard
          title="Absent"
          value={absent}
          subtitle="Records marked absent"
          icon={AlertCircle}
        />
        <StatCard
          title="Other statuses"
          value={other}
          subtitle="Other recorded statuses"
          icon={BriefcaseBusiness}
        />
      </div>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">STATUS BREAKDOWN</span>
            <h2>Attendance distribution</h2>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="empty-state">
            <ChartNoAxesCombined size={30} />
            <p>There is not enough attendance data to display a report.</p>
          </div>
        ) : (
          <div className="report-chart">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        <AttendanceTable records={records.slice(0, 8)} />
      </section>
    </>
  );
}

// --------------------------------------------------
// PROFILE PAGE
// --------------------------------------------------

function ProfilePage({ employee }) {
  const name =
    employee?.name || employee?.fullName || employee?.username || "Employee";

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACCOUNT</span>
          <h1>Profile & Settings</h1>
          <p>View your account information.</p>
        </div>
      </div>

      <section className="content-card profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2>{name}</h2>
            <p>{employee?.email || "No email available"}</p>
            <StatusBadge status="Active account" />
          </div>
        </div>

        <div className="profile-details">
          <div>
            <span>Full name</span>
            <strong>{name}</strong>
          </div>
          <div>
            <span>Email address</span>
            <strong>{employee?.email || "—"}</strong>
          </div>
          <div>
            <span>Employee ID</span>
            <strong>
              {employee?._id || employee?.id || "Not provided"}
            </strong>
          </div>
          <div>
            <span>Role</span>
            <strong>{employee?.role || "Employee"}</strong>
          </div>
        </div>
      </section>
    </>
  );
}

// --------------------------------------------------
// ADMIN DASHBOARD
// --------------------------------------------------


function AdminDashboard({ employee, notify }) {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadAdminDashboard = async () => {
    try {
      setLoading(true);

      const [employeeResponse, attendanceResponse] = await Promise.all([
        API.get("/admin/employees"),
        API.get("/admin/attendance/today"),
      ]);

      setEmployees(getRecords(getResponseData(employeeResponse)));
      setAttendance(getRecords(getResponseData(attendanceResponse)));
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminDashboard();
  }, []);

  const getEmployeeName = (item) =>
    item?.employee?.name ||
    item?.user?.name ||
    item?.employeeName ||
    item?.name ||
    "Unknown";

  const getEmployeeKey = (item) =>
    String(
      item?.employee?._id ||
      item?.employee?.id ||
      item?.employeeId?._id ||
      item?.employeeId ||
      item?.user?._id ||
      item?.email ||
      getEmployeeName(item)
    );

  const getCheckIn = (item) =>
    item?.checkIn ||
    item?.checkinTime ||
    item?.check_in ||
    null;

  const getCheckOut = (item) =>
    item?.checkOut ||
    item?.checkoutTime ||
    item?.check_out ||
    null;

  // Only count employees who actually checked in.
  const checkedInRecords = attendance.filter((item) =>
    Boolean(getCheckIn(item))
  );

  // Count each employee only once.
  const presentCount = new Set(
    checkedInRecords.map(getEmployeeKey)
  ).size;

  const absentCount = Math.max(0, employees.length - presentCount);

  // Count actual check-in records, not rows for employees
  // who have not checked in.
  const todayRecords = checkedInRecords.length;

  const filteredEmployees = employees.filter((item) =>
    `${item?.name || ""} ${item?.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <Loading message="Loading admin dashboard..." />;

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Welcome, {(employee?.name || "Admin").split(" ")[0]} 👋</h1>
          <p>Monitor employees and manage daily attendance.</p>
        </div>

        <button className="secondary-button" onClick={loadAdminDashboard}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total employees"
          value={employees.length}
          subtitle="Registered accounts"
          icon={BriefcaseBusiness}
        />

        <StatCard
          title="Present today"
          value={presentCount}
          subtitle="Employees who checked in"
          icon={CheckCircle2}
        />

        <StatCard
          title="No record today"
          value={absentCount}
          subtitle="Employees without a check-in"
          icon={AlertCircle}
        />

        <StatCard
          title="Today's records"
          value={todayRecords}
          subtitle="Actual check-in records"
          icon={CalendarCheck}
        />
      </div>

      <section className="content-card">
        <div className="card-heading history-heading">
          <div>
            <span className="eyebrow">EMPLOYEE MANAGEMENT</span>
            <h2>Registered employees</h2>
            <p>{employees.length} accounts found</p>
          </div>

          <input
            className="search-input"
            type="search"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredEmployees.length === 0 ? (
          <div className="empty-state">
            <BriefcaseBusiness size={30} />
            <p>No employees found.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee name</th>
                  <th>Email address</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((item, index) => (
                  <tr key={item?._id || item?.id || index}>
                    <td>{item?.name || "—"}</td>
                    <td>{item?.email || "—"}</td>
                    <td>
                      <StatusBadge status={item?.role || "employee"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">DAILY MONITORING</span>
            <h2>Today's attendance</h2>
            <p>
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        {attendance.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={30} />
            <p>No attendance records available today.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {attendance.map((item, index) => {
                  const checkIn = getCheckIn(item);
                  const checkOut = getCheckOut(item);

                  const status = !checkIn
                    ? "Not Checked In"
                    : checkOut
                      ? item?.status || "Completed"
                      : item?.status || "In Progress";

                  return (
                    <tr key={item?._id || index}>
                      <td>{getEmployeeName(item)}</td>
                      <td>{formatTime(checkIn)}</td>
                      <td>{formatTime(checkOut)}</td>
                      <td>
                        <StatusBadge status={status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}


// --------------------------------------------------
// APP ROOT
// --------------------------------------------------

function AppContent() {
  const [employee, setEmployee] = useState(getStoredEmployee);
  const [toast, setToast] = useState(null);

  const notify = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    const sync = () => setEmployee(getStoredEmployee());

    window.addEventListener("storage", sync);
    window.addEventListener("attendease-auth-change", sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("attendease-auth-change", sync);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("attendease_token");
    localStorage.removeItem("attendease_employee");

    setEmployee(null);
    window.dispatchEvent(new Event("attendease-auth-change"));
  };

  const isAuthenticated = Boolean(getToken());

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <AuthPage mode="login" />
          }
        />

        <Route
          path="/register"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <AuthPage mode="register" />
          }
        />

        <Route
          path="/*"
          element={
            !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : (
              <AppLayout employee={employee || {}} onLogout={logout}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      String(employee?.role || "").toLowerCase() === "admin"
                        ? <AdminDashboard employee={employee || {}} notify={notify} />
                        : <Dashboard employee={employee || {}} notify={notify} />
                    }
                  />
                  <Route
                    path="/attendance"
                    element={
                      String(employee?.role || "").toLowerCase() === "admin"
                        ? <Navigate to="/" replace />
                        : <AttendancePage notify={notify} />
                    }
                  />
                  <Route
                    path="/history"
                    element={
                      String(employee?.role || "").toLowerCase() === "admin"
                        ? <Navigate to="/" replace />
                        : <HistoryPage notify={notify} />
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      String(employee?.role || "").toLowerCase() === "admin"
                        ? <Navigate to="/" replace />
                        : <ReportsPage notify={notify} />
                    }
                  />
                  <Route
                    path="/profile"
                    element={<ProfilePage employee={employee || {}} />}
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppLayout>
            )
          }
        />
      </Routes>

      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
