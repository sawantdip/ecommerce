import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup,createUserWithEmailAndPassword,signInWithEmailAndPassword,updateProfile,sendPasswordResetEmail,sendEmailVerification,signOut,onIdTokenChanged} from 'firebase/auth';
const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID};
export const firebaseReady=Object.values(config).every(Boolean);
export const auth=firebaseReady?getAuth(initializeApp(config)):null;
export async function login(email,password){return signInWithEmailAndPassword(auth,email,password);}
export async function register(name,email,password){const result=await createUserWithEmailAndPassword(auth,email,password);await updateProfile(result.user,{displayName:name});await sendEmailVerification(result.user);await result.user.getIdToken(true);return result;}
export const verifyEmail=()=>sendEmailVerification(auth.currentUser);
export function googleLogin(){
 const provider=new GoogleAuthProvider();
 provider.setCustomParameters({prompt:'select_account'});
 return signInWithPopup(auth,provider);
}
export const resetPassword=email=>sendPasswordResetEmail(auth,email);
export const logout=()=>signOut(auth);
export const watchAuth=callback=>auth?onIdTokenChanged(auth,callback):()=>{};
