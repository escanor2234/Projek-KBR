import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/curri/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, useAuth, validateCredentials } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const target = search.redirect;
    if (
      typeof target === "string" &&
      target.startsWith("/") &&
      !target.startsWith("//") &&
      !target.startsWith("/login")
    ) {
      return { redirect: target };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Masuk — CurriMap" },
      {
        name: "description",
        content:
          "Masuk ke CurriMap untuk mengevaluasi kurikulum terhadap ontology O*NET.",
      },
    ],
  }),
  component: LoginPage,
});

const DEMO = { email: "putri@gmail.com", password: "currimap123" };

const highlights = [
  {
    icon: Compass,
    text: "Pemetaan topik kuliah ke skill, task, dan tools O*NET.",
  },
  {
    icon: Radar,
    text: "Skor kesesuaian 0–100 serta gap yang paling berdampak.",
  },
  {
    icon: ShieldCheck,
    text: "Rekomendasi modul yang bisa langsung dipakai di kurikulum.",
  },
];

function LoginPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { ready, user } = useAuth();
  const target = search.redirect ?? "/evaluate";

  const [email, setEmail] = useState(DEMO.email);
  const [password, setPassword] = useState(DEMO.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Sudah punya sesi? Langsung ke halaman tujuannya.
  useEffect(() => {
    if (ready && user) {
      void navigate({ href: target, replace: true });
    }
  }, [ready, user, target, navigate]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const problem = validateCredentials(email, password);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    try {
      const signed = await signIn(email, password);
      toast.success(`Selamat datang, ${signed.name}`);
      await navigate({ href: target, replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  function fillDemo() {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    setError("");
  }

  return (
    <div className="min-h-screen bg-sky px-3 py-6 sm:px-5 md:px-8 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <div className="flex items-center justify-between px-1">
          <Logo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-card/70 hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Beranda
          </Link>
        </div>

        <div className="shell-container animate-fade-up mx-auto grid w-full overflow-hidden md:grid-cols-[1fr_1.02fr]">
          <aside className="bg-gradient-banner relative hidden flex-col justify-between p-8 text-primary-foreground md:flex">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/35 px-3 py-1 text-xs font-semibold">
                <ShieldCheck className="size-3.5" />
                Ruang kerja evaluasi
              </span>
              <h1 className="mt-6 text-3xl font-extrabold leading-tight">
                Masuk untuk mulai menilai kurikulum
              </h1>
              <p className="mt-3 text-sm opacity-85">
                Satu akun untuk menyimpan evaluasi, membandingkan program, dan
                membuka laporan kesesuaian dengan dunia kerja.
              </p>
            </div>

            <ul className="mt-10 space-y-4">
              {highlights.map((item) => (
                <li key={item.text} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-primary-foreground/15">
                    <item.icon className="size-4" />
                  </span>
                  <span className="opacity-90">{item.text}</span>
                </li>
              ))}
            </ul>

            <p className="mt-10 text-xs opacity-70">
              Data acuan: 40 pekerjaan, 837 task, 6.440 kompetensi IM/LV dari
              O*NET 29.x.
            </p>
          </aside>

          <section className="bg-card p-6 sm:p-9">
            <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-primary md:hidden">
              <ShieldCheck className="size-4" />
              Ruang kerja evaluasi
            </div>

            <h2 className="text-2xl font-extrabold">Masuk ke CurriMap</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Gunakan email dan kata sandi akunmu. Setelah masuk kamu langsung
              dibawa ke halaman evaluasi kurikulum.
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={handleSubmit}
              autoComplete="off"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="off"
                    placeholder="nama@kampus.ac.id"
                    className="h-11 pl-9"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={busy}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Kata sandi</Label>
                  <button
                    type="button"
                    onClick={fillDemo}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Isi akun demo
                  </button>
                </div>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimal 6 karakter"
                    className="h-11 px-9"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full"
                disabled={busy}
              >
                {busy ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Memproses…
                  </>
                ) : (
                  <>
                    Masuk
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl border border-border bg-surface p-4 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">Akun demo</p>
              <p className="mt-1">
                Email{" "}
                <span className="font-semibold text-foreground">
                  putri@gmail.com
                </span>{" "}
                · kata sandi{" "}
                <span className="font-semibold text-foreground">
                  currimap123
                </span>
                . Form sudah terisi otomatis, cukup tekan{" "}
                <span className="font-semibold text-foreground">Masuk</span>.
                Login masih prototipe: sesi disimpan di browser ini dan email
                lain juga diterima selama kata sandinya minimal 6 karakter.
              </p>
            </div>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              Hanya ingin melihat ontology?{" "}
              <Link
                to="/explorer"
                className="font-semibold text-primary hover:underline"
              >
                Jelajahi tanpa login
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
