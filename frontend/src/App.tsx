import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { SiteHeader } from "./components/layout/SiteHeader";
import { SiteFooter } from "./components/layout/SiteFooter";
import { ScrollManager } from "./components/layout/ScrollManager";

const LandingPage = lazy(() =>
  import("./pages/LandingPage").then((module) => ({
    default: module.LandingPage,
  })),
);
const ApplicationPage = lazy(() =>
  import("./pages/ApplicationPage").then((module) => ({
    default: module.ApplicationPage,
  })),
);
const UploadPage = lazy(() =>
  import("./pages/UploadPage").then((module) => ({
    default: module.UploadPage,
  })),
);

function PageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="container-page flex min-h-[55vh] flex-col items-center justify-center gap-3 text-center"
    >
      <LoaderCircle className="size-7 animate-spin text-blue" aria-hidden="true" />
      <p className="text-sm text-muted">Memuat halaman…</p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-5xl font-extrabold text-navy">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-navy">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-sm text-muted">
        Tautan yang Anda buka tidak tersedia.
      </p>
      <a
        href="/"
        className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-navy px-5 text-sm font-semibold text-white transition hover:bg-navy-600"
      >
        Kembali ke beranda
      </a>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:not-sr-only focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>
      <ScrollManager />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<ApplicationPage />} />
            <Route path="/unggah" element={<UploadPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
