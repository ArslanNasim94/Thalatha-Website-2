/**
 * Section assembly lives here.
 *
 * Sections will be slotted in on command, in this order:
 *   01-Navbar · 02-HeroSection · 03-FeaturesSection · 04-HowItWorks ·
 *   05-ServicesOrbit · 06-Testimonials · 07-AppShowcase · 08-CTASection · 09-Footer
 */

import Navbar from "@/components/landing/01-Navbar";
import HeroSection from "@/components/landing/02-HeroSection";
import FeaturesSection from "@/components/landing/03-FeaturesSection";
import HowItWorks from "@/components/landing/04-HowItWorks";
import ServicesOrbitSection from "@/components/landing/05-ServicesOrbit";
import TestimonialsSection from "@/components/landing/06-Testimonials";
import AppShowcaseSection from "@/components/landing/07-AppShowcase";
import CTASection from "@/components/landing/08-CTASection";
import Footer from "@/components/landing/09-Footer";

export default function Page() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorks />
      <ServicesOrbitSection />
      <TestimonialsSection />
      <AppShowcaseSection />
      <CTASection />
      <Footer />
    </main>
  );
}
