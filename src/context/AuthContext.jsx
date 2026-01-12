// src/context/AuthContext.jsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase'; // ✅ Import db
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'; // ✅ Add this
import { useRouter } from 'next/navigation';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ✅ Sign up with email and password - UPDATED
  const signup = async (email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // ✅ Save user to Firestore
      await setDoc(doc(db, 'users', email), {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName || null,
        photoURL: result.user.photoURL || null,
        createdAt: serverTimestamp(),
        scansCount: 0,
        lastLogin: serverTimestamp(),
      });

      return { user: result.user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  };

  // Login with email and password - NO CHANGES NEEDED
  const login = async (email, password) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);

      // ✅ Update last login
      await setDoc(
        doc(db, 'users', email),
        { lastLogin: serverTimestamp() },
        { merge: true }
      );

      return { user: result.user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  };

  // ✅ Login with Google - UPDATED
  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      // ✅ Check if user exists in Firestore
      const userDocRef = doc(db, 'users', result.user.email);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // ✅ First time Google login - create user document
        await setDoc(userDocRef, {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || null,
          photoURL: result.user.photoURL || null,
          createdAt: serverTimestamp(),
          scansCount: 0,
          lastLogin: serverTimestamp(),
        });
      } else {
        // ✅ Existing user - update last login
        await setDoc(
          userDocRef,
          { lastLogin: serverTimestamp() },
          { merge: true }
        );
      }

      return { user: result.user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  };

  // Logout - NO CHANGES
  const logout = async () => {
    try {
      await signOut(auth);
      router.push('/');
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  };

  // Reset password - NO CHANGES
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signup,
        login,
        loginWithGoogle,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
