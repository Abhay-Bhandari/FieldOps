import Dexie from "dexie";

class FieldOpsDatabase extends Dexie {
  constructor() {
    super("FieldOpsDB");

    this.version(1).stores({
      workOrders: "id, status, updatedAt",
      inspections: "id, workOrderId, status, updatedAt",
      photos: "id, inspectionId, workOrderId, syncStatus, createdAt",
      syncQueue: "++id, &operationId, type, entityId, status, createdAt",
    });

    this.version(2).stores({
      supervisorInspections: "id, workOrderId, status, updatedAt",
    });
  }
}

export const db = new FieldOpsDatabase();
