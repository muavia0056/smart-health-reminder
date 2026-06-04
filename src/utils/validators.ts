export const validateEmail = (email: string): string | null => {
  if (!email.trim()) return 'Email is required.';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? null
    : 'Please enter a valid email address.';
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(password)) return 'Password must include at least one uppercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must include at least one number.';
  return null;
};

export const validateName = (name: string): string | null => {
  if (!name.trim()) return 'Full name is required.';
  return /^[A-Za-z\s-]{2,}$/.test(name.trim())
    ? null
    : 'Name must be at least 2 letters and use only letters, spaces, or hyphens.';
};

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string,
): string | null => (password === confirmPassword ? null : 'Passwords do not match.');

export const calculatePasswordStrength = (password: string): 1 | 2 | 3 | 4 => {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  return Math.max(1, score) as 1 | 2 | 3 | 4;
};
