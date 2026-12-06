
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';

import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  reload,
} from 'firebase/auth';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export type MedicAccountRole =
  | 'patient'
  | 'registered_pharmacy'
  | 'verified_pharmacist'
  | 'administrator';

export type MedicVerificationStatus =
  | 'unverified'
  | 'pending_review'
  | 'verified'
  | 'rejected';

export interface MedicUserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: MedicAccountRole;
  verificationStatus: MedicVerificationStatus;
  verified: boolean;
  accountStatus: 'active' | 'suspended';
  state: string;
  cityOrLga: string;
  pharmacyProviderId?: string;
}

interface AuthContextValue {
  user: User | null;
  profile: MedicUserProfile | null;
  loading: boolean;
  emailVerified: boolean;
  isAdmin: boolean;
  adminLoading: boolean;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOutAccount: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
async function registerMedicDeviceToken(uid: string) {
  const bridge = window.MedicLauncher;

  if (!bridge?.isAndroid || !bridge.getFcmToken) {
    return;
  }

  if (!bridge.isAndroid()) {
    return;
  }

  const token = bridge.getFcmToken();

  if (!token || token.length < 20) {
    return;
  }

  const tokensRef = collection(db, 'users', uid, 'fcmTokens');
  const existing = await getDocs(
    query(tokensRef, where('token', '==', token))
  );

  if (existing.empty) {
    await addDoc(tokensRef, {
      token,
      platform: 'android',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

async function unregisterMedicDeviceTokens(uid: string) {
  const tokensRef = collection(db, 'users', uid, 'fcmTokens');
  const snapshot = await getDocs(tokensRef);

  await Promise.all(
    snapshot.docs.map((tokenDoc) => deleteDoc(tokenDoc.ref))
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<MedicUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  const loadProfile = useCallback(async (currentUser: User) => {
    setAdminLoading(true);

    try {
      const profileRef = doc(db, 'users', currentUser.uid);
      const adminRef = doc(db, 'admins', currentUser.uid);

      const [profileSnapshot, adminSnapshot] = await Promise.all([
        getDoc(profileRef),
        getDoc(adminRef),
      ]);

      // Do not apply results belonging to a previous account.
      if (auth.currentUser?.uid !== currentUser.uid) {
        return;
      }

      const currentProfile = profileSnapshot.exists()
        ? (profileSnapshot.data() as MedicUserProfile)
        : null;

      setProfile(currentProfile);

      // Administrator access requires all three conditions.
      // The profile's role field alone never grants admin access.
      setIsAdmin(
        currentUser.emailVerified === true &&
        currentProfile?.accountStatus === 'active' &&
        adminSnapshot.exists()
      );
      if (
        currentUser.emailVerified === true &&
        currentProfile?.accountStatus === 'active'
      ) {
        try {
          await registerMedicDeviceToken(currentUser.uid);
        } catch (error) {
          console.error('Unable to register Medic Launch device token:', error);
        }
      }
    } finally {
      if (auth.currentUser?.uid === currentUser.uid) {
        setAdminLoading(false);
      }
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setAdminLoading(false);
      return;
    }

    await reload(currentUser);
    await currentUser.getIdToken(true);

    const refreshedUser = auth.currentUser;

    if (!refreshedUser) {
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setAdminLoading(false);
      return;
    }

    setUser(refreshedUser);
    await loadProfile(refreshedUser);
  }, [loadProfile]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setProfile(null);
      setIsAdmin(false);
      setAdminLoading(true);

      try {
        if (currentUser) {
          await loadProfile(currentUser);
        } else {
          setProfile(null);
          setIsAdmin(false);
          setAdminLoading(false);
        }
      } catch (error) {
        console.error('Unable to load Medic Launch profile:', error);

        if (auth.currentUser?.uid === currentUser?.uid) {
          setProfile(null);
          setIsAdmin(false);
          setAdminLoading(false);
        }
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [loadProfile]);
  useEffect(() => {
    const handleFcmTokenReady = () => {
      const currentUser = auth.currentUser;

      if (currentUser) {
        loadProfile(currentUser).catch((error) => {
          console.error(
            'Unable to register device after FCM token became available:',
            error
          );
        });
      }
    };

    window.addEventListener(
      'medic-fcm-token-ready',
      handleFcmTokenReady
    );

    return () => {
      window.removeEventListener(
        'medic-fcm-token-ready',
        handleFcmTokenReady
      );
    };
  }, [loadProfile]);

  const signUp = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const newProfile: MedicUserProfile = {
      uid: credential.user.uid,
      displayName: displayName.trim(),
      email: email.trim().toLowerCase(),
      role: 'patient',
      verificationStatus: 'unverified',
      verified: false,
      accountStatus: 'active',
      state: '',
      cityOrLga: '',
    };

    await setDoc(doc(db, 'users', credential.user.uid), {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await sendEmailVerification(credential.user);
    await refreshProfile();
  };

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signOutAccount = async () => {
    const currentUser = auth.currentUser;

    if (currentUser) {
      try {
        await unregisterMedicDeviceTokens(currentUser.uid);
      } catch (error) {
        console.error(
          'Unable to remove device token registrations:',
          error
        );
      }
    }

    await signOut(auth);
  };
  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerification = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error('Please sign in first.');
    }

    await reload(currentUser);

    if (currentUser.emailVerified) {
      throw new Error('Your email address is already verified.');
    }

    await sendEmailVerification(currentUser);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      emailVerified: user?.emailVerified ?? false,
      isAdmin,
      adminLoading,
      signUp,
      signIn,
      signOutAccount,
      resetPassword,
      resendVerification,
      refreshProfile,
    }),
    [user, profile, loading, isAdmin, adminLoading, refreshProfile]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useMedicAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useMedicAuth must be used inside AuthProvider.');
  }

  return context;
}
