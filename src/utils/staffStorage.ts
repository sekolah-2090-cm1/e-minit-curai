import { STAFF_LIST } from '../data/staffList';

const STAFF_STORAGE_KEY = 'SK_MORIB_STAFF_LIST_V2';
const STAFF_MIGRATED_KEY = 'SK_MORIB_STAFF_MIGRATED_AYUB_V1';
const ADMIN_PIN_KEY = 'SK_MORIB_ADMIN_PIN_V1';
const DEFAULT_PIN = '1234';

// Fallback in-memory storage if browser blocks localStorage
let memoryStaffFallback: string[] | null = null;

const notifyStaffUpdated = (list: string[]) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sk-morib-staff-updated', { detail: list }));
  }
};

export const getStoredStaffList = (): string[] => {
  try {
    const data = localStorage.getItem(STAFF_STORAGE_KEY);
    if (data !== null) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        // Jalankan migrasi sekali sahaja untuk senarai lama (buang Fuziyah, tambah Mohd Ayub)
        const alreadyMigrated = localStorage.getItem(STAFF_MIGRATED_KEY) === 'true';
        if (!alreadyMigrated) {
          let sanitized = parsed.filter(
            (name: string) => typeof name === 'string' && !name.toUpperCase().includes('FUZIYAH')
          );
          if (!sanitized.some((name: string) => name.toUpperCase().includes('MOHD AYUB'))) {
            sanitized = ['EN. MOHD AYUB BIN BAKRI', ...sanitized];
          }
          localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(sanitized));
          localStorage.setItem(STAFF_MIGRATED_KEY, 'true');
          memoryStaffFallback = sanitized;
          return sanitized;
        }
        memoryStaffFallback = parsed;
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to parse stored staff list:', e);
    if (memoryStaffFallback) {
      return [...memoryStaffFallback];
    }
  }

  const initial = [...STAFF_LIST];
  try {
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(initial));
    localStorage.setItem(STAFF_MIGRATED_KEY, 'true');
  } catch {
    // Ignore storage write failure in restricted contexts
  }
  memoryStaffFallback = initial;
  return initial;
};

export const saveStaffList = (list: string[]): void => {
  memoryStaffFallback = [...list];
  try {
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(list));
    localStorage.setItem(STAFF_MIGRATED_KEY, 'true');
  } catch (e) {
    console.error('Failed to save staff list:', e);
  }
  notifyStaffUpdated(list);
};

export const addStaffMember = (name: string): string[] => {
  const trimmed = name.trim().toUpperCase();
  if (!trimmed) return getStoredStaffList();

  const current = getStoredStaffList();
  if (!current.some((item) => item.trim().toUpperCase() === trimmed)) {
    const updated = [trimmed, ...current];
    saveStaffList(updated);
    return updated;
  }
  return current;
};

export const removeStaffMember = (name: string): string[] => {
  const target = name.trim().toUpperCase();
  const current = getStoredStaffList();
  const updated = current.filter((item) => item.trim().toUpperCase() !== target);
  saveStaffList(updated);
  return updated;
};

export const resetStaffListToDefault = (): string[] => {
  const reset = [...STAFF_LIST];
  saveStaffList(reset);
  return reset;
};

export const verifyAdminPin = (inputPin: string): boolean => {
  try {
    const storedPin = localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_PIN;
    return inputPin.trim() === storedPin;
  } catch {
    return inputPin.trim() === DEFAULT_PIN;
  }
};

export const updateAdminPin = (newPin: string): void => {
  try {
    localStorage.setItem(ADMIN_PIN_KEY, newPin.trim());
  } catch (e) {
    console.error('Failed to update admin PIN:', e);
  }
};
