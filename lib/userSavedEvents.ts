import { onSnapshot } from "firebase/firestore";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export async function getUserSavedIds(uid: string): Promise<string[]> {
  const ref = collection(db, "users", uid, "savedEvents");
  const snap = await getDocs(ref);

  return snap.docs.map((d) => d.id);
}

export async function isUserEventSaved(
  uid: string,
  eventId: string
): Promise<boolean> {
  const ids = await getUserSavedIds(uid);
  return ids.includes(eventId);
}

export async function toggleUserSavedEvent(
  uid: string,
  eventId: string
): Promise<boolean> {
  const ref = doc(db, "users", uid, "savedEvents", eventId);
  const currentlySaved = await isUserEventSaved(uid, eventId);

  if (currentlySaved) {
    await deleteDoc(ref);
    return false;
  } else {
    await setDoc(ref, { savedAt: Date.now() });
    return true;
  }
}

export function watchUserSavedIds(
  uid: string,
  onChange: (ids: string[]) => void
) {
  const ref = collection(db, "users", uid, "savedEvents");

  return onSnapshot(ref, (snap) => {
    const ids = snap.docs.map((d) => d.id);
    onChange(ids);
  });
}