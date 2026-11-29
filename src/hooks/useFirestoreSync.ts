import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  type EmergencyAlertInput,
  type HouseholdInput,
  type RoadInput,
  sanitizeId,
  validateAndSanitizeAlert,
  validateAndSanitizeHousehold,
  validateAndSanitizeRoad,
} from '../lib/validation';
import type {
  EmergencyAlert,
  EmergencyStatus,
  Household,
  RoadCondition,
  RoadSegment,
} from '../types';

export function useFirestoreSync() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [households, setHouseholds] = useState<Household[]>([]);
  const [roads, setRoads] = useState<RoadSegment[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Sync user auth and bootstrap user profile safely
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        const userRef = doc(db, 'users', nextUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || 'Panchayat Operator').slice(0, 100),
              email: (nextUser.email || '').slice(0, 150),
              role: 'panchayat_operator',
              assignedDistrict: 'Raipur',
              assignedPanchayat: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          console.warn('Profile sync notice:', error);
        }
      } else {
        setHouseholds([]);
        setRoads([]);
        setAlerts([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Attach real-time Firestore listeners only when authenticated & email verified
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setLoadingData(false);
      return;
    }

    setLoadingData(true);

    const householdsQuery = query(
      collection(db, 'households'),
      where('visibility', '==', 'panchayat_shared')
    );
    const roadsQuery = query(
      collection(db, 'roads'),
      where('visibility', '==', 'panchayat_shared')
    );
    const alertsQuery = query(
      collection(db, 'emergencyAlerts'),
      where('visibility', '==', 'panchayat_shared')
    );

    const unsubHouseholds = onSnapshot(
      householdsQuery,
      (snap) => {
        const list: Household[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Household, 'id'>),
        }));
        setHouseholds(list);
        setLoadingData(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'households')
    );

    const unsubRoads = onSnapshot(
      roadsQuery,
      (snap) => {
        const list: RoadSegment[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RoadSegment, 'id'>),
        }));
        setRoads(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'roads')
    );

    const unsubAlerts = onSnapshot(
      alertsQuery,
      (snap) => {
        const list: EmergencyAlert[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<EmergencyAlert, 'id'>),
        }));
        setAlerts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'emergencyAlerts')
    );

    return () => {
      unsubHouseholds();
      unsubRoads();
      unsubAlerts();
    };
  }, [authReady, user]);

  const createHousehold = useCallback(
    async (raw: HouseholdInput): Promise<string> => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      const clean = validateAndSanitizeHousehold(raw);
      const id = sanitizeId(`ghar_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const docRef = doc(db, 'households', id);
      try {
        await setDoc(docRef, {
          ...clean,
          visibility: 'panchayat_shared',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `households/${id}`);
      }
    },
    [user]
  );

  const updateHousehold = useCallback(
    async (id: string, raw: HouseholdInput) => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      const clean = validateAndSanitizeHousehold(raw);
      const docRef = doc(db, 'households', id);
      try {
        await updateDoc(docRef, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `households/${id}`);
      }
    },
    [user]
  );

  const deleteHousehold = useCallback(
    async (id: string) => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      try {
        await deleteDoc(doc(db, 'households', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `households/${id}`);
      }
    },
    [user]
  );

  const createRoad = useCallback(
    async (raw: RoadInput): Promise<string> => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      const clean = validateAndSanitizeRoad(raw);
      const id = sanitizeId(`road_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const docRef = doc(db, 'roads', id);
      try {
        await setDoc(docRef, {
          ...clean,
          visibility: 'panchayat_shared',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `roads/${id}`);
      }
    },
    [user]
  );

  const updateRoadCondition = useCallback(
    async (id: string, condition: RoadCondition) => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      try {
        await updateDoc(doc(db, 'roads', id), {
          condition,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `roads/${id}`);
      }
    },
    [user]
  );

  const deleteRoad = useCallback(
    async (id: string) => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      try {
        await deleteDoc(doc(db, 'roads', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `roads/${id}`);
      }
    },
    [user]
  );

  const createEmergencyAlert = useCallback(
    async (raw: EmergencyAlertInput): Promise<string> => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      const clean = validateAndSanitizeAlert({ ...raw, status: 'active' });
      const id = sanitizeId(`sos_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const docRef = doc(db, 'emergencyAlerts', id);
      try {
        await setDoc(docRef, {
          ...clean,
          status: 'active',
          visibility: 'panchayat_shared',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `emergencyAlerts/${id}`);
      }
    },
    [user]
  );

  const updateEmergencyAlertStatus = useCallback(
    async (id: string, status: EmergencyStatus) => {
      if (!user || !user.emailVerified) throw new Error('Verified Google Sign-In required.');
      try {
        await updateDoc(doc(db, 'emergencyAlerts', id), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `emergencyAlerts/${id}`);
      }
    },
    [user]
  );

  return {
    user,
    authReady,
    households,
    roads,
    alerts,
    loadingData,
    createHousehold,
    updateHousehold,
    deleteHousehold,
    createRoad,
    updateRoadCondition,
    deleteRoad,
    createEmergencyAlert,
    updateEmergencyAlertStatus,
  };
}
