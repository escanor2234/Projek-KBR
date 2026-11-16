import { ArrowRight, Sparkles } from "lucide-react";
import { LinkButton } from "../ui/Button";
import { Reveal } from "../ui/Reveal";

export function FinalCta() {
  return (
    <section className="pb-8">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-12 sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -top-24 -right-16 size-72 rounded-full border border-white/10" />
              <div className="absolute -top-10 -right-4 size-40 rounded-full border border-white/10" />
              <div className="absolute right-16 bottom-8 size-2.5 rounded-full bg-accent" />
              <div className="absolute right-28 bottom-16 size-1.5 rounded-full bg-accent/70" />
              <div className="absolute bottom-10 left-10 h-px w-24 bg-white/15" />
            </div>

            <div className="relative max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-accent uppercase">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Mulai Evaluasi
              </p>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Siap menjelajah?
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Mulai jelajahi sistem Knowledge-Based Curriculum dan temukan
                bagaimana kebutuhan kompetensi pekerjaan IT bertemu dengan bukti
                pembelajaran di kurikulum Anda.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <LinkButton
                  to="/app"
                  variant="accent"
                  size="lg"
                  icon={<Sparkles className="size-4.5" aria-hidden="true" />}
                >
                  Coba Sekarang
                  <ArrowRight className="ml-1 size-4" aria-hidden="true" />
                </LinkButton>
                <p className="text-xs text-slate-400">
                  Tanpa akun · mode demo lokal tersedia
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
