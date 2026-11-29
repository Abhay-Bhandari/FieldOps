
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getAllInspections,
  getPhotosByInspection,
  getPhotoBlob,
  reviewInspection,
} from "../services/supervisorService";

const QUESTION_LABELS = {
  physicalCondition: "Physical Condition",
  electricalConnections: "Electrical Connections",
  safetyStandards: "Safety Standards",
  operationalStatus: "Operational Status",
};

function SupervisorInspectionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [inspection, setInspection] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [photoUrls, setPhotoUrls] = useState({});

  useEffect(() => {
    async function loadInspection() {
      try {
        const inspections = await getAllInspections();

        const selectedInspection = inspections.find(
          (item) => item.id === id
        );

        if (!selectedInspection) {
          throw new Error("Inspection not found.");
        }

        setInspection(selectedInspection);

        const photoData = await getPhotosByInspection(id);
        setPhotos(photoData || []);
      } catch (err) {
        console.error("Failed to load inspection:", err);
        setError(err.message || "Failed to load inspection details.");
      } finally {
        setLoading(false);
      }
    }

    loadInspection();
  }, [id]);

  useEffect(() => {
    let isCancelled = false;
    const createdUrls = [];

    async function loadPhotoUrls() {
      try {
        const entries = await Promise.all(
          photos.map(async (photo) => {
            const blob = await getPhotoBlob(photo.id);
            const url = URL.createObjectURL(blob);

            if (isCancelled) {
              URL.revokeObjectURL(url);
              return [photo.id, null];
            }

            createdUrls.push(url);
            return [photo.id, url];
          })
        );

        if (!isCancelled) {
          setPhotoUrls(Object.fromEntries(entries));
        }
      } catch (error) {
        console.error("Failed to load inspection photos:", error);
      }
    }

    if (photos.length > 0) {
      loadPhotoUrls();
    } else {
      setPhotoUrls({});
    }

    return () => {
      isCancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photos]);

  async function handleReview(decision) {
    if (!inspection || reviewing) return;

    setReviewing(true);
    setMessage("");

    try {
      const updatedInspection = await reviewInspection(
        inspection.id,
        decision
      );

      setInspection((previous) => ({
        ...previous,
        status: updatedInspection.status,
        updatedAt: updatedInspection.updatedAt,
      }));

      setMessage(
        decision === "APPROVED"
          ? "Inspection approved successfully."
          : "Inspection rejected successfully."
      );
    } catch (err) {
      console.error("Review failed:", err);
      setMessage("Failed to review inspection. Please try again.");
    } finally {
      setReviewing(false);
    }
  }

  function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleString();
  }

  function getStatusClass(status) {
    return (status || "").toLowerCase();
  }

  function getAnswerClass(answer) {
    return (answer || "").toLowerCase();
  }

  if (loading) {
    return (
      <div className="supervisor-dashboard">
        <div className="supervisor-loading">
          Loading inspection details...
        </div>
      </div>
    );
  }

  if (error || !inspection) {
    return (
      <div className="supervisor-dashboard">
        <button
          className="supervisor-details-btn"
          onClick={() => navigate("/supervisor")}
        >
          ← Back to Dashboard
        </button>

        <div className="supervisor-message error">
          {error || "Inspection not found."}
        </div>
      </div>
    );
  }

  const answers = inspection.answers || {};

  return (
    <div className="supervisor-dashboard">

      {/* Page Header */}

      <div className="supervisor-detail-header">
        <button
          className="supervisor-back-btn"
          onClick={() => navigate("/supervisor")}
        >
          ← Back to Dashboard
        </button>

        <div className="supervisor-detail-heading">
          <div>
            <span className="supervisor-card-label">
              FIELD OPERATIONS / INSPECTIONS
            </span>

            <h1>Inspection Details</h1>

            <p>
              Review technician findings, checklist responses and
              uploaded evidence.
            </p>
          </div>

          <span
            className={`inspection-status ${getStatusClass(
              inspection.status
            )}`}
          >
            {inspection.status}
          </span>
        </div>
      </div>

      {/* Review Message */}

      {message && (
        <div
          className={`supervisor-message ${message.startsWith("Failed") ? "error" : "success"
            }`}
        >
          {message}
        </div>
      )}

      {/* Work Order Information */}

      <section className="supervisor-detail-card">
        <div className="supervisor-detail-card-heading">
          <div>
            <span className="supervisor-card-label">
              WORK ORDER INFORMATION
            </span>
            <h2>{inspection.workOrderId}</h2>
          </div>
        </div>

        <div className="supervisor-info-grid">
          <div>
            <span>Inspection ID</span>
            <strong>{inspection.id}</strong>
          </div>

          <div>
            <span>Current Status</span>
            <strong>{inspection.status}</strong>
          </div>

          <div>
            <span>Last Updated</span>
            <strong>{formatDate(inspection.updatedAt)}</strong>
          </div>

          <div>
            <span>Uploaded Photos</span>
            <strong>{photos.length} Photos</strong>
          </div>
        </div>
      </section>

      {/* Checklist */}

      <section className="supervisor-detail-card">
        <div className="supervisor-detail-card-heading">
          <div>
            <span className="supervisor-card-label">
              TECHNICIAN ASSESSMENT
            </span>
            <h2>Inspection Checklist</h2>
            <p>Review the technician's responses to each inspection item.</p>
          </div>

          <span className="inspection-total-badge">
            {Object.keys(answers).length} Items
          </span>
        </div>

        <div className="supervisor-answer-list">
          {Object.entries(answers).map(([question, answer], index) => (
            <div className="supervisor-answer-row" key={question}>
              <div className="supervisor-answer-number">
                {String(index + 1).padStart(2, "0")}
              </div>

              <div className="supervisor-answer-question">
                <strong>
                  {QUESTION_LABELS[question] || question}
                </strong>
              </div>

              <span
                className={`supervisor-answer-badge ${getAnswerClass(
                  answer
                )}`}
              >
                {answer === "PASS" && "✓ "}
                {answer === "FAIL" && "✕ "}
                {answer === "NA" && "— "}
                {answer}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Technician Comments */}

      <section className="supervisor-detail-card">
        <div className="supervisor-detail-card-heading">
          <div>
            <span className="supervisor-card-label">
              FIELD NOTES
            </span>
            <h2>Technician Comments</h2>
          </div>
        </div>

        <div className="supervisor-comments">
          {inspection.comments?.trim()
            ? inspection.comments
            : "No comments were provided by the technician."}
        </div>
      </section>

      {/* Uploaded Photos */}

      <section className="supervisor-detail-card">
        <div className="supervisor-detail-card-heading">
          <div>
            <span className="supervisor-card-label">
              VISUAL EVIDENCE
            </span>
            <h2>Inspection Photos</h2>
            <p>Photos uploaded by the technician during inspection.</p>
          </div>

          <span className="inspection-total-badge">
            {photos.length} Photos
          </span>
        </div>

        {photos.length === 0 ? (
          <div className="supervisor-photo-empty">
            No photos have been uploaded for this inspection.
          </div>
        ) : (
          <div className="supervisor-detail-photo-grid">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="supervisor-detail-photo"
              >
                {photoUrls[photo.id] ? (
                  <img
                    src={photoUrls[photo.id]}
                    alt={photo.fileName || "Inspection evidence"}
                  />
                ) : (
                  <p>Loading photo...</p>
                )}

                <p>{photo.fileName}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Supervisor Review */}

      {inspection.status === "SUBMITTED" && (
        <section className="supervisor-detail-card supervisor-review-card">
          <div>
            <span className="supervisor-card-label">
              SUPERVISOR ACTION
            </span>

            <h2>Review Inspection</h2>

            <p>
              Verify the checklist and supporting evidence before
              making your decision.
            </p>
          </div>

          <div className="supervisor-detail-review-actions">
            <button
              className="approve-button"
              onClick={() => handleReview("APPROVED")}
              disabled={reviewing}
            >
              {reviewing ? "Processing..." : "✓ Approve Inspection"}
            </button>

            <button
              className="reject-button"
              onClick={() => handleReview("REJECTED")}
              disabled={reviewing}
            >
              {reviewing ? "Processing..." : "✕ Reject Inspection"}
            </button>
          </div>
        </section>
      )}

    </div>
  );
}



export default SupervisorInspectionDetails;
