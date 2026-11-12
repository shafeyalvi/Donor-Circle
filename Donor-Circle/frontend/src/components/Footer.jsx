
function Footer() {
  return (
    <footer className="bg-primary-800 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">

       
        {/* Donor Circle */}
        <div>
          <h2 className="text-2xl font-black text-accent-400">
            Donor Circle
          </h2>

          <p className="mt-4 leading-7 text-primary-100">
            Connecting generous donors with verified NGOs and real
            community needs.
          </p>

          {/* Social Media */}
          <div className="mt-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent-300">
              Follow Us
            </p>

            <div className="mt-4 flex gap-3">

              {/* Instagram */}
              <a
                href="https://www.instagram.com/donor.circle?psln=MW53ZnlqMzRha2owNw=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary-700 bg-primary-800 text-white transition hover:border-accent-400 hover:bg-accent-500"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/share/1Afn7vH8Qa/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary-700 bg-primary-800 text-white transition hover:border-accent-400 hover:bg-accent-500"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M14 8h3V4h-3c-3.3 0-5 1.9-5 5v3H6v4h3v8h4v-8h3.2l.8-4H13V9c0-.7.3-1 1-1z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary-700 bg-primary-800 text-white transition hover:border-accent-400 hover:bg-accent-500"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 8h4v13H3V8zm6 0h4v2c.7-1.2 2-2.5 4.2-2.5C21.5 7.5 22 10 22 13.5V21h-4v-7c0-1.7 0-3.5-2.1-3.5S13 12.2 13 14v7H9V8z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary-700 bg-primary-800 text-white transition hover:border-accent-400 hover:bg-accent-500"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.5 15.5v-7l6 3.5-6 3.5z" />
                </svg>
              </a>

            </div>
          </div>
        </div>

        

    

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-bold">
            Quick Links
          </h3>

          <div className="mt-4 flex flex-col gap-3 text-white">
            <a href="/" className="hover:text-red-400">
              Home
            </a>

            <a href="/needs" className="hover:text-red-400">
              Explore Needs
            </a>

            <a href="/ngos" className="hover:text-red-400">
              Verified NGOs
            </a>

            <a href="/#about" className="hover:text-red-400">
              About Us
            </a>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-lg font-bold">
            Our Mission
          </h3>

          <p className="mt-4 leading-7 text-white">
            Make donations more transparent, organized, and accessible
            by connecting people who want to help with verified
            organizations.
          </p>
        </div>

      </div>

      {/* Bottom Footer */}
      <div className="border-t border-slate-800 py-5 text-center text-sm text-slate-500">
        © 2026 Donor Circle. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;
