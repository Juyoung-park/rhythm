// src/lib/firebase.ts
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDc6SpMeSwA5fbxeEBRTUhRmCqE5Sc384s",
    authDomain: "rhythmdancewear-a88d4.firebaseapp.com",
    projectId: "rhythmdancewear-a88d4",
    storageBucket: "rhythmdancewear-a88d4.firebasestorage.app",
    messagingSenderId: "72574916115",
    appId: "1:72574916115:web:dcbce2cc44f96327c5d1e6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// 개발용: 실제 고객 데이터를 건드리지 않고 모의 환경에서 실행한다.
if (process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
