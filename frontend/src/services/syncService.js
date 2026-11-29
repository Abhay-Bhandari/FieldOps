import { db } from "../db/database";

const API_URL = "http://localhost:8081/api";

function getAuthHeaders() {
  const token = localStorage.getItem("fieldops_token");

  if (!token) {
    throw new Error("Authentication token missing. Please log in again.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

// Convert JavaScript timestamp to LocalDateTime format.
function formatDate(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 19);
}

// Synchronize an inspection with Spring Boot.
async function syncInspection(inspectionId) {
  const inspection = await db.inspections.get(inspectionId);

  if (!inspection) {
    throw new Error("Inspection not found locally: " + inspectionId);
  }

  const payload = {
    ...inspection,
    answers: JSON.stringify(inspection.answers || {}),
    updatedAt: formatDate(inspection.updatedAt),
  };

  const response = await fetch(`${API_URL}/inspections`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Inspection sync failed: ${response.status}`);
  }

  return response.json();
}

// Upload a photo to Spring Boot.
async function syncPhoto(photoId) {
  const photo = await db.photos.get(photoId);

  if (!photo) {
    throw new Error("Photo not found locally: " + photoId);
  }

  const formData = new FormData();

  formData.append("id", photo.id);
  formData.append("inspectionId", photo.inspectionId);
  formData.append("workOrderId", photo.workOrderId);
  formData.append("file", photo.blob, photo.fileName);

  const response = await fetch(`${API_URL}/photos/upload`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Photo upload failed: ${response.status}`);
  }

  return response.json();
}

// Process all pending synchronization operations.
export async function syncPendingOperations() {
  if (!navigator.onLine) {
    return {
      synced: 0,
      failed: 0,
      message: "Device is offline.",
    };
  }

  const pendingOperations = await db.syncQueue
    .where("status")
    .equals("PENDING")
    .sortBy("createdAt");

  let synced = 0;
  let failed = 0;

  for (const operation of pendingOperations) {
    try {
      await db.syncQueue.update(operation.id, {
        status: "SYNCING",
      });

      if (operation.type === "SAVE_INSPECTION") {
        await syncInspection(operation.entityId);
      } else if (operation.type === "UPLOAD_PHOTO") {
        await syncPhoto(operation.entityId);
      } else {
        throw new Error("Unknown operation: " + operation.type);
      }

      await db.syncQueue.update(operation.id, {
        status: "SYNCED",
      });

      if (operation.type === "UPLOAD_PHOTO") {
        await db.photos.update(operation.entityId, {
          syncStatus: "SYNCED",
        });
      }

      synced++;
    } catch (error) {
      console.error(
        "Synchronization failed:",
        operation.type,
        operation.entityId,
        error,
      );

      await db.syncQueue.update(operation.id, {
        status: "PENDING",
      });

      failed++;
    }
  }

  return {
    synced,
    failed,
    message: `Synchronization complete. ${synced} synced, ${failed} failed.`,
  };
}
