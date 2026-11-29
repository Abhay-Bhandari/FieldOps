import { db } from "../db/database";

export async function savePhoto(photo) {
  await db.transaction("rw", db.photos, db.syncQueue, async () => {
    await db.photos.put(photo);

    const existingOperation = await db.syncQueue
      .where("entityId")
      .equals(photo.id)
      .and((operation) => operation.type === "UPLOAD_PHOTO")
      .first();

    if (existingOperation) {
      await db.syncQueue.update(existingOperation.id, {
        status: "PENDING",
      });
    } else {
      await db.syncQueue.add({
        operationId: crypto.randomUUID(),
        type: "UPLOAD_PHOTO",
        entityId: photo.id,
        status: "PENDING",
        createdAt: Date.now(),
      });
    }
  });
  window.dispatchEvent(new Event("fieldops:sync-needed"));
}

export async function getPhotosByInspection(inspectionId) {
  return db.photos.where("inspectionId").equals(inspectionId).toArray();
}
