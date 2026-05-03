import { getAuth, signInWithPopup, GoogleAuthProvider, type User } from "firebase/auth";
import { getFirebaseApp } from "./firebase.config";

const provider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<User> {
  const auth = getAuth(getFirebaseApp());
  const result = await signInWithPopup(auth, provider);
  return result.user;
}
