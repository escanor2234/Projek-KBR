import { useNavigate } from "@tanstack/react-router";
import { Loader2, LockKeyhole } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { Logo } from "./Logo";

/**
 * Membungkus halaman yang butuh login. Selama sesi belum terbaca (SSR dan
 * render pertama) tampil layar tunggu, jadi tidak ada konten yang "bocor"
 * sebelum status login diketahui.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready || user) return;
    // URL dibaca dari browser, bukan state router: saat transisi klien nilainya
    // bisa masih menunjuk halaman sebelumnya sehingga tujuan ikut salah.
    const current = `${window.location.pathname}${window.location.search}`;
    const target = current.startsWith("/login") ? "/evaluate" : current;
    void navigate({
      to: "/login",
      search: { redirect: target },
      replace: true,
    });
  }, [ready, user, navigate]);

  if (!user) return <SessionGate redirecting={ready} />;

  return <>{children}</>;
}

function SessionGate({ redirecting }: { redirecting: boolean }) {
  return (
    <div className="grid min-h-screen place-items-center bg-sky px-4">
      <div className="flex flex-col items-center gap-5 text-center">
        <Logo />
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {redirecting ? (
            <>
              <LockKeyhole className="size-4 text-primary" />
              Halaman ini butuh login. Mengalihkan ke halaman masuk…
            </>
          ) : (
            <>
              <Loader2 className="size-4 animate-spin text-primary" />
              Memeriksa sesi…
            </>
          )}
        </div>
      </div>
    </div>
  );
}
