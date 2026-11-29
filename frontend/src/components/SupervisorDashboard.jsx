
import { useEffect, useState } from "react";
import { createWorkOrder } from "../services/workOrderService";
import { useNavigate } from "react-router-dom";
import {
  getAllInspections,
  reviewInspection
} from "../services/supervisorService";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function SupervisorDashboard() {
  const navigate = useNavigate();

  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewingId, setReviewingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState("");

  const [newWorkOrder, setNewWorkOrder] = useState({
    id: "",
    title: "",
    location: "",
    priority: "MEDIUM",
    status: "OPEN",
    assetId: "",
  });
  const handleCreateWorkOrder = async (event) => {
    event.preventDefault();
    setCreating(true);
    setCreateMessage("");

    try {
      const created = await createWorkOrder(newWorkOrder);

      setCreateMessage(`Work order ${created.id} created successfully!`);
      setNewWorkOrder({
        id: "",
        title: "",
        location: "",
        priority: "MEDIUM",
        status: "OPEN",
        assetId: "",
      });

      setShowCreateForm(false);
    } catch (error) {
      setCreateMessage(error.message || "Failed to create work order.");
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    async function loadInspections() {
      try {
        const data = await getAllInspections();
        setInspections(data);
      } catch (err) {
        setError(err.message || "Failed to load inspections.");
      } finally {
        setLoading(false);
      }
    }

    loadInspections();
  }, []);

  const handleReview = async (id, decision) => {
    setReviewingId(id);
    setReviewMessage("");

    try {
      await reviewInspection(id, decision);

      setInspections((previous) =>
        previous.map((inspection) =>
          inspection.id === id
            ? { ...inspection, status: decision }
            : inspection
        )
      );

      setReviewMessage(
        `Inspection ${decision.toLowerCase()} successfully.`
      );

    } catch (error) {
      console.error("Review failed:", error);
      setReviewMessage("Failed to review inspection. Please try again.");
    } finally {
      setReviewingId(null);
    }
  };

  const total = inspections.length;

  const drafts = inspections.filter(
    (inspection) => inspection.status === "DRAFT"
  ).length;

  const submitted = inspections.filter(
    (inspection) => inspection.status === "SUBMITTED"
  ).length;

  const approved = inspections.filter(
    (inspection) => inspection.status === "APPROVED"
  ).length;

  const statusFilters = [
    { label: "All", value: "ALL" },
    { label: "Draft", value: "DRAFT" },
    { label: "Submitted", value: "SUBMITTED" },
    { label: "Approved", value: "APPROVED" },
    { label: "Rejected", value: "REJECTED" }
  ];

  const filteredInspections = inspections.filter((inspection) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (inspection.workOrderId || "").toLowerCase().includes(searchText) ||
      (inspection.id || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      inspection.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="supervisor-dashboard">
        <div className="supervisor-loading">
          Loading inspections...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="supervisor-dashboard">
        <div className="supervisor-message error">{error}</div>
      </div>
    );
  }

  return (
    <div className="supervisor-dashboard">

      {/* Dashboard Header */}

      <div className="supervisor-header">
        <div>
          <span className="dashboard-eyebrow">
            FIELD OPERATIONS
          </span>

          <h1>Supervisor Dashboard</h1>

          <p>
            Review technician inspections and monitor field operations.
          </p>
        </div>

        <div className="supervisor-header-actions">
          <button
            className="create-work-order-btn"
            onClick={() => {
              setShowCreateForm(!showCreateForm);
              setCreateMessage("");
            }}
          >
            + Create Work Order
          </button>

          <span className="supervisor-online-status">
            <span className="status-dot"></span>
            Inspection data available
          </span>
        </div>
      </div>
      {/* Create Work Order Form */}
      {showCreateForm && (
        <section className="create-work-order-section">
          <div className="supervisor-section-header">
            <div>
              <h2>Create New Work Order</h2>
              <p>Enter the details for a new field operation.</p>
            </div>
          </div>

          <form onSubmit={handleCreateWorkOrder}>
            <div className="work-order-form-grid">
              <input
                type="text"
                placeholder="Work Order ID"
                value={newWorkOrder.id}
                onChange={(e) =>
                  setNewWorkOrder({ ...newWorkOrder, id: e.target.value })
                }
                required
              />

              <input
                type="text"
                placeholder="Title"
                value={newWorkOrder.title}
                onChange={(e) =>
                  setNewWorkOrder({ ...newWorkOrder, title: e.target.value })
                }
                required
              />

              <input
                type="text"
                placeholder="Location"
                value={newWorkOrder.location}
                onChange={(e) =>
                  setNewWorkOrder({ ...newWorkOrder, location: e.target.value })
                }
                required
              />

              <input
                type="text"
                placeholder="Asset ID"
                value={newWorkOrder.assetId}
                onChange={(e) =>
                  setNewWorkOrder({ ...newWorkOrder, assetId: e.target.value })
                }
                required
              />

              <select
                value={newWorkOrder.priority}
                onChange={(e) =>
                  setNewWorkOrder({ ...newWorkOrder, priority: e.target.value })
                }
              >
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
              </select>
            </div>

            <div className="work-order-form-actions">
              <button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create Work Order"}
              </button>

              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {createMessage && (
        <div className="supervisor-message success">
          {createMessage}
        </div>
      )}

      {/* Statistics */}

      <div className="dashboard-stats">

        <div className="supervisor-stat-card total">
          <div className="supervisor-stat-icon">▤</div>

          <div>
            <p>Total Inspections</p>
            <h2>{total}</h2>
            <span>All recorded inspections</span>
          </div>
        </div>

        <div className="supervisor-stat-card draft">
          <div className="supervisor-stat-icon">◷</div>

          <div>
            <p>Draft Inspections</p>
            <h2>{drafts}</h2>
            <span>Work in progress</span>
          </div>
        </div>

        <div className="supervisor-stat-card submitted">
          <div className="supervisor-stat-icon">✓</div>

          <div>
            <p>Submitted for Review</p>
            <h2>{submitted}</h2>
            <span>Requires your attention</span>
          </div>
        </div>

      </div>

      {/* Inspection List */}

      <section className="supervisor-inspection-section">

        <div className="supervisor-section-header">
          <div>
            <h2>Inspection Reviews</h2>
            <p>View and manage technician inspection reports.</p>
          </div>

          <span className="inspection-total-badge">
            {filteredInspections.length} Inspections
          </span>
        </div>

        {/* Status Filters */}

        <div className="supervisor-filters">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              className={`supervisor-filter-btn ${statusFilter === filter.value ? "active" : ""
                }`}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Search */}

        <div className="supervisor-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search by work order ID or inspection ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {reviewMessage && (
          <div className="supervisor-message success">
            {reviewMessage}
          </div>
        )}

        {/* Inspection Cards */}

        {filteredInspections.length === 0 ? (
          <div className="supervisor-empty-state">
            <div>▤</div>
            <h3>No inspections found</h3>
            <p>
              Try changing your search or selecting another status.
            </p>
          </div>
        ) : (

          <div className="inspection-list">

            {filteredInspections.map((inspection) => (

              <div className="inspection-card" key={inspection.id}>

                <div className="supervisor-card-top">
                  <div>
                    <span className="supervisor-card-label">
                      WORK ORDER
                    </span>

                    <h3>{inspection.workOrderId}</h3>
                  </div>

                  <span
                    className={`inspection-status ${inspection.status.toLowerCase()
                      }`}
                  >
                    {inspection.status}
                  </span>
                </div>

                <div className="supervisor-card-details">

                  <div>
                    <span>Inspection ID</span>
                    <strong>{inspection.id}</strong>
                  </div>

                  <div>
                    <span>Last Updated</span>
                    <strong>
                      {formatDate(inspection.updatedAt)}
                    </strong>
                  </div>

                </div>

                <div className="supervisor-card-summary">

                  <div className="summary-item">
                    <span>Checklist Answers</span>
                    <strong>
                      {Object.keys(inspection.answers || {}).length} Questions
                    </strong>
                  </div>

                  <div className="summary-item">
                    <span>Technician Comments</span>
                    <p>
                      {inspection.comments?.trim() ||
                        "No comments provided"}
                    </p>
                  </div>

                </div>

                <div className="supervisor-card-actions">

                  <button
                    className="supervisor-details-btn"
                    onClick={() =>
                      navigate(
                        `/supervisor/inspections/${inspection.id}`
                      )
                    }
                  >
                    View Details →
                  </button>

                  {inspection.status === "SUBMITTED" && (

                    <div className="review-actions">

                      <button
                        className="approve-button"
                        disabled={reviewingId === inspection.id}
                        onClick={() =>
                          handleReview(inspection.id, "APPROVED")
                        }
                      >
                        {reviewingId === inspection.id
                          ? "Processing..."
                          : "✓ Approve"}
                      </button>

                      <button
                        className="reject-button"
                        disabled={reviewingId === inspection.id}
                        onClick={() =>
                          handleReview(inspection.id, "REJECTED")
                        }
                      >
                        ✕ Reject
                      </button>

                    </div>

                  )}

                </div>

              </div>

            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default SupervisorDashboard;
