import { db } from "../db/database";

const API_URL = "http://localhost:8081/api/work-orders";

function getAuthHeaders() {
  const token = localStorage.getItem("fieldops_token");

  return {
    Authorization: `Bearer ${token}`,
  };
}

// Fetch work orders from backend and cache them locally.
export async function getAllWorkOrders() {
  try {
    const response = await fetch(API_URL, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw Object.assign(
          new Error("You are not authorized. Please log in again."),
          { status: response.status },
        );
      }

      throw new Error(`Backend request failed: ${response.status}`);
    }

    const workOrders = await response.json();

    if (!Array.isArray(workOrders)) {
      throw new Error("Invalid work orders response from backend");
    }

    const existingOrders = await db.workOrders.toArray();

    const cachedOrders = workOrders.map((order) => {
      const existingOrder = existingOrders.find(
        (localOrder) => localOrder.id === order.id,
      );

      return {
        ...order,
        serverVersion: order.serverVersion ?? 1,
        updatedAt: order.updatedAt ?? existingOrder?.updatedAt ?? Date.now(),
      };
    });

    await db.workOrders.bulkPut(cachedOrders);

    return await db.workOrders.toArray();
  } catch (error) {
    // Do not silently use cached data when authentication fails.
    if (error.status === 401 || error.status === 403) {
      throw error;
    }

    console.warn(
      "Could not fetch work orders from backend. Using offline data.",
      error,
    );

    return await db.workOrders.toArray();
  }
}

// Get one work order from IndexedDB.
export async function getWorkOrderById(id) {
  return await db.workOrders.get(id);
}

// Save or update a work order locally.
export async function saveWorkOrder(workOrder) {
  return await db.workOrders.put(workOrder);
}

// Retained for existing dashboard compatibility.
export async function seedDemoWorkOrders() {
  return await getAllWorkOrders();
}

// Create a new work order (Supervisor only).
export async function createWorkOrder(workOrder) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(workOrder),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      message || `Failed to create work order: ${response.status}`,
    );
  }

  const createdWorkOrder = await response.json();

  // Keep the local work-order cache updated.
  await db.workOrders.put({
    ...createdWorkOrder,
    serverVersion: createdWorkOrder.serverVersion ?? 1,
    updatedAt: createdWorkOrder.updatedAt ?? Date.now(),
  });

  return createdWorkOrder;
}
