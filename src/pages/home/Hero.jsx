import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";

function Hero() {
  return (
    <div className="relative flex min-h-screen items-center overflow-hidden pt-16">
      <div className="absolute inset-0">
        <div className="to-sage-100/20 absolute inset-0 bg-gradient-to-br from-primary/5" />
        {/* Decorative elements */}
        <div className="absolute right-0 top-1/4 h-[500px] w-[500px] -translate-y-1/2">
          <div className="absolute inset-0 animate-pulse rounded-full bg-primary/20 blur-3xl" />
          <div className="bg-sage-200/20 absolute inset-0 animate-pulse rounded-full blur-2xl delay-300" />
        </div>
        <div className="absolute bottom-1/4 left-0 h-[300px] w-[300px]">
          <div className="bg-sage-300/20 absolute inset-0 animate-pulse rounded-full blur-2xl delay-700" />
        </div>
      </div>

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="mb-8 w-full text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
              <span className="relative z-10 pr-5 text-primary">Withyou</span>
              ,we will always be with you
            </h1>
            <p className="mt-6 text-xl text-gray-600">
              Take control of your liver health with our AI-powered monitoring
              system. Get real-time insights and connect with specialists for
              personalized care.
            </p>

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link to="/login">
                <Button size="lg" className="group w-full sm:w-auto">
                  Start Monitoring
                  <motion.span
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </motion.span>
                </Button>
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center px-6 py-3 text-lg font-semibold text-gray-900 transition-colors hover:text-primary"
              >
                See How It Works
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
