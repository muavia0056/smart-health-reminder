import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, firestore } from './firebase';
import { getCurrentUser, isDefaultTestEmail } from './authService';

export type Medicine = {
  id: string;
  name: string;
  dosage: string;
  notes?: string;
  time: string;
  reminderTimes?: string[];
  startDate?: string;
  endDate?: string;
  schedule: string;
  frequency: string;
  active: boolean;
  takenToday?: boolean;
  color: string;
};

export type Appointment = {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  notes?: string;
  status: 'upcoming' | 'completed';
  avatar: string;
};

export type ExerciseLog = {
  id: string;
  type: string;
  duration: string;
  calories: number;
  time: string;
};

export type SleepLog = {
  id: string;
  bedtime: string;
  wakeTime: string;
  quality: string;
  hours: number;
  date: string;
};

export type UserHealthData = {
  medicines: Medicine[];
  appointments: Appointment[];
  exerciseLogs: ExerciseLog[];
  waterGlasses: number;
  waterGoalGlasses: number;
  waterGlassMl: number;
  sleepLogs: SleepLog[];
};

export const EMPTY_USER_HEALTH_DATA: UserHealthData = {
  medicines: [],
  appointments: [],
  exerciseLogs: [],
  waterGlasses: 0,
  waterGoalGlasses: 8,
  waterGlassMl: 250,
  sleepLogs: [],
};

export const DEFAULT_TEST_HEALTH_DATA: UserHealthData = {
  medicines: [
    { id: 'demo-med-1', name: 'Panadol 500mg', dosage: '1 tablet', time: '08:00 AM', schedule: 'Morning', frequency: 'Daily', active: true, color: '#10B981', notes: 'Take after meals' },
    { id: 'demo-med-2', name: 'Metformin 850mg', dosage: '2 tablets', time: '01:00 PM', schedule: 'Afternoon', frequency: 'Daily', active: true, color: '#0EA5E9', notes: 'Take with lunch' },
    { id: 'demo-med-3', name: 'Vitamin D3', dosage: '1 capsule', time: '08:00 PM', schedule: 'Evening', frequency: 'Daily', active: false, color: '#8B5CF6', notes: 'Evening supplement' },
    { id: 'demo-med-4', name: 'Omega-3 Fish Oil', dosage: '2 softgels', time: '10:00 PM', schedule: 'Night', frequency: 'Daily', active: true, color: '#F97316', notes: 'Take before sleep' },
  ],
  appointments: [
    { id: 'demo-appt-1', doctor: 'Dr. Ahmad Khan', specialty: 'Cardiology', date: 'Tomorrow', time: '10:00 AM', location: 'City Hospital, Ward 4', status: 'upcoming', avatar: 'A', notes: 'Regular checkup' },
    { id: 'demo-appt-2', doctor: 'Dr. Sara Ali', specialty: 'General Physician', date: 'Mon, 2 Jun', time: '02:00 PM', location: 'Clinic One, Room 12', status: 'upcoming', avatar: 'S', notes: 'Follow-up visit' },
    { id: 'demo-appt-3', doctor: 'Dr. Imran Chaudhry', specialty: 'Dermatology', date: 'Wed, 28 May', time: '11:30 AM', location: 'Skin Clinic, Main Branch', status: 'completed', avatar: 'I', notes: 'Completed appointment' },
  ],
  exerciseLogs: [
    { id: 'demo-ex-1', type: 'Walking', duration: '30 min', calories: 120, time: '07:00 AM' },
  ],
  waterGlasses: 5,
  waterGoalGlasses: 8,
  waterGlassMl: 250,
  sleepLogs: [
    { id: 'demo-sleep-1', bedtime: '11:00 PM', wakeTime: '07:00 AM', quality: 'Good', hours: 8, date: new Date().toISOString() },
  ],
};

const todayId = () => new Date().toISOString().slice(0, 10);
const localHealthDataKey = (uid: string) => `userHealthData:${uid}`;

const getUid = () => {
  const uid = auth().currentUser?.uid;
  if (!uid) throw new Error('No user is currently logged in.');
  return uid;
};

const isPermissionDeniedError = (error: unknown) => {
  const code = (error as { code?: string })?.code;
  const message = error instanceof Error ? error.message : '';
  return code === 'firestore/permission-denied' || message.includes('permission-denied');
};

const getEmptyHealthData = (): UserHealthData => ({
  ...EMPTY_USER_HEALTH_DATA,
  medicines: [],
  appointments: [],
  exerciseLogs: [],
  sleepLogs: [],
});

const normalizeHealthData = (data?: Partial<UserHealthData> | null): UserHealthData => ({
  ...getEmptyHealthData(),
  ...data,
  medicines: data?.medicines ?? [],
  appointments: data?.appointments ?? [],
  exerciseLogs: data?.exerciseLogs ?? [],
  sleepLogs: data?.sleepLogs ?? [],
});

const readLocalUserHealthData = async (uid: string): Promise<UserHealthData | null> => {
  const raw = await AsyncStorage.getItem(localHealthDataKey(uid));
  if (!raw) return null;

  try {
    return normalizeHealthData(JSON.parse(raw));
  } catch {
    return null;
  }
};

const writeLocalUserHealthData = async (uid: string, data: UserHealthData) => {
  await AsyncStorage.setItem(localHealthDataKey(uid), JSON.stringify(normalizeHealthData(data)));
};

const omitUndefinedValues = <T extends Record<string, unknown>>(value: T) =>
  Object.fromEntries(
    Object.entries(value).filter(([, fieldValue]) => fieldValue !== undefined),
  ) as Partial<T>;

const getUserCollection = (uid: string, collection: string) =>
  firestore()
    .collection('users')
    .doc(uid)
    .collection(collection);

