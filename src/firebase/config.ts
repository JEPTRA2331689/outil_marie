/**
 * Billet 22 - Configuration Firebase. Console Firebase > Parametres du projet >
 * Vos applications > Web (</>) : coller ici les valeurs affichees.
 */
export const firebaseConfig = {
  apiKey:            "AIzaSyCO4t8REOsUg7KTSsMqg9OfyqnwrRD06I0",
  authDomain:        "examen-eb2b1.firebaseapp.com",
  projectId:         "examen-eb2b1",
  storageBucket:     "examen-eb2b1.firebasestorage.app",
  messagingSenderId: "196212648621",
  appId:             "1:196212648621:web:63c98dded13946eb667424"
};

/** Faux tant que la configuration est vide : l'application reste alors 100 % locale. */
export function isFirebaseConfigured(): boolean {
  return firebaseConfig.apiKey !== "";
}
