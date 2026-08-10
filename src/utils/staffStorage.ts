import { STAFF_LIST } from '../data/staffList';

const STAFF_STORAGE_KEY = 'SK_MORIB_STAFF_LIST_V2';
const ADMIN_PIN_KEY = 'SK_MORIB_ADMIN_PIN_V1';
const DEFAULT_PIN = '1234';

export const getStoredStaffList = (): string[] => {
  try {
    const data = localStorage.getItem(STAFF_STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure old name is removed and new name is added if missing
        let sanitized = parsed.filter((name: string) => !name.toUpperCase().includes('FUZIYAH'));
        if (!sanitized.some((name: string) => name.toUpperCase().includes('MOHD AYUB'))) {
          sanitized = ['EN. MOHD AYUB BIN BAKRI', ...sanitized];
        }
        return sanitized;
      }
    }
  } catch (e) {
    console.warn('Failed to parse stored staff list:', e);
  }
  return [...STAFF_LIST];
};

export const saveStaffList = (list: string[]): void => {
  try {
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save staff list:', e);
  }
};

export const addStaffMember = (name: string): string[] => {
  const trimmed = name.trim().toUpperCase();
  if (!trimmed) return getStoredStaffList();
  
  const current = getStoredStaffList();
  if (!current.includes(trimmed)) {
    const updated = [...current, trimmed];
    saveStaffList(updated);
    return updated;
  }
  return current;
};

export const removeStaffMember = (name: string): string[] => {
  const current = getStoredStaffList();
  const updated = current.filter((item) => item !== name);
  saveStaffList(updated);
  return updated;
};

export const resetStaffListToDefault = (): string[] => {
  saveStaffList([...STAFF_LIST]);
  return [...STAFF_LIST];
};

export const verifyAdminPin = (inputPin: string): boolean => {
  const storedPin = localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_PIN;
  return inputPin.trim() === storedPin;
};

export const updateAdminPin = (newPin: string): void => {
  localStorage.setItem(ADMIN_PIN_KEY, newPin.trim());
};
