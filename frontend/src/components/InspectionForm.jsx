
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { syncPendingOperations } from "../services/syncService";

import { getWorkOrderById } from "../services/workOrderService";

import {
  saveInspection,
  getOrCreateInspection
} from "../services/inspectionService";

import {
  savePhoto,
  getPhotosByInspection
} from "../services/photoService";

const QUESTIONS = [
  {
    id: "physicalCondition",
    question: "Is the physical condition satisfactory?",
    description: "Check for visible damage, corrosion or wear."
  },
  {
    id: "electricalConnections",
    question: "Are electrical connections secure?",
    description: "Inspect wiring, terminals and electrical connections."
  },
  {
    id: "safetyStandards",
    question: "Are safety standards followed?",
    description: "Verify the required safety measures and precautions."
  },
  {
    id: "operationalStatus",
    question: "Is the equipment operating correctly?",
    description: "Verify that the equipment functions as expected."
  }
];

const OPTIONS = [
  { value: "PASS", icon: "✓", label: "Pass" },
  { value: "FAIL", icon: "✕", label: "Fail" },
  { value: "NA", icon: "—", label: "N/A" }
];

function InspectionForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workOrder, setWorkOrder] = useState(null);
  const [inspectionId, setInspectionId] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  const [inspectionStatus, setInspectionStatus] = useState("DRAFT");
  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState("");

  const [photos, setPhotos] = useState([]);
  const [photoMessage, setPhotoMessage] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load work order and existing inspection
  useEffect(() => {
    async function loadData() {
      try {
        const order = await getWorkOrderById(id);

        if (!order) {
          setMessage("Work order not found.");
          return;
        }

        setWorkOrder(order);

        const existing = await getOrCreateInspection(id);

        setInspectionId(existing.id);
        setInspectionStatus(existing.status || "DRAFT");
        setAnswers(existing.answers || {});
        setComments(existing.comments || "");

        const savedPhotos = await getPhotosByInspection(existing.id);
        setPhotos(savedPhotos);

      } catch (error) {
        console.error("Failed to load inspection:", error);
        setMessage("Failed to load inspection.");
      }
    }

    loadData();
  }, [id]);

  function handleAnswerChange(questionId, value) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value
    }));
  }

  // Save inspection as draft
  async function handleSave() {
    if (!workOrder || !inspectionId) return;

    setSaving(true);
    setMessage("");

    try {
      const inspection = {
        id: inspectionId,
        workOrderId: id,
        answers,
        comments,
        status: "DRAFT",
        updatedAt: Date.now()
      };

      await saveInspection(inspection);
      setInspectionStatus("DRAFT");
      setMessage("Inspection saved locally!");

    } catch (error) {
      console.error("Inspection save failed:", error);
      setMessage("Could not save inspection.");

    } finally {
      setSaving(false);
    }
  }

  // Submit inspection
  async function handleSubmit() {
    if (!workOrder || !inspectionId) return;

    if (inspectionStatus === "SUBMITTED") {
      setMessage("This inspection has already been submitted.");
      return;
    }

    const unanswered = QUESTIONS.filter(
      (question) => !answers[question.id]
    );

    if (unanswered.length > 0) {
      setMessage(
        `Please answer all ${unanswered.length} remaining checklist questions.`
      );
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const inspection = {
        id: inspectionId,
        workOrderId: id,
        answers,
        comments,
        status: "SUBMITTED",
        updatedAt: Date.now()
      };

      await saveInspection(inspection);

      setInspectionStatus("SUBMITTED");
      setMessage(
        "Inspection submitted successfully! It is saved locally and will synchronize automatically."
      );

    } catch (error) {
      console.error("Inspection submission failed:", error);
      setMessage("Could not submit inspection.");

    } finally {
      setSaving(false);
    }
  }

  // Upload photo
  async function handlePhotoUpload(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!inspectionId) {
      setPhotoMessage("Inspection is still loading.");
      event.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setPhotoMessage("Please select an image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      const photo = {
        id: crypto.randomUUID(),
        inspectionId: inspectionId,
        workOrderId: id,
        blob: file,
        fileName: file.name,
        mimeType: file.type,
        syncStatus: "PENDING",
        createdAt: Date.now()
      };

      await savePhoto(photo);

      const updatedPhotos = await getPhotosByInspection(inspectionId);

      setPhotos(updatedPhotos);
      setPhotoMessage("Photo saved locally!");

    } catch (error) {
      console.error("Photo saving failed:", error);
      setPhotoMessage("Could not save photo.");
    }

    event.target.value = "";
  }

  // Manual synchronization
  async function handleSync() {
    if (!navigator.onLine) {
      setSyncMessage("You are offline. Connect to the internet first.");
      return;
    }

    setSyncing(true);
    setSyncMessage("");

    try {
      const result = await syncPendingOperations();
      setSyncMessage(result.message);
    } catch (error) {
      console.error("Synchronization error:", error);
      setSyncMessage("Synchronization failed. Please try again.");
    } finally {
      setSyncing(false);
    }
  }

  const answeredCount = QUESTIONS.filter(
    (question) => Boolean(answers[question.id])
  ).length;

  const progress = Math.round(
    (answeredCount / QUESTIONS.length) * 100
  );

  const submitted = inspectionStatus === "SUBMITTED";

  if (!workOrder) {
    return (
      <div className="inspection-page">
        <div className="inspection-loading">
          <p>{message || "Loading inspection..."}</p>

          <button
            className="inspection-secondary-btn"
            onClick={() => navigate("/")}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="inspection-page">

      {/* Navigation */}
      <div className="inspection-breadcrumb">
        <button
          className="inspection-back-btn"
          onClick={() => navigate(`/work-orders/${id}`)}
        >
          ← Back to Work Order
        </button>

        <span>Work Orders / {id} / Inspection</span>
      </div>

      {/* Page heading */}
      <div className="inspection-header">
        <div>
          <span className="inspection-eyebrow">
            FIELD OPERATIONS
          </span>

          <h2>Inspection Checklist</h2>

          <p>
            Complete the inspection checklist and record your findings.
          </p>
        </div>

        <span className={`inspection-status-badge ${submitted ? "submitted" : "draft"}`}>
          <span className="status-dot"></span>
          {inspectionStatus}
        </span>
      </div>

      {/* Work order summary */}
      <div className="inspection-order-summary">
        <div className="order-summary-icon">▤</div>

        <div className="order-summary-info">
          <span>WORK ORDER</span>
          <h3>{workOrder.title}</h3>
          <p>
            {workOrder.id} <span>•</span> {workOrder.location}
          </p>
        </div>

        <span className={`priority ${(workOrder.priority || "").toLowerCase()}`}>
          {workOrder.priority === "HIGH"
            ? "⚠ "
            : workOrder.priority === "MEDIUM"
              ? "⚡ "
              : "✓ "}
          {workOrder.priority}
        </span>
      </div>

      {/* Progress */}
      <div className="inspection-progress-card">
        <div className="progress-heading">
          <div>
            <h3>Inspection Progress</h3>
            <p>Complete all checklist questions before submitting.</p>
          </div>

          <strong>{progress}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="progress-footer">
          <span>{answeredCount} of {QUESTIONS.length} questions answered</span>
          <span>{QUESTIONS.length - answeredCount} remaining</span>
        </div>
      </div>

      {/* Checklist */}
      <div className="inspection-section">
        <div className="inspection-section-heading">
          <div>
            <h3>Inspection Checklist</h3>
            <p>Evaluate each item based on your physical inspection.</p>
          </div>

          <span className="question-count">
            {QUESTIONS.length} Questions
          </span>
        </div>

        <div className="inspection-questions">
          {QUESTIONS.map((item, index) => (
            <div className="inspection-question-card" key={item.id}>

              <div className="question-heading">
                <span className="question-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="question-text">
                  <h4>{item.question}</h4>
                  <p>{item.description}</p>
                </div>

                {answers[item.id] && (
                  <span className={`answer-indicator ${answers[item.id].toLowerCase()}`}>
                    {answers[item.id] === "PASS"
                      ? "✓ Pass"
                      : answers[item.id] === "FAIL"
                        ? "✕ Fail"
                        : "— N/A"}
                  </span>
                )}
              </div>

              <div className="answer-options">
                {OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`answer-option ${option.value.toLowerCase()} ${answers[item.id] === option.value ? "selected" : ""
                      } ${submitted ? "disabled" : ""}`}
                  >
                    <input
                      type="radio"
                      name={item.id}
                      value={option.value}
                      checked={answers[item.id] === option.value}
                      disabled={submitted}
                      onChange={() =>
                        handleAnswerChange(item.id, option.value)
                      }
                    />

                    <span className="answer-option-icon">
                      {option.icon}
                    </span>

                    <span>{option.label}</span>
                  </label>
                ))}
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div className="inspection-section">
        <div className="inspection-section-heading">
          <div>
            <h3>Technician Comments</h3>
            <p>Record additional observations or maintenance findings.</p>
          </div>
        </div>

        <div className="inspection-input-card">
          <label htmlFor="inspection-comments">
            Inspection observations
          </label>

          <textarea
            id="inspection-comments"
            rows="5"
            placeholder="Describe any issues, observations or additional findings..."
            value={comments}
            disabled={submitted}
            onChange={(event) => setComments(event.target.value)}
          />

          <span className="input-hint">
            Provide relevant details to help the supervisor review this inspection.
          </span>
        </div>
      </div>

      {/* Photo uploads */}
      <div className="inspection-section">
        <div className="inspection-section-heading">
          <div>
            <h3>Inspection Photos</h3>
            <p>Upload photographs as supporting inspection evidence.</p>
          </div>

          <span className="question-count">
            {photos.length} Photos
          </span>
        </div>

        <div className="inspection-upload-card">

          {!submitted && (
            <label
              className="photo-upload-area"
              htmlFor="inspection-photo-input"
            >
              <div className="upload-icon">↑</div>
              <h4>Upload inspection photos</h4>
              <p>Click to browse or capture an image using your device.</p>
              <span>PNG, JPG or other image formats • Maximum 5 MB</span>

              <input
                id="inspection-photo-input"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoUpload}
                disabled={!inspectionId}
              />
            </label>
          )}

          {photoMessage && (
            <p className="inspection-feedback">{photoMessage}</p>
          )}

          {photos.length > 0 && (
            <div className="inspection-photo-grid">
              {photos.map((photo) => (
                <PhotoPreview key={photo.id} photo={photo} />
              ))}
            </div>
          )}

          {photos.length === 0 && submitted && (
            <p className="inspection-empty-photos">
              No inspection photos were uploaded.
            </p>
          )}
        </div>
      </div>

      {/* Synchronization */}
      <div className="inspection-sync-card">
        <div className="sync-icon">☁</div>

        <div className="sync-info">
          <h4>Offline synchronization</h4>
          <p>
            Your inspection and photos are stored locally and can
            synchronize when internet connectivity is available.
          </p>

          {syncMessage && (
            <span className="sync-feedback">{syncMessage}</span>
          )}
        </div>

        <button
          className="sync-now-btn"
          onClick={handleSync}
          disabled={syncing}
        >
          {syncing ? "Syncing..." : "↻ Sync Now"}
        </button>
      </div>

      {/* Feedback */}
      {message && (
        <div className={`inspection-message ${message.toLowerCase().includes("could not") ||
            message.toLowerCase().includes("please answer")
            ? "error"
            : "success"
          }`}>
          {message}
        </div>
      )}

      {/* Actions */}
      <div className="inspection-actions">

        <button
          className="inspection-secondary-btn"
          onClick={() => navigate(`/work-orders/${id}`)}
        >
          Cancel
        </button>

        <div className="inspection-primary-actions">

          <button
            className="save-inspection-btn"
            onClick={handleSave}
            disabled={saving || submitted}
          >
            {saving ? "Saving..." : "Save Draft"}
          </button>

          <button
            className="submit-inspection-btn"
            onClick={handleSubmit}
            disabled={saving || submitted}
          >
            {saving
              ? "Processing..."
              : submitted
                ? "✓ Inspection Submitted"
                : "Submit Inspection →"}
          </button>

        </div>
      </div>

    </div>
  );
}

// Photo preview component
function PhotoPreview({ photo }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(photo.blob);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [photo.blob]);

  if (!previewUrl) return null;

  return (
    <div className="inspection-photo-card">
      <img
        src={previewUrl}
        alt={photo.fileName}
      />

      <div className="inspection-photo-info">
        <span title={photo.fileName}>{photo.fileName}</span>
        <small>
          {photo.syncStatus === "SYNCED"
            ? "✓ Uploaded"
            : "● Pending upload"}
        </small>
      </div>
    </div>
  );
}

export default InspectionForm;
