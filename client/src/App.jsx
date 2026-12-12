
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Users,
  Zap,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useState, useEffect } from "react";
import api from "./api/axios";
import Login from "./login";




function Sidebar({ user, onLogout }) {
  const navigation = [
    { label: "Overview", icon: LayoutDashboard, active: true },
    { label: "Incidents", icon: ShieldAlert },
    { label: "Team Members", icon: Users },
    { label: "Analytics", icon: Activity },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col bg-[#17243b] text-white">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
          <Zap size={23} fill="white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">ResolveIT</h1>
          <p className="text-xs text-slate-400">Incident Management</p>
        </div>
      </div>

      <div className="px-4 pt-7">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                item.active
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-950/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon size={19} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto space-y-1 border-t border-white/10 p-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
          <Settings size={19} />
          Settings
        </button>
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
          <CircleHelp size={19} />
          Help & Support
        </button>
        <div className="mt-3 flex items-center gap-3 border-t border-white/10 px-2 pt-5">
         <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-sm font-bold">
           {user.name?.charAt(0).toUpperCase()}
         </div>

         <div className="min-w-0 flex-1">
           <p className="truncate text-sm font-semibold">{user.name}</p>
           <p className="text-xs capitalize text-slate-400">{user.role}</p>
         </div>

         <button
           onClick={onLogout}
           title="Logout"
           className="text-slate-400 hover:text-white"
        >
           <LogOut size={18} />
        </button>
      </div>
      </div>
    </aside>
  );
}

function StatCard({ stat }) {
  const Icon = stat.icon;
  

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
  <div className="flex items-center justify-between">
    <p className="text-sm font-medium text-slate-500">
      {stat.label}
    </p>

    <div className={`rounded-lg p-2.5 ${stat.iconBg}`}>
      <Icon size={20} className={stat.iconColor} />
    </div>
  </div>

  <p className="mt-3 text-3xl font-bold text-slate-900">
    {stat.value}
  </p>

  <p className="mt-1 text-xs font-medium text-gray-500">
    Live data
  </p>
</div>
  );
}

