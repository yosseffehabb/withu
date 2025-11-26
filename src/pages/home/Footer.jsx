function Footer() {
  return (
    <footer className="bg-sage-50/30 border-t">
      <div className="mx-auto max-w-7xl px-6 py-12 md:flex md:items-center md:justify-between lg:px-8">
        <div className="flex justify-center space-x-6 md:order-2">
          <a href="#" className="hover:text-primary text-gray-600">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-primary text-gray-600">
            Terms of Service
          </a>
          <a href="#" className="hover:text-primary text-gray-600">
            Contact
          </a>
        </div>
        <div className="mt-8 md:order-1 md:mt-0">
          <p className="text-center text-xs leading-5 text-gray-600">
            &copy; {new Date().getFullYear()} withyou. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
