import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Plus, MinusCircle } from "lucide-react";

function FAQ() {
  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <div className="bg-white py-24">
      <div className="container mx-auto px-4">
        <h2 className="mb-16 text-center text-3xl font-bold">
          Frequently Asked Questions
        </h2>
        <div className="mx-auto max-w-3xl">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="mb-4"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                className="bg-sage-50/30 flex w-full items-center justify-between rounded-lg p-4 text-left"
              >
                <span className="font-semibold">{faq.question}</span>
                {activeFaq === index ? (
                  <MinusCircle className="h-5 w-5" />
                ) : (
                  <Plus className="h-5 w-5" />
                )}
              </button>
              <AnimatePresence>
                {activeFaq === index && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden bg-white p-4"
                  >
                    {faq.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

const faqs = [
  {
    question: "How does withyou help monitor liver health?",
    answer:
      "withyou provides comprehensive tracking tools, personalized insights, and direct access to liver specialists. Our platform allows you to log important health metrics, track symptoms, and receive tailored recommendations for better liver health management.",
  },
  {
    question: "Is my medical data secure?",
    answer:
      "Yes, we take data security very seriously. All your medical information is encrypted and stored securely following HIPAA guidelines. We implement the latest security measures to protect your personal health information.",
  },
  {
    question: "Can I share my health data with my doctor?",
    answer:
      "Absolutely! withyou makes it easy to share your health data with your healthcare providers. You can generate detailed reports and securely share them with your medical team.",
  },
  {
    question: "How often should I update my health metrics?",
    answer:
      "We recommend updating your health metrics at least once a week for optimal monitoring. However, the frequency may vary based on your doctor's recommendations and your specific health condition.",
  },
  {
    question: "What kind of support is available?",
    answer:
      "We offer 24/7 technical support for platform-related issues. For medical concerns, you can easily connect with liver specialists through our telemedicine feature during business hours.",
  },
  {
    question: "How do I get started?",
    answer:
      "Getting started is simple! Just create an account, complete your health profile, and begin tracking your liver health metrics. Our intuitive interface will guide you through the process step by step.",
  },
];

export default FAQ;
