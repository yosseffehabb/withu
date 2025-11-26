import { motion } from "framer-motion";

const steps = [
  {
    title: "Track Your Health",
    description:
      "Regularly input your liver health metrics and symptoms to build a comprehensive health profile.",
  },
  {
    title: "Personalized Analysis",
    description:
      "Instantly receive AI-driven insights and recommendations based on your latest data.",
  },
  {
    title: "Expert Connection",
    description:
      "Share your health reports with specialists and schedule virtual consultations for professional advice.",
  },
];

function HowItWorks() {
  return (
    <div id="how-it-works" className="bg-sage-50/30 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            How withyou Works
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Getting started with Withyou is simple. Our platform guides you
            through every step to ensure you get the most out of your liver
            health monitoring experience.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative rounded-lg bg-white p-6 shadow-sm"
              >
                <div className="absolute -top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full bg-primary font-bold text-white">
                  {index + 1}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-gray-600">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HowItWorks;
