export type Gender = 'Male' | 'Female' | 'Other';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  age?: number | null;
  gender?: Gender | null;
  photoURL?: string | null;
  createdAt: string;
  dailyWaterGoal: number;
  sleepGoalHours: number;
  caregiverCode?: string | null;
  isCaregiverModeEnabled: boolean;
  reminderLeadTime: number;
  defaultReminderSound: boolean;
  hapticFeedback: boolean;
}
