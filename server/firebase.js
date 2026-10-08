import {initializeApp, cert, applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';

let instance;
export function firebaseAuth() {
  if (!process.env.FIREBASE_PROJECT_ID) return null;
  if (!instance) {
    const credential = process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY
      ? cert({projectId:process.env.FIREBASE_PROJECT_ID,clientEmail:process.env.FIREBASE_CLIENT_EMAIL,privateKey:process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g,'\n')})
      : applicationDefault();
    instance = getAuth(initializeApp({credential,projectId:process.env.FIREBASE_PROJECT_ID}));
  }
  return instance;
}
