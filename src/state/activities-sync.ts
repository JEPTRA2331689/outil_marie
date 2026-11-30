/** Billets 27 et 28 - Pont entre l'etat local et Firestore. */
import { isFirebaseConfigured } from "../firebase/config.ts";
import { getCurrentUid } from "./auth-state.ts";
import { getActivities, replaceAllActivities } from "./activities-repository.ts";
import { notifyAppStateChange } from "./store.ts";
import { logError } from "../utils/logger.ts";
import type { Activity } from "../types/activity.ts";

/** Vrai quand les activites doivent transiter par Firestore plutot que rester locales. */
export function isFirestoreActive(): boolean {
  return isFirebaseConfigured() && getCurrentUid() !== null;
}

/**
 * Billet 28 - Pousse les changements vers Firestore sans bloquer l'appelant.
 * Appele par saveDatabase() apres chaque ecriture locale reussie.
 */
export function syncActivitiesInBackground(activities: Activity[]): void {
  if (!isFirestoreActive()) return;
  void import("./activities-firestore.ts")
    .then(m => m.syncActivitiesToFirestore(activities))
    .catch(e => logError("firestore", "synchronisation des activites", e));
}

/** Billets 27 et 29 - Remplace les activites en memoire par celles du compte connecte. */
export async function applyMyActivitiesFromFirestore(): Promise<{ loaded: number; adopted: number }> {
  if (!isFirestoreActive()) return { loaded: 0, adopted: 0 };

  const uid = getCurrentUid()!;
  const firestoreModule = await import("./activities-firestore.ts");
  const remote = await firestoreModule.loadMyActivitiesFromFirestore();

  const remoteIds = new Set(remote.map(a => a.id));
  const orphans = getActivities().filter(a => a && a.id && !a.owner_uid && !remoteIds.has(a.id));
  orphans.forEach(a => {
    a.owner_uid = uid;
  });

  replaceAllActivities([...remote, ...orphans]);
  notifyAppStateChange();

  if (orphans.length > 0) syncActivitiesInBackground(getActivities());

  return { loaded: remote.length, adopted: orphans.length };
}

/** Vide l'instantane de synchronisation (deconnexion, changement d'utilisateur). */
export async function resetActivitiesSync(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const m = await import("./activities-firestore.ts");
  m.resetFirestoreSyncCache();
}
