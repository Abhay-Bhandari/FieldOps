import { db } from "../db/database";
const API_URL = "http://localhost:8081/api";

function getAuthHeaders() {
  const token = localStorage.getItem("fieldops_token");

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function getAllInspections() {
  try {
    const response = await fetch(`${API_URL}/inspections`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch inspections");
    }

    const inspections = await response.json();

    const formattedInspections = inspections.map((inspection) => ({
      ...inspection,
      answers:
        typeof inspection.answers === "string"
          ? JSON.parse(inspection.answers)
          : inspection.answers,
    }));

    await db.supervisorInspections.bulkPut(formattedInspections);

    return formattedInspections;
  } catch (error) {
    console.log("API unavailable. Loading cached inspections.");

    const cachedInspections = await db.supervisorInspections.toArray();

    if (cachedInspections.length > 0) {
      return cachedInspections;
    }

    throw error;
  }
}
export async function reviewInspection(id, decision) {
  const response = await fetch(
    `${API_URL}/inspections/${id}/review?decision=${decision}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to review inspection");
  }

  return response.json();
}

export async function getPhotosByInspection(inspectionId) {
  const response = await fetch(`${API_URL}/photos/inspection/${inspectionId}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch inspection photos");
  }

  return response.json();
}

export function getPhotoUrl(photoId) {
  return `${API_URL}/photos/view/${photoId}`;
}
export async function getPhotoBlob(photoId) {
  const response = await fetch(getPhotoUrl(photoId), {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to load inspection photo");
  }

  return response.blob();
}
