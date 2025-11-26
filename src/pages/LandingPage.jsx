import { useEffect } from "react";
import FAQ from "../pages/home/FAQ";
import Features from "../pages/home/Features";
import FinalCta from "../pages/home/FinalCta";
import Header from "../pages/home/Header";
import Hero from "../pages/home/Hero";
import About from "./home/About";
import Footer from "./home/Footer";
import HowItWorks from "./home/HowItWorks";

const LandingPage = () => {
  useEffect(function () {
    window.location.reload();
  }, []);
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <Header />

      {/* Enhanced Hero Section */}
      <Hero />
      {/* Features Section */}
      <Features />

      {/* How It Works Section */}
      <HowItWorks />

      {/* FAQ Section */}
      <FAQ />
      {/* Final CTA Section */}
      <FinalCta />

      {/* About Section */}
      <About />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;
