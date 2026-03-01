import type { FirebaseOptions } from "firebase/app"

const config: FirebaseOptions = {
  apiKey: "AIzaSyD4H7aQUZptA0zrLNqMuiv3GWVL35g2Jdg",
  authDomain: "ik1332-group3-project.firebaseapp.com",
  /* databaseURL:
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
      ? "http://127.0.0.1:9000/?ns=ik1332-group3-project"
      : "https://ik1332-group3-project-default-rtdb.europe-west1.firebasedatabase.app", */
  databaseURL: "https://ik1332-group3-project-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "ik1332-group3-project",
  storageBucket: "ik1332-group3-project.firebasestorage.app",
  messagingSenderId: "939610982341",
  appId: "1:939610982341:web:598a90d1754b895694edac"
}

export default config
