import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Facebook, Twitter, Linkedin, Instagram, Youtube, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

function Footer() {
  const currentYear = new Date().getFullYear();
  const [showBackToTop, setShowBackToTop] = useState(false);

  const quickLinks = [
    { name: 'Get in Touch', url: '/contact-us' },
    { name: 'Terms of Use', url: '/terms-of-use' },
    { name: 'Disclaimer', url: '/terms-of-use' },
    { name: 'Privacy Policy', url: '/privacy-policy' },
  ];

  const socialMedia = [
    { icon: <Facebook className="h-5 w-5" />, name: 'Facebook', url: 'https://www.facebook.com/share/18gxfBKyCc/?mibextid=wwXIfr' },
    { icon: <Twitter className="h-5 w-5" />, name: 'Twitter', url: '#' },
    { icon: <Linkedin className="h-5 w-5" />, name: 'LinkedIn', url: '#' },
    { icon: <Instagram className="h-5 w-5" />, name: 'Instagram', url: 'https://www.instagram.com/dupleixdiagnostics?utm_source=qr' },
    { icon: <Youtube className="h-5 w-5" />, name: 'YouTube', url: '#' }
  ];

  const cities = ['Varanasi', 'Kolkata', 'Gurgaon'];

  const seoTests = [
    "Adenosine Deaminase (ADA)", "SGPT / ALT", "Albumin", "Alkaline Phosphatase (ALP)", "Amylase", "SGOT / AST", "Bilirubin Total (Direct & Indirect)", "Bilirubin Total", "Blood Urea Nitrogen (BUN)", "Calcium", "Creatine Phosphokinase (CPK)", "Creatinine", "Sodium, Potassium, Chloride", "Estimated Glomerulus Filtration Rate", "Gamma-Glutamyl Transferase (GGT)", "Glucose Challenge Test (GCT)", "Fasting Plasma Glucose", "Creatine Kinase MB", "Glucose Post Prandial", "Glucose Random", "Glucose Tolerance Test (GTT-2)", "HbA1C (Glycosylated Hemoglobin)", "Iron Studies", "Lactate Dehydrogenase (LDH)", "Lipase", "Microalbuminuria, Spot Urine", "Phosphorus", "Blood Urea Nitrogen (BUN), Urea", "Potassium", "Protein / Creatinine Ratio", "Sodium", "Sodium", "Total Cholesterol", "Uric Acid", "Alpha-Fetoprotein (AFP)", "Anti Cyclic Citrullinated PeptideAntibodies (Anti CCP)", "Progesterone", "Prolactin (PRL)", "Prostate Specific Antigen (PSA) Total", "Parathyroid Hormone (PTH)", "QUADRUPLE MARKER TEST", "Testosterone Total", "Thyroid Profile", "Anti Mullerian Hormone (AMH)", "TSH 3rd Generation", "Vitamin B12", "Vitamin D 25 - Hydroxy", "LF, FSH", "Anti Thyroid Peroxidase Antibodies (TPO)", "CA 125", "Carcinoembryonic Antigen (CEA)", "Serum Cortisol", "DOUBLE MARKER", "Vitamin Check", "Estradiol (E2)", "Ferritin", "Folic Acid", "Follicle-Simulating Hormone (FSH)", "Thyroid Profile Free", "FT4, TSH 3rd Gen", "FT4 (Free Thyroxine 4)", "Homocysteine", "LH + FSH + PRL", "IgE Total", "Insulin Fasting", "Luteinizing Hormone (LH)", "APTT", "BT, CT Time", "Prothrombin Time", "D-Dimer(Quantitative)", "Cerebrospinal Fluid (CSF) Analysis", "Pleural Fluid Analysis", "Semen Analysis", "Stool Occult Blood", "Stool Routine & Microscopic Examination", "Urine Pregnancy Test (UPT)", "Urine Routine & Microscopy", "Fine Needle Aspiration Cytology (FNAC)", "PAP (Papanicolaou) Smear", "Liquid Based Cytology (LBC),Sure path Cytology", "Cytology For Malignant Cells", "HLA B27, Flowcytometry", "Absolute Eosinophil Count (AEC)", "Blood Grouping, Rh (D) Typing", "Haemogram with PS", "Complete Blood Count (CBC)", "Erythrocyte Sedimentation Rate (ESR)", "Haemoglobin (Hb)", "Indirect Coombs Test (ICT) Serum", "Malaria Antigen detection, Rapid", "Malaria Parasite (MP) Smear", "Peripheral Blood Smear Examination", "Platelet Count", "Reticulocyte Count", "TLC, DLC (Differential Leucocyte Count)", "Hemoglobin Variant (Hb Electrophoresis)", "CBC, ESR", "TLC (Total Leucocyte Count)", "DLC (Differential Leucocyte Count)", "Histopathology: Large Tissue Biopsy", "Histopathology:Medium tissue biopsy", "Histopathology: Small Tissue Biopsy", "Return Of Paraffin Block / Slide", "COVID-19 Virus Qualitative RT PCR", "Hepatitis B (HBV) Viral Load By Real Time PCR", "Hepatitis C (HCV) Viral Load By Real Time PCR", "Acid Fast Bacilli (AFB) Smear", "Gram Stain", "Mantoux / Tuberculin Sensitivity Test", "Culture -Aerobic Paediatric Blood-Bactec", "Culture, Sputum", "Culture, Urine", "Culture, Aerobic Blood -Bactec", "Genexpert Ultra MTB/RIF", "Culture, Semen", "Culture Aerobic, Pus", "Ante Natal Profile Basic", "Diabescreen", "Fever Panel- 1", "Renal Profile", "Lipid Profile Direct", "Healthkind Advance", "Healthkind Platinum", "Liver & Kidney Profile", "Liver Function Extended Panel", "Basic Liver Panel", "Lipid Profile", "Fever Panel", "Fever Panel Basic", "Kidney Profile (KFT)", "ANC Panel", "Pre Operative Panel", "Vitamin D Panel", "LBC + HPV", "Fertikind Complete", "Healthkind Complete", "Lipid Screen", "Healthkind Lite", "Healthkind Active", "Fever Screen", "Ante Natal Profile 1", "Healthkind Total", "Healthkind Screen", "Fertikind Total", "Liver Function Test (LFT)", "Surgical Profile", "Anti Streptolysin O (ASO), Quantitative", "C-Reactive Protein (CRP), Quantitative", "Dengue Duo Rapid Test"
  ];

  // Show/hide back to top button based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <footer className="bg-gray-900 text-white relative">
      {/* SEO Popular Health Tests */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <h4 className="text-sm font-bold tracking-wider uppercase mb-4 text-gray-300">Popular Health Tests</h4>
          <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-gray-500 leading-relaxed">
            {seoTests.map((test, index) => (
              <React.Fragment key={index}>
                <a href={`/health-info/${encodeURIComponent(test)}`} className="hover:text-blue-400 transition-colors whitespace-nowrap">{test}</a>
                {index < seoTests.length - 1 && <span className="text-gray-700">|</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-blue-800 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold">D</span>
              </div>
              <div>
                <h3 className="text-xl font-bold">Dupleix Diagnostic Centre</h3>
                <p className="text-gray-400 text-sm">Trusted Diagnostics</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm">
              Delivering accurate diagnostic services with care and precision across India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.url} 
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Contact Us</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-medium">Call Us</div>
                  <div className="text-gray-400 text-sm">9831188370 / 8777528391</div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-medium">Mail Us</div>
                  <a
                    href="mailto:dupleixdiagnostics@gmail.com"
                    className="text-gray-400 text-sm hover:text-white transition-colors"
                  >
                    dupleixdiagnostics@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex flex-col space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-blue-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-white mb-1">Imaging centre available in</div>
                    <div className="text-gray-400 text-sm leading-relaxed">
                      Pearabagan, Dutta Bagan Road,<br />
                      Chinsurah, Hooghly-712103
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-blue-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-white mb-1">Diagnostic Centre available in</div>
                    <div className="text-gray-400 text-sm leading-relaxed">
                      Hari Dham Lane Akhan Bazar,<br />
                      Chinsurah, Hooghly-712101
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Social Media & Newsletter */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Follow Us</h4>
            <div className="flex space-x-3 mb-8">
              {socialMedia.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  className="w-10 h-10 bg-gray-800 hover:bg-blue-800 rounded-full flex items-center justify-center transition-colors"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>

            {/* <div>
              <h5 className="font-medium mb-3">Stay Updated</h5>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 rounded-l-lg bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
                />
                <button className="px-4 py-2 bg-blue-800 hover:bg-blue-900 rounded-r-lg text-sm font-medium transition-colors">
                  Subscribe
                </button>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            {/* Copyright */}
            <div className="text-gray-400 text-sm">
              © {currentYear} Dupleix Diagnostic Centre. All Rights Reserved | 
              <a href="#" className="hover:text-white ml-1 transition-colors">Unsubscribe</a>
            </div>

            {/* Certifications */}
            <div className="flex items-center space-x-6">
              <div className="text-xs text-gray-400">
                <span className="font-medium">Certifications:</span> NABL | ISO 9001 
              </div>
            </div>

            {/* Payment Methods */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button - Appears on scroll */}
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-24 lg:bottom-6 right-6 w-12 h-12 bg-blue-900 hover:bg-blue-950 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 z-50 ${
          showBackToTop 
            ? 'opacity-100 translate-y-0' 
            : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        aria-label="Back to top"
        style={{ marginRight: 'calc((100vw - 100%) / 2)' }} // Prevents horizontal page shift
      >
        {/* Animated Arrows Container */}
        <div className="relative w-6 h-6 overflow-hidden">
          {/* Arrow 1 */}
          <div className="absolute inset-0 flex items-center justify-center animate-arrow-up-1">
            <ChevronUp className="w-5 h-5 text-white" />
          </div>
          
          {/* Arrow 2 */}
          <div className="absolute inset-0 flex items-center justify-center animate-arrow-up-2">
            <ChevronUp className="w-5 h-5 text-white" />
          </div>
          
          {/* Arrow 3 */}
          <div className="absolute inset-0 flex items-center justify-center animate-arrow-up-3">
            <ChevronUp className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Ripple Effect */}
        <div className="absolute inset-0 rounded-full border-2 border-blue-700/30 animate-ripple"></div>
      </button>

      {/* CSS Animations */}
      <style>{`
        @keyframes arrowUp1 {
          0%, 100% {
            transform: translateY(100%);
            opacity: 0;
          }
          10%, 30% {
            transform: translateY(0%);
            opacity: 1;
          }
          40% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }

        @keyframes arrowUp2 {
          0%, 33% {
            transform: translateY(100%);
            opacity: 0;
          }
          43%, 63% {
            transform: translateY(0%);
            opacity: 1;
          }
          73% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }

        @keyframes arrowUp3 {
          0%, 66% {
            transform: translateY(100%);
            opacity: 0;
          }
          76%, 96% {
            transform: translateY(0%);
            opacity: 1;
          }
          100% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }

        @keyframes ripple {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        .animate-arrow-up-1 {
          animation: arrowUp1 3s infinite ease-in-out;
        }

        .animate-arrow-up-2 {
          animation: arrowUp2 3s infinite ease-in-out;
        }

        .animate-arrow-up-3 {
          animation: arrowUp3 3s infinite ease-in-out;
        }

        .animate-ripple {
          animation: ripple 2s infinite ease-in-out;
        }
      `}</style>
    </footer>
  );
}

export default Footer;
