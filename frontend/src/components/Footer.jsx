
const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>
);

const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const footerLinks = {
  "About Us": ["Our Heritage", "Coffeehouse", "Our Company"],
  Responsibility: [
    "Diversity",
    "Community",
    "Ethical Sourcing",
    "Environmental Stewardship",
    "Learn More",
    "Bonus Star",
  ],
  Legal: ["Disclaimer", "Food Safety", "Nutritional Details"],
  "Quick Links": [
    "FAQs",
    "Customer Service",
    "Delivery",
    "Loyalty Program Terms and Conditions",
    "Starbucks India Mobile App Terms of Use",
    "Personalized offer",
    "Store Names",
    "Protein Combos",
    "Cookie Policy",
    "Holi campaign",
    "Starbucks® Rewards Program",
    "Harry Potter",
    "Gift Cards",
    "Beverage Subscription",
    "Starbucks – 27 Bake House Store List",
    "Cold Brew",
    "Privacy Policy",
  ],
};

const bottomLinks = ["Web Accessibility", "Privacy Statement", "Terms of Use", "Contact Us"];

export default function Footer() {
  return (
    <footer className="w-full bg-[#1e3932] text-white flex flex-col justify-center item">


      <div className="container mx-auto px-14 py-12 flex flex-col justify-center ">
        <div className="flex gap-10 flex-wrap justify-center">


          <div className="shrink-0">
            <img
              src="/footer/logo.png"
              alt="Starbucks"
              className="w-16 h-16 object-contain"
            />
          </div>


          <div className="flex flex-1 gap-10 flex-wrap justify-around">
            {Object.entries(footerLinks).map(([heading, links]) => (
              <div key={heading} className="flex flex-col gap-3 min-w-[130px]">
                <h4 className="text-white font-semibold text-sm mb-1">{heading}</h4>
                {links.map((link) => (
                  <a
                    key={link}
                    href="#"
                    className="text-white/70 text-xs hover:text-white transition-colors duration-150 leading-snug"
                  >
                    {link}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>


        <div className="flex items-start gap-16 mt-12 flex-wrap">


          <div className="flex flex-col gap-4">
            <p className="text-white font-semibold text-sm tracking-widest">
              SOCIAL MEDIA
            </p>
            <div className="flex items-center gap-5">
              <a href="https://www.instagram.com/starbucksindia/" target="_blank" rel="noreferrer"
                aria-label="Instagram" className="text-white/80 hover:text-white transition-colors">
                <InstagramIcon />
              </a>
              <a href="https://www.facebook.com/StarbucksIndia" target="_blank" rel="noreferrer"
                aria-label="Facebook" className="text-white/80 hover:text-white transition-colors">
                <FacebookIcon />
              </a>
              <a href="https://x.com/starbucksindia" target="_blank" rel="noreferrer"
                aria-label="X (Twitter)" className="text-white/80 hover:text-white transition-colors">
                <XIcon />
              </a>
            </div>
          </div>


          <div className="flex flex-col gap-3">
            <a href="https://apps.apple.com/in/app/starbucks-india/id1210203958" target="_blank" rel="noreferrer" aria-label="App Store">
              <img
                src="/footer/appstoreiOS.png"
                alt="Download on the App Store"
                className="h-10 w-auto object-contain"
              />
            </a>
            <a href="https://play.google.com/store/apps/details?id=com.starbucks.in" target="_blank" rel="noreferrer" aria-label="Google Play">
              <img
                src="/footer/appstoreAndroid.png"
                alt="Get it on Google Play"
                className="h-10 w-auto object-contain"
              />
            </a>
          </div>
        </div>
      </div>


      <div className="border-t border-white/20">
        <div className="container mx-auto px-14 py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-1 flex-wrap">
            {bottomLinks.map((link, i) => (
              <span key={link} className="flex items-center">
                <a href="#" className="text-white/70 text-xs hover:text-white transition-colors">
                  {link}
                </a>
                {i < bottomLinks.length - 1 && (
                  <span className="text-white/30 mx-2 text-xs">|</span>
                )}
              </span>
            ))}
          </div>
          <p className="text-white/60 text-xs">
            © 2026 Starbucks Coffee Company. All rights reserved.
          </p>
        </div>
      </div>

    </footer>
  );
}