function PriorityBadge({ priority }) {
  const styles = {
    Critical: "bg-red-50 text-red-700 ring-red-600/20",
    High: "bg-orange-50 text-orange-700 ring-orange-600/20",
    Medium: "bg-amber-50 text-amber-700 ring-amber-600/20",
    Low: "bg-slate-100 text-slate-600 ring-slate-500/20",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[priority]}`}>
      {priority}
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Open: "bg-red-50 text-red-700",
    "In Progress": "bg-blue-50 text-blue-700",
    Resolved: "bg-green-50 text-green-700",
    Closed: "bg-slate-100 text-slate-600",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}>
      {status}
    </span>
  );
}



function IncidentTable({
  incidents,
  loading,
  error,
  onIncidentUpdated,
  onSelectIncident,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [updatingId, setUpdatingId] = useState(null);
  const [updateError, setUpdateError] = useState("");

  const handleStatusChange = async (incidentId, newStatus) => {
    setUpdatingId(incidentId);
    setUpdateError("");

    try {
      await api.patch(`/incidents/${incidentId}`, {
        status: newStatus,
      });

      await onIncidentUpdated();
    } catch (err) {
      setUpdateError(
        err.response?.data?.message || "Could not update incident status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredIncidents = incidents
    .filter((incident) => {
      const query = search.toLowerCase();

      const matchesSearch =
        incident.title?.toLowerCase().includes(query) ||
        incident.incidentId?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || incident.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || incident.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

  return (
    <div>
      <div className="flex flex-wrap gap-3 p-5">
        <input
          type="text"
          placeholder="Search by title or incident ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-[220px] flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="All">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {updateError && (
        <p className="px-5 pb-3 text-sm text-red-600">{updateError}</p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-5 py-4 font-semibold">Incident</th>
              <th className="px-4 py-4 font-semibold">Priority</th>
              <th className="px-4 py-4 font-semibold">Status</th>
              <th className="px-4 py-4 font-semibold">Assignee</th>
              <th className="px-4 py-4 font-semibold">Created</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                  Loading incidents...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredIncidents.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                  No matching incidents found.
                </td>
              </tr>
            ) : (
              filteredIncidents.map((incident) => {
                const assignee = incident.assignedTo?.name || "Unassigned";

                const initials =
                  assignee === "Unassigned"
                    ? "?"
                    : assignee
                        .split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                return (
                  <tr
                    key={incident._id}
                    onClick={() => onSelectIncident(incident)}
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-blue-600">
                        {incident.incidentId || incident._id}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {incident.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {incident.category}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <PriorityBadge priority={incident.priority} />
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={incident.status}
                        disabled={updatingId === incident._id}
                        onChange={(e) =>
                          handleStatusChange(incident._id, e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium disabled:opacity-50"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                      {updatingId === incident._id && (
                        <p className="mt-1 text-xs text-slate-400">Updating...</p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {initials}
                        </div>
                        <span className="text-sm text-slate-600">{assignee}</span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-500">
                      {new Date(incident.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [incidents, setIncidents] = useState([]);
  const [loadingIncidents, setLoadingIncidents] = useState(true);
  const [incidentError, setIncidentError] = useState("");
  const [showCreateIncident, setShowCreateIncident] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [incidentComments, setIncidentComments] = useState([]);
  const [incidentActivities, setIncidentActivities] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [engineers, setEngineers] = useState([]);
  const [selectedEngineer, setSelectedEngineer] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");

  const [formData, setFormData] = useState({
  title: "",
  description: "",
  category: "Infrastructure",
  priority: "Medium",
  });
 
  const [creatingIncident, setCreatingIncident] = useState(false);
  const [createError, setCreateError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };
  useEffect(() => {
  if (!user) return;

  const fetchIncidents = async () => {
    try {
      setLoadingIncidents(true);
      setIncidentError("");

      const response = await api.get("/incidents");

      setIncidents(response.data.incidents);
    } catch (error) {
      setIncidentError(
        error.response?.data?.message ||
        "Failed to load incidents."
      );
    } finally {
      setLoadingIncidents(false);
    }
  };

  fetchIncidents();
}, [user]);

useEffect(() => {
  if (!selectedIncident) return;

  const loadIncidentDetails = async () => {
    setDetailsLoading(true);

    try {
      const [commentsRes, activitiesRes] = await Promise.all([
        api.get(`/comments/${selectedIncident._id}`),
        api.get(`/activities/${selectedIncident._id}`),
      ]);

      setIncidentComments(commentsRes.data.comments || commentsRes.data);
      setIncidentActivities(
        activitiesRes.data.activities || activitiesRes.data
      );
    } catch (err) {
      console.error("Failed to load incident details:", err);
      setIncidentComments([]);
      setIncidentActivities([]);
    } finally {
      setDetailsLoading(false);
    }
  };

  loadIncidentDetails();
}, [selectedIncident]);

useEffect(() => {
  if (!user || user.role !== "admin") return;

  const fetchEngineers = async () => {
    try {
      const response = await api.get("/users/engineers");
      const list =
        response.data.engineers ||
        response.data.users ||
        response.data;

      setEngineers(list);
    } catch (error) {
      console.error("Failed to fetch engineers:", error);
    }
  };

  fetchEngineers();
}, [user]);

useEffect(() => {
  setSelectedEngineer(
    selectedIncident?.assignedTo?._id ||
    selectedIncident?.assignedTo ||
    ""
  );
  setAssignmentError("");
}, [selectedIncident]);


const handleAddComment = async (e) => {
  e.preventDefault();

  if (!newComment.trim() || !selectedIncident) return;

  try {
    await api.post(
      `/comments/${selectedIncident._id}`,
      {
        message: newComment.trim(),
      }
    );

    setNewComment("");

    const response = await api.get(
      `/comments/${selectedIncident._id}`
    );

    setIncidentComments(
      response.data.comments || response.data
    );
  } catch (err) {
    console.error("Failed to add comment:", err);
    alert(
      err.response?.data?.message ||
      err.response?.data?.errors?.[0]?.msg ||
      "Failed to add comment."
    );
  }
};

const handleAssignIncident = async () => {
  if (!selectedIncident || !selectedEngineer) return;

  try {
    setAssigning(true);
    setAssignmentError("");

    await api.patch(
      `/incidents/${selectedIncident._id}/assign`,
      { engineerId: selectedEngineer }
    );

    const response = await api.get("/incidents");
    const updatedList = response.data.incidents || response.data;

    setIncidents(updatedList);

    const updatedIncident = updatedList.find(
      (item) => item._id === selectedIncident._id
    );

    if (updatedIncident) {
      setSelectedIncident(updatedIncident);
      setSelectedEngineer(updatedIncident.assignedTo?._id || "");
    }
  } catch (error) {
    setAssignmentError(
      error.response?.data?.message || "Failed to assign incident."
    );
  } finally {
    setAssigning(false);
  }
};


const handleCreateIncident = async (e) => {
  e.preventDefault();

  try {
    setCreatingIncident(true);
    setCreateError("");

    await api.post("/incidents", formData);

    const response = await api.get("/incidents");
    setIncidents(response.data.incidents);

    setFormData({
      title: "",
      description: "",
      category: "Infrastructure",
      priority: "Medium",
    });

    setShowCreateIncident(false);
  } catch (error) {
    setCreateError(
      error.response?.data?.message || "Failed to create incident."
    );
  } finally {
    setCreatingIncident(false);
  }
};

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const stats = [
  {
    label: "Total Incidents",
    value: incidents.length,
    icon: AlertCircle,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    change: "Live",
    trend: "up",
  },
  {
    label: "Open Incidents",
    value: incidents.filter((i) => i.status === "Open").length,
    icon: AlertCircle,
    iconBg: "bg-red-50",
    iconColor: "text-red-600",
    change: "Live",
    trend: "up",
  },
  {
    label: "In Progress",
    value: incidents.filter((i) => i.status === "In Progress").length,
    icon: Clock3,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    change: "Live",
    trend: "up",
  },
  {
    label: "Resolved",
    value: incidents.filter((i) => i.status === "Resolved").length,
    icon: CheckCircle2,
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
    change: "Live",
    trend: "up",
  },
];

const activityData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (6 - index));

  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + 1);

  const count = incidents.filter((incident) => {
    const createdAt = new Date(incident.createdAt);
    return createdAt >= date && createdAt < nextDate;
  }).length;

  return {
    date: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    incidents: count,
  };
});
  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Sidebar user={user} onLogout={handleLogout} />

      <main className="min-h-screen pl-64">
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Overview</h2>
            <p className="text-xs text-slate-500">
              Welcome back, {user.name}!
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:flex">
  <Search size={17} className="text-slate-400" />
  <input
    type="text"
    placeholder="Search incidents..."
    onChange={(e) => {
      document.getElementById("incident-search").value = e.target.value;
      document.getElementById("incident-search").dispatchEvent(
        new Event("input", { bubbles: true })
      );
    }}
    className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400"
  />
</div>

            <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              RS
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-7 p-8">
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Dashboard
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor and manage your team's incidents.
              </p>
            </div>

            <button
              onClick={() => setShowCreateIncident(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Create Incident
            </button>
          </section>

          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Incident activity
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Incident overview for the last 7 days
                  </p>
                </div>
                <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
                  Last 7 days <ChevronDown size={14} />
                </button>
              </div>

              <div className="mt-6 h-52 w-full">
  <ResponsiveContainer width="100%" height="100%">
    <LineChart
      data={activityData}
      margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
    >
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

      <XAxis
        dataKey="date"
        tick={{ fontSize: 11, fill: "#64748b" }}
        axisLine={false}
        tickLine={false}
      />

      <YAxis
        allowDecimals={false}
        tick={{ fontSize: 11, fill: "#64748b" }}
        axisLine={false}
        tickLine={false}
      />

      <Tooltip formatter={(value) => [value, "Incidents Created"]} />

      <Line
        type="monotone"
        dataKey="incidents"
        stroke="#4f46e5"
        strokeWidth={3}
        dot={{ r: 4 }}
        activeDot={{ r: 6 }}
      />
    </LineChart>
  </ResponsiveContainer>
</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">
                Priority breakdown
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Distribution of incidents
              </p>

              <div className="mt-7 space-y-6">
  {["Critical", "High", "Medium", "Low"].map((priority) => {
    const count = incidents.filter(
      (incident) => incident.priority === priority
    ).length;

    const total = incidents.length;
    const width = total > 0 ? `${(count / total) * 100}%` : "0%";

    const colors = {
      Critical: "bg-red-500",
      High: "bg-orange-500",
      Medium: "bg-amber-400",
      Low: "bg-slate-400",
    };

    return (
      <div key={priority}>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-600">{priority}</span>
          <span className="font-semibold text-slate-800">{count}</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${colors[priority]}`}
            style={{ width }}
          />
        </div>
      </div>
    );
  })}
