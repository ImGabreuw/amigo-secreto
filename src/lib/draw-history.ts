"use client";

import { z } from "zod";

import { encryptedTokenSchema } from "./schemas";

const databaseName = "secret-santa";
const storeName = "draws";

const savedDrawSchema = z.object({
  id: z.uuid(),
  createdAt: z.number().int().min(0).max(8.64e15),
  giftRule: z.string().trim().min(1).max(300),
  participants: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        token: encryptedTokenSchema,
      }),
    )
    .min(3)
    .max(100),
});

export type SavedDraw = z.infer<typeof savedDrawSchema>;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) {
        request.result.createObjectStore(storeName, { keyPath: "id" });
      }
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error("The local draw database is blocked."));
    };
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}

async function transact<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = operation(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () =>
        reject(
          transaction.error ?? new Error("The local transaction was aborted."),
        );
      transaction.onerror = () =>
        reject(transaction.error ?? new Error("The local transaction failed."));
    });
  } finally {
    database.close();
  }
}

export async function saveDraw(draw: SavedDraw) {
  const validated = savedDrawSchema.parse(draw);
  await transact("readwrite", (store) => store.put(validated));
}

export async function listSavedDraws(): Promise<SavedDraw[]> {
  const records = await transact("readonly", (store) => store.getAll());
  return records
    .flatMap((record) => {
      const result = savedDrawSchema.safeParse(record);
      return result.success ? [result.data] : [];
    })
    .sort((first, second) => second.createdAt - first.createdAt);
}

export async function deleteSavedDraw(id: string) {
  await transact("readwrite", (store) => store.delete(id));
}
