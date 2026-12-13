import { useEffect, useSyncExternalStore } from "react";

/**
 * Sesi login sederhana di sisi klien.
 *
 * Prototipe ini belum punya backend autentikasi: kredensial divalidasi di
 * browser lalu sesi disimpan di localStorage. Ganti isi `signIn` dengan
 * pemanggilan API (mis. POST /api/auth/login) saat backend siap.
 */

const STORAGE_KEY = "currimap.session.v1";

export interface SessionUser {
  name: string;
  email: string;
  signedInAt: string;
}

export interface AuthState {
  /** false selama sesi belum dibaca dari localStorage (juga saat SSR). */
  ready: boolean;
  user: SessionUser | null;
}

const SERVER_STATE: AuthState = { ready: false, user: null };

let state: AuthState = SERVER_STATE;
const listeners = new Set<() => void>();

function emit(next: AuthState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => SERVER_STATE;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const words = local.split(/[._-]+/).filter(Boolean);
  const name = words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return name || "Pengguna CurriMap";
}

export function validateCredentials(
  email: string,
  password: string,
): string | null {
  if (!email.trim()) return "Email wajib diisi.";
  if (!EMAIL_RE.test(email.trim())) {
    return "Format email belum benar, contoh: nama@kampus.ac.id";
  }
  if (password.length < 6) return "Kata sandi minimal 6 karakter.";
  return null;
}

function readStoredSession(): SessionUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    if (typeof parsed.email !== "string" || !EMAIL_RE.test(parsed.email)) {
      return null;
    }
    return {
      name:
        typeof parsed.name === "string" && parsed.name
          ? parsed.name
          : nameFromEmail(parsed.email),
      email: parsed.email,
      signedInAt:
        typeof parsed.signedInAt === "string"
          ? parsed.signedInAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function signIn(
  email: string,
  password: string,
): Promise<SessionUser> {
  const problem = validateCredentials(email, password);
  if (problem) throw new Error(problem);

  // Jeda kecil supaya tombol terasa memproses, seperti menunggu server.
  await new Promise((resolve) => setTimeout(resolve, 350));

  const normalized = email.trim().toLowerCase();
  const user: SessionUser = {
    name: nameFromEmail(normalized),
    email: normalized,
    signedInAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // localStorage bisa diblokir (mode privat); sesi tetap jalan di memori.
  }
  emit({ ready: true, user });
  return user;
}

export function signOut() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // abaikan
  }
  emit({ ready: true, user: null });
}

export function useAuth() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  // Baca localStorage sekali, setelah hidrasi, supaya HTML server dan klien sama.
  useEffect(() => {
    if (!state.ready) emit({ ready: true, user: readStoredSession() });
  }, []);

  return { ...snapshot, signIn, signOut };
}