const readCollection = async <T,>(
  collection: string,
  uid: string,
): Promise<T[]> => {
  const snap = await getUserCollection(uid, collection).get();

  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
};

const replaceUserCollection = async (
  collection: string,
  uid: string,
  items: Array<Record<string, unknown> & { id: string }>,
) => {
  const existing = await getUserCollection(uid, collection).get();

  let batch = firestore().batch();
  let opCount = 0;

  existing.docs.forEach(doc => {
    batch.delete(doc.ref);
    opCount++;
  });

  items.forEach(item => {
    const { id, ...data } = item;
    const ref = getUserCollection(uid, collection).doc(id);
    batch.set(ref, omitUndefinedValues({ ...data, id, userId: uid }));
    opCount++;
  });

  if (opCount > 0) {
    await batch.commit();
  }
};

const readWater = async (uid: string) => {
  const doc = await getUserCollection(uid, 'waterTracker').doc(todayId()).get();
  if (!doc.exists) {
    return {
      waterGlasses: EMPTY_USER_HEALTH_DATA.waterGlasses,
      waterGoalGlasses: EMPTY_USER_HEALTH_DATA.waterGoalGlasses,
      waterGlassMl: EMPTY_USER_HEALTH_DATA.waterGlassMl,
    };
  }

  const data = doc.data() as {
    completed?: number;
    goal?: number;
    glassMl?: number;
  };

  return {
    waterGlasses: data.completed ?? 0,
    waterGoalGlasses: data.goal ?? 8,
    waterGlassMl: data.glassMl ?? 250,
  };
};

const saveWater = async (uid: string, data: UserHealthData) => {
  const date = todayId();
  await getUserCollection(uid, 'waterTracker').doc(date).set({
    userId: uid,
    date,
    goal: data.waterGoalGlasses,
    completed: data.waterGlasses,
    glassMl: data.waterGlassMl,
    totalMl: data.waterGlasses * data.waterGlassMl,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
};

export const getUserHealthData = async (): Promise<UserHealthData> => {
  const authUser = auth().currentUser;
  if (!authUser) throw new Error('No user is currently logged in.');

  const currentUser = await getCurrentUser().catch(() => null);
  const user = currentUser ?? {
    id: authUser.uid,
    name: authUser.displayName ?? authUser.email?.split('@')[0] ?? 'User',
    email: authUser.email ?? '',
    photoURL: authUser.photoURL,
  };

  const uid = user.id;
  let medicines: Medicine[];
  let appointments: Appointment[];
  let exerciseLogs: ExerciseLog[];
  let sleepLogs: SleepLog[];
  let water: Pick<UserHealthData, 'waterGlasses' | 'waterGoalGlasses' | 'waterGlassMl'>;

  try {
    [medicines, appointments, exerciseLogs, sleepLogs, water] = await Promise.all([
      readCollection<Medicine>('medicines', uid),
      readCollection<Appointment>('appointments', uid),
      readCollection<ExerciseLog>('exerciseLogs', uid),
      readCollection<SleepLog>('sleepLogs', uid),
      readWater(uid),
    ]);
  } catch (error) {
    if (!isPermissionDeniedError(error)) throw error;

    const localData = await readLocalUserHealthData(uid);
    if (localData) return localData;

    return isDefaultTestEmail(user.email) ? DEFAULT_TEST_HEALTH_DATA : getEmptyHealthData();
  }

  const next = {
    ...getEmptyHealthData(),
    medicines,
    appointments,
    exerciseLogs,
    sleepLogs,
    ...water,
  };

  const hasAnyData =
    medicines.length || appointments.length || exerciseLogs.length || sleepLogs.length || water.waterGlasses;

  return !hasAnyData && isDefaultTestEmail(user.email) ? DEFAULT_TEST_HEALTH_DATA : next;
};

export const saveUserHealthData = async (data: UserHealthData) => {
  const uid = getUid();

  try {
    await Promise.all([
      replaceUserCollection('medicines', uid, data.medicines),
      replaceUserCollection('appointments', uid, data.appointments),
      replaceUserCollection('exerciseLogs', uid, data.exerciseLogs),
      replaceUserCollection('sleepLogs', uid, data.sleepLogs),
      saveWater(uid, data),
    ]);
    await writeLocalUserHealthData(uid, data);
  } catch (error) {
    if (!isPermissionDeniedError(error)) throw error;
    await writeLocalUserHealthData(uid, data);
  }
};

export const saveMedicine = async (medicine: Medicine) => {
  const uid = getUid();
  try {
    await getUserCollection(uid, 'medicines')
      .doc(medicine.id)
      .set(omitUndefinedValues({ ...medicine, userId: uid }), { merge: true });

    const current = await readLocalUserHealthData(uid);
    if (current) {
      await writeLocalUserHealthData(uid, {
        ...current,
        medicines: [
          medicine,
          ...current.medicines.filter(item => item.id !== medicine.id),
        ],
      });
    }
  } catch (error) {
    if (!isPermissionDeniedError(error)) throw error;

    const authUser = auth().currentUser;
    const current =
      await readLocalUserHealthData(uid) ??
      (authUser?.email && isDefaultTestEmail(authUser.email) ? DEFAULT_TEST_HEALTH_DATA : getEmptyHealthData());

    await writeLocalUserHealthData(uid, {
      ...current,
      medicines: [
        medicine,
        ...current.medicines.filter(item => item.id !== medicine.id),
      ],
    });
  }
};

export const updateUserHealthData = async (
  updater: (data: UserHealthData) => UserHealthData,
) => {
  const current = await getUserHealthData();
  const next = updater(current);
  await saveUserHealthData(next);
  return next;
};
