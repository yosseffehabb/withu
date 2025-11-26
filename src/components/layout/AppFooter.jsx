function AppFooter() {
  return (
    <footer className="border-t bg-gray-50 py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between space-y-4 px-6 md:flex-row md:space-y-0 lg:px-8">
        {/* Navigation Links */}
        <nav className="flex space-x-6 text-sm md:order-2">
          <a
            href="#"
            className="hover:text-primary text-gray-600 transition"
            aria-label="Privacy Policy"
          >
            Privacy Policy
          </a>
          <a
            href="#"
            className="hover:text-primary text-gray-600 transition"
            aria-label="Terms of Service"
          >
            Terms of Service
          </a>
          <a
            href="#"
            className="hover:text-primary text-gray-600 transition"
            aria-label="Contact"
          >
            Contact
          </a>
        </nav>

        {/* Copyright Text */}
        <p className="text-xs text-gray-600 md:order-1">
          &copy; {new Date().getFullYear()} WithYou. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default AppFooter;
