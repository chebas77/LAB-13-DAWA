type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  failedAttempts?: number;
  lockedUntil?: number;
};

const STORAGE_KEY = 'labito_users_v1';
const LOCK_DURATION = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

function getUsers(): User[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '[]';
    return JSON.parse(raw) as User[];
  } catch (e) {
    return [];
  }
}

function saveUsers(users: User[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export function findUserByEmail(email: string): User | null {
  const users = getUsers();
  return users.find((u) => u.email === email) ?? null;
}

export function registerUser(user: { name: string; email: string; password: string }) {
  const users = getUsers();
  const newUser: User = {
    id: Date.now().toString(),
    ...user,
    failedAttempts: 0,
    lockedUntil: undefined,
  };
  users.push(newUser);
  saveUsers(users);
}

export function validateCredentials(email: string, password: string) {
  const user = findUserByEmail(email);
  if (!user) return false;
  return user.password === password;
}

export function isLocked(user: User): boolean {
  if (!user.lockedUntil) return false;
  if (Date.now() < user.lockedUntil) {
    return true;
  }
  // Unlock if lock duration has passed
  user.lockedUntil = undefined;
  user.failedAttempts = 0;
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
    saveUsers(users);
  }
  return false;
}

export function increaseFailedAttempts(user: User): void {
  user.failedAttempts = (user.failedAttempts || 0) + 1;
  if (user.failedAttempts >= MAX_ATTEMPTS) {
    user.lockedUntil = Date.now() + LOCK_DURATION;
  }
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
    saveUsers(users);
  }
}

export function resetFailedAttempts(user: User): void {
  user.failedAttempts = 0;
  user.lockedUntil = undefined;
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
    saveUsers(users);
  }
}

export function clearUsersForTesting() {
  localStorage.removeItem(STORAGE_KEY);
}
