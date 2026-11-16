import { Hero } from "../components/landing/Hero";
import { AboutSection } from "../components/landing/AboutSection";
import { HowItWorks } from "../components/landing/HowItWorks";
import { FinalCta } from "../components/landing/FinalCta";

export function LandingPage() {
  return (
    <>
      <Hero />
      <AboutSection />
      <HowItWorks />
      <FinalCta />
    </>
  );
}
