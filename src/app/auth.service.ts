import { Injectable } from '@angular/core';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User
} from 'firebase/auth';

import { auth, googleProvider } from './firebase.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Create new account
  async register(
    name: string,
    email: string,
    password: string
  ) {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    return result.user;
  }

  // Login with email and password
  login(email: string, password: string) {
    return signInWithEmailAndPassword(
      auth,
      email,
      password
    );
  }

  // Login with Google
  loginWithGoogle() {
    return signInWithPopup(auth, googleProvider);
  }

  // Forgot password
  resetPassword(email: string) {
    return sendPasswordResetEmail(auth, email);
  }

  // Logout
  logout() {
    return signOut(auth);
  }

  // Get current user
  getCurrentUser() {
    return auth.currentUser;
  }

  // Monitor login status
  watchAuthState(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
}