import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
  sendEmailVerification,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

// Helper to normalize Firestore offline error
const isOfflineError = (err) => {
  const msg = String(err?.message || '').toLowerCase();
  return err?.code === 'unavailable' || msg.includes('offline') || msg.includes('failed to get document');
};

// Upsert user profile in Firestore
async function upsertUser(user) {
  if (!user) return;
  const ref = doc(db, "users", user.uid);
  try {
    const snap = await getDoc(ref);
    const base = {
      uid: user.uid,
      email: user.email || null,
      displayName: user.displayName || null,
      photoURL: user.photoURL || null,
      providerId: user.providerData?.[0]?.providerId || "password",
      updatedAt: serverTimestamp(),
    };
    if (!snap.exists()) {
      await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, base);
    }
  } catch (err) {
    if (!isOfflineError(err)) {
      throw err;
    }
  }
}

// Create user with email/password
export const doCreateUserWithEmailAndPassword = async (email, password) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await upsertUser(cred.user);
  return cred;
};

// Sign in with email/password
export const doSignInWithEmailAndPassword = async (email, password) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await upsertUser(cred.user);
  return cred;
};

// Sign in with Google popup (LOGIN path)
export const doSignInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const ref = doc(db, "users", result.user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await signOut(auth);
      const error = new Error("No profile found for this Google account. Please sign up first.");
      error.code = "auth/profile-not-found";
      throw error;
    }
    await updateDoc(ref, {
      email: result.user.email || null,
      displayName: result.user.displayName || null,
      photoURL: result.user.photoURL || null,
      providerId: result.user.providerData?.[0]?.providerId || "google.com",
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (!isOfflineError(err)) {
      throw err;
    }
  }
  return result;
};

// Sign up with Google popup (SIGN-UP path – allows creating a profile)
export const doSignUpWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  // Ensure there is at least a base profile document
  await upsertUser(result.user);
  return result;
};

// Optional helpers
export const doSignOut = () => signOut(auth);
export const doPasswordReset = (email) => sendPasswordResetEmail(auth, email);
export const doPasswordChange = (password) => updatePassword(auth.currentUser, password);
export const doSendEmailVerification = () => sendEmailVerification(auth.currentUser);

// Profile helpers
export const getUserProfile = async (uid) => {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
};

export const setUserProfile = async (uid, data) => {
  const ref = doc(db, "users", uid);
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
};