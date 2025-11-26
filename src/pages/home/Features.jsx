import { Smile, Folder, Brain, Home } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    name: "Effortless Health Tracking",
    description:
      "Easily log and monitor your liver health indicators with an intuitive, user-friendly interface.",
    icon: Smile,
  },
  {
    name: "Centralized Medical Records",
    description:
      "Securely store, access, and manage all your medical records, lab results, and health insights in one convenient location.",
    icon: Folder,
  },
  {
    name: "AI-Powered Insights",
    description:
      "Receive clear, actionable feedback and recommendations tailored to your unique health profile, powered by advanced artificial intelligence.",
    icon: Brain,
  },
  {
    name: "Remote Monitoring & Support",
    description:
      "Track your progress from home and get personalized advice—no more unnecessary clinic visits.",
    icon: Home,
  },
];

function Features() {
  return (
    <div id="features" className="bg-white py-24 pt-12 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Complete Liver Health Monitoring
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Withyou offers a comprehensive suite of features designed to
            simplify and enhance your liver health journey. From secure data
            storage to personalized AI insights, everything you need is at your
            fingertips.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {features.map((feature) => (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col"
              >
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-gray-900">
                  <feature.icon
                    className="h-5 w-5 flex-none text-primary"
                    aria-hidden="true"
                  />
                  {feature.name}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">{feature.description}</p>
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default Features;
