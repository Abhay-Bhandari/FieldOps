import { db } from "../db/database";

export async function saveInspection(inspection) {
  await db.transaction("rw", db.inspections, db.syncQueue, async () => {
    await db.inspections.put(inspection);

    // Add a sync operation only if one doesn't already exist
    const existingOperation = await db.syncQueue
      .where("entityId")
      .equals(inspection.id)
      .and((operation) => operation.type === "SAVE_INSPECTION")
      .first();

    if (existingOperation) {
      await db.syncQueue.update(existingOperation.id, {
        status: "PENDING",
      });
    } else {
      await db.syncQueue.add({
        operationId: crypto.randomUUID(),
        type: "SAVE_INSPECTION",
        entityId: inspection.id,
        status: "PENDING",
        createdAt: Date.now(),
      });
    }
  });
  window.dispatchEvent(new Event("fieldops:sync-needed"));
}

export async function getInspectionByWorkOrder(workOrderId) {
  return db.inspections.where("workOrderId").equals(workOrderId).first();
}

export async function getOrCreateInspection(workOrderId) {
  return db.transaction("rw", db.inspections, async () => {
    let inspection = await db.inspections
      .where("workOrderId")
      .equals(workOrderId)
      .first();

    if (!inspection) {
      inspection = {
        id: crypto.randomUUID(),
        workOrderId,
        answers: {},
        comments: "",
        status: "DRAFT",
        updatedAt: Date.now(),
      };

      await db.inspections.add(inspection);
    }

    return inspection;
  });
}
