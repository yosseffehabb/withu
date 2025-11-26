import { Button } from "../../components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  return (
    <div>
      <nav className="fixed z-50 w-full border-b bg-white/75 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex-shrink-0">
              <span className="text-xl font-bold text-primary">withyou</span>
            </div>
            <div className="ml-10 hidden flex-1 items-center justify-between md:flex">
              <div className="flex items-baseline space-x-4">
                <a
                  href="#features"
                  className="px-3 py-2 text-gray-600 hover:text-primary"
                >
                  Features
                </a>
                <a
                  href="#how-it-works"
                  className="px-3 py-2 text-gray-600 hover:text-primary"
                >
                  How it Works
                </a>
                <a
                  href="#about"
                  className="px-3 py-2 text-gray-600 hover:text-primary"
                >
                  About
                </a>
              </div>
              <div className="flex items-center space-x-4">
                <Link to="/login">
                  <Button variant="outline">Login </Button>
                </Link>

                <Link to="/signup">
                  <Button>Sign up</Button>
                </Link>
              </div>
            </div>
            <button
              onClick={toggleMobileMenu}
              className="rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-primary md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed bottom-0 left-0 right-0 top-16 z-40 bg-white md:hidden"
          >
            <div className="flex flex-col space-y-4 p-4">
              <a
                href="#features"
                className="px-3 py-2 text-gray-600 hover:text-primary"
                onClick={toggleMobileMenu}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="px-3 py-2 text-gray-600 hover:text-primary"
                onClick={toggleMobileMenu}
              >
                How it Works
              </a>
              <a
                href="#about"
                className="px-3 py-2 text-gray-600 hover:text-primary"
                onClick={toggleMobileMenu}
              >
                About
              </a>

              <div className="space-y-2 pt-4">
                <Link to="/login" onClick={toggleMobileMenu}>
                  <Button variant="outline" className="mb-3 w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/signup" onClick={toggleMobileMenu}>
                  <Button className="w-full">Sign up</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Header;
