
import { useEffect, useState } from "react";
import {
  getAllWorkOrders,
  seedDemoWorkOrders
} from "../services/workOrderService";
import { useNavigate } from "react-router-dom";

function TechnicianDashboard() {
  const [workOrders, setWorkOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    async function loadData() {
      try {
        await seedDemoWorkOrders();
        const data = await getAllWorkOrders();
        setWorkOrders(data);
      } catch (error) {
        console.error("Failed to load work orders:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredOrders = workOrders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (order.title || "").toLowerCase().includes(searchText) ||
      (order.id || "").toLowerCase().includes(searchText) ||
      (order.location || "").toLowerCase().includes(searchText);

    const matchesPriority =
      priority === "ALL" || order.priority === priority;

    const matchesStatus =
      status === "ALL" ||
      (order.status || "").toUpperCase() === status;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  const highPriorityCount = workOrders.filter(
    (order) => order.priority === "HIGH"
  ).length;

  const completedCount = workOrders.filter(
    (order) => order.status === "COMPLETED"
  ).length;

  const getPriorityIcon = (value) => {
    switch ((value || "").toUpperCase()) {
      case "HIGH":
        return "⚠";
      case "MEDIUM":
        return "⚡";
      case "LOW":
        return "✓";
      default:
        return "•";
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your work orders...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* Dashboard heading */}
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            FIELD OPERATIONS
          </span>
          <h2>Technician Dashboard</h2>
          <p>Manage and track your assigned field work.</p>
        </div>

        <div className="online-status">
          <span className="online-dot"></span>
          Local data available
        </div>
      </div>

      {/* Statistics */}
      <div className="stats">

        <div className="stat-card total-stat">
          <div className="stat-icon blue-icon">▤</div>
          <div className="stat-info">
            <p>Total Assignments</p>
            <h3>{workOrders.length}</h3>
            <span>All assigned work orders</span>
          </div>
        </div>

        <div className="stat-card high-stat">
          <div className="stat-icon red-icon">⚠</div>
          <div className="stat-info">
            <p>High Priority</p>
            <h3>{highPriorityCount}</h3>
            <span>Requires attention</span>
          </div>
        </div>

        <div className="stat-card completed-stat">
          <div className="stat-icon green-icon">✓</div>
          <div className="stat-info">
            <p>Completed</p>
            <h3>{completedCount}</h3>
            <span>Successfully completed</span>
          </div>
        </div>

      </div>

      {/* Work orders */}
      <div className="work-order-section">

        <div className="section-heading">
          <div>
            <h2>My Work Orders</h2>
            <p>View and manage your assigned tasks.</p>
          </div>

          <span className="order-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        {/* Status filters */}

        {/* Status filters */}
        <div className="status-filters">
          {["ALL", "ASSIGNED", "COMPLETED"].map((item) => (
            <button
              key={item}
              className={`status-filter ${status === item ? "active" : ""}`}
              onClick={() => setStatus(item)}
            >
              {item}
            </button>
          ))}
        </div>


        {/* Search and priority filter */}
        <div className="filters">

          <div className="search-wrapper">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search by work order ID, title or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="ALL">All priorities</option>
            <option value="HIGH">High priority</option>
            <option value="MEDIUM">Medium priority</option>
            <option value="LOW">Low priority</option>
          </select>

        </div>

        {/* Work order cards */}
        <div className="work-order-grid">

          {filteredOrders.map((order) => {
            const orderPriority = (order.priority || "LOW").toLowerCase();
            const orderStatus = (order.status || "ASSIGNED").toLowerCase();

            return (
              <div className="work-order-card" key={order.id}>

                <div className="card-top">
                  <span className="work-order-id">
                    {order.id}
                  </span>

                  <span className={`priority ${orderPriority}`}>
                    {getPriorityIcon(order.priority)}
                    {order.priority}
                  </span>
                </div>

                <h3>{order.title}</h3>

                <div className="card-location">
                  <span>⌖</span>
                  {order.location}
                </div>

                <div className="card-divider"></div>

                <div className="card-bottom">

                  <span className={`work-status ${orderStatus}`}>
                    <span className="status-dot"></span>
                    {order.status}
                  </span>

                  <button
                    className="view-details-btn"
                    onClick={() =>
                      navigate(`/work-orders/${order.id}`)
                    }
                  >
                    View Details
                    <span>→</span>
                  </button>

                </div>

              </div>
            );
          })}

        </div>

        {filteredOrders.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">⌕</div>
            <h3>No work orders found</h3>
            <p>Try changing your search or filters.</p>
            <button
              onClick={() => {
                setSearch("");
                setPriority("ALL");
                setStatus("ALL");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default TechnicianDashboard;
