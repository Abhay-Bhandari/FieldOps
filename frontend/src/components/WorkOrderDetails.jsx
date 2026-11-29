
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getWorkOrderById } from "../services/workOrderService";

function WorkOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workOrder, setWorkOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadWorkOrder() {
      try {
        setLoading(true);
        setError("");

        const data = await getWorkOrderById(id);

        if (!data) {
          setError("Work order not found.");
          return;
        }

        setWorkOrder(data);
      } catch (err) {
        console.error("Failed to load work order:", err);
        setError("Unable to load work order details.");
      } finally {
        setLoading(false);
      }
    }

    loadWorkOrder();
  }, [id]);

  const getPriorityIcon = (priority) => {
    switch ((priority || "").toUpperCase()) {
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
      <div className="details-loading">
        <div className="loading-spinner"></div>
        <p>Loading work order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="details-page">
        <div className="details-error">
          <h2>Work Order Unavailable</h2>
          <p>{error}</p>
          <button
            className="back-button"
            onClick={() => navigate("/")}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const priorityClass = (workOrder.priority || "").toLowerCase();
  const statusClass = (workOrder.status || "").toLowerCase();

  return (
    <div className="details-page">

      {/* Breadcrumb and back navigation */}
      <div className="details-navigation">
        <button
          className="back-button"
          onClick={() => navigate("/")}
        >
          <span>←</span> Back to Dashboard
        </button>

        <span className="breadcrumb">
          Work Orders / {workOrder.id}
        </span>
      </div>

      {/* Page heading */}
      <div className="details-header">
        <div>
          <span className="dashboard-eyebrow">
            WORK ORDER DETAILS
          </span>

          <h2>{workOrder.title}</h2>

          <p>
            Review work order information and proceed with inspection.
          </p>
        </div>

        <span className={`priority ${priorityClass}`}>
          {getPriorityIcon(workOrder.priority)}
          {workOrder.priority}
        </span>
      </div>

      {/* Main information card */}
      <div className="details-layout">

        <div className="details-main-card">

          <div className="details-card-heading">
            <div>
              <h3>Work Order Information</h3>
              <p>General information about this assignment.</p>
            </div>

            <span className={`work-status ${statusClass}`}>
              <span className="status-dot"></span>
              {workOrder.status}
            </span>
          </div>

          <div className="details-information-grid">

            <div className="detail-item">
              <span className="detail-label">
                Work Order ID
              </span>
              <strong>{workOrder.id}</strong>
            </div>

            <div className="detail-item">
              <span className="detail-label">
                Asset ID
              </span>
              <strong>{workOrder.assetId || "Not available"}</strong>
            </div>

            <div className="detail-item">
              <span className="detail-label">
                Location
              </span>
              <strong>
                <span className="detail-icon">⌖</span>
                {workOrder.location || "Not available"}
              </strong>
            </div>

            <div className="detail-item">
              <span className="detail-label">
                Priority
              </span>
              <strong className="detail-priority">
                {getPriorityIcon(workOrder.priority)}
                {workOrder.priority}
              </strong>
            </div>

            <div className="detail-item">
              <span className="detail-label">
                Current Status
              </span>
              <strong>{workOrder.status}</strong>
            </div>

          </div>

        </div>

        {/* Inspection action card */}
        <div className="inspection-action-card">

          <div className="inspection-action-icon">
            <span>✓</span>
          </div>

          <h3>Ready to inspect?</h3>

          <p>
            Start the inspection process to record findings,
            evaluate conditions and upload supporting photos.
          </p>

          <button
            className="start-inspection-btn"
            onClick={() =>
              navigate(`/work-orders/${id}/inspection`)
            }
          >
            Start Inspection
            <span>→</span>
          </button>

        </div>

      </div>
    </div>
  );
}

export default WorkOrderDetails;