</div>
          </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Recent incidents
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  A summary of recently reported incidents
                </p>
              </div>
              <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                View all incidents
              </button>
            </div>

            <IncidentTable
              incidents={incidents}
              loading={loadingIncidents}
              error={incidentError}
              onIncidentUpdated={async () => {
                try {
                  const response = await api.get("/incidents");
                  setIncidents(response.data.incidents || response.data);
                } catch (err) {
                  console.error("Failed to refresh incidents:", err);
                }
       }}
       onSelectIncident={setSelectedIncident}
     />
          </section>

          <footer className="pb-3 text-center text-xs text-slate-400">
            ResolveIT © 2026 · Incident Management Platform
          </footer>
        </div>
            </main>

      {showCreateIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Create New Incident
              </h2>

              <button
                type="button"
                onClick={() => setShowCreateIncident(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCreateIncident} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Incident Title
                </label>
                <input
                  required
                  maxLength={150}
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g. Production server downtime"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Describe the incident..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {["Infrastructure", "Network", "Application", "Database", "Security", "Other"].map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {["Critical", "High", "Medium", "Low"].map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              {createError && (
                <p className="text-sm text-red-600">{createError}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateIncident(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingIncident}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {creatingIncident ? "Creating..." : "Create Incident"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


{selectedIncident && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            {selectedIncident.incidentId}
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            {selectedIncident.title}
          </h2>
        </div>

        <button
          onClick={() => setSelectedIncident(null)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Status</p>
          <p className="mt-1 text-sm font-semibold">{selectedIncident.status}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Priority</p>
          <p className="mt-1 text-sm font-semibold">{selectedIncident.priority}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Category</p>
          <p className="mt-1 text-sm font-semibold">{selectedIncident.category}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Assignee</p>
          <p className="mt-1 text-sm font-semibold">
            {selectedIncident.assignedTo?.name || "Unassigned"}
          </p>
        </div>
        
      </div>
      {user.role === "admin" && (
  <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
    <h3 className="text-sm font-semibold text-slate-800">
      Assign Incident
    </h3>

    <div className="mt-3 flex gap-2">
      <select
        value={selectedEngineer}
        onChange={(e) => setSelectedEngineer(e.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
      >
        <option value="">Select an engineer</option>

        {engineers.map((engineer) => (
          <option key={engineer._id} value={engineer._id}>
            {engineer.name}
          </option>
        ))}
      </select>

      <button
        onClick={handleAssignIncident}
        disabled={!selectedEngineer || assigning}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {assigning ? "Assigning..." : "Assign"}
      </button>
    </div>

    {assignmentError && (
      <p className="mt-2 text-sm text-red-600">
        {assignmentError}
      </p>
    )}
  </div>
)}

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-slate-800">Description</h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {selectedIncident.description}
        </p>
      </div>

      {(user.role === "admin" ||
  (user.role === "engineer" &&
    String(selectedIncident.assignedTo?._id) ===
String(user._id || user.id))) && (
  <div className="mt-5">
    <label className="text-sm font-semibold text-slate-800">
      Resolution Notes
    </label>

    <textarea
      value={selectedIncident.resolutionNotes || ""}
      onChange={(e) =>
        setSelectedIncident({
          ...selectedIncident,
          resolutionNotes: e.target.value,
        })
      }
      placeholder="Describe how this incident was resolved..."
      rows={3}
      className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500"
    />

    <button
      onClick={async () => {
        try {
          await api.patch(`/incidents/${selectedIncident._id}`, {
            resolutionNotes: selectedIncident.resolutionNotes,
          });
          alert("Resolution notes saved!");
        } catch (error) {
          alert(error.response?.data?.message || "Failed to save notes.");
        }
      }}
      className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
    >
      Save Resolution Notes
    </button>
  </div>
)}

      <div className="mt-7 border-t border-slate-100 pt-5">
        <h3 className="font-semibold text-slate-900">Comments</h3>

        {detailsLoading ? (
          <p className="mt-3 text-sm text-slate-500">Loading details...</p>
        ) : incidentComments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No comments yet.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {incidentComments.map((comment) => (
              <div key={comment._id} className="rounded-lg bg-slate-50 p-3">
                <p className="text-sm font-semibold text-slate-800">
                  {comment.user?.name || comment.author?.name || "User"}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {comment.content}
                </p>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
          <input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Send
          </button>
        </form>
      </div>

      <div className="mt-7 border-t border-slate-100 pt-5">
        <h3 className="font-semibold text-slate-900">Activity history</h3>

        {incidentActivities.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No activity recorded.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {incidentActivities.map((activity) => (
              <div key={activity._id} className="flex gap-3 text-sm">
                <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                <div>
                  <p className="font-medium text-slate-700">
                    {activity.action || activity.actionType || "Incident updated"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {activity.createdAt
                      ? new Date(activity.createdAt).toLocaleString("en-IN")
                      : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default App;
