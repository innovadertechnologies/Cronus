import type { Metadata } from "next";
import Script from "next/script";
import { JsonLd } from "@/app/components/json-ld";
import { WhatsappButton } from "@/app/components/whatsapp-button";
import { LANDING_PAGES, landingPageSchema, pageMetadata } from "@/app/lib/seo";
import { UROLOGY_FAQS } from "./components/faq-data";
import { Navbar } from "./components/navbar";
import { Hero } from "./components/hero";
import { UrologyForm } from "./components/urology-form";
import { TrustStrip } from "./components/trust-strip";
import { LaparoscopicBenefits } from "./components/laparoscopic-benefits";
import { WhyChooseCronus } from "./components/why-choose-cronus";
import { SurgeriesTreatments } from "./components/surgeries-treatments";
import { DoctorProfile } from "./components/doctor-profile";
import { FAQ } from "./components/faq";
import { FinalCTA } from "./components/final-cta";
import { Footer } from "./components/footer";
import { StickyMobileCTA } from "./components/sticky-mobile-cta";
import { BookingModalProvider } from "./components/booking-modal";

const page = LANDING_PAGES.urology;

export const metadata: Metadata = pageMetadata(page);

export default function UrologyPage() {
  return (
    <BookingModalProvider>
      <JsonLd data={landingPageSchema(page, UROLOGY_FAQS)} />
      <div className="relative">
        <Navbar />
        <main>
          <Hero />
          {/* Mobile Form Section - Between Hero and Trust Strip */}
          <section className="bg-white py-6 lg:hidden">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="mx-auto max-w-lg">
                <UrologyForm
                  id="mobile-form-section"
                  idPrefix="mobile-urology"
                  compact={true}
                  className="bg-white border border-teal-100 shadow-lg"
                />
              </div>
            </div>
          </section>
          <TrustStrip />
          <LaparoscopicBenefits />
          <WhyChooseCronus />
          <SurgeriesTreatments />
          <DoctorProfile />
          <FAQ />
          <FinalCTA />
        </main>
        <Footer />
        <StickyMobileCTA />
        <WhatsappButton id="urology-floating-whatsapp-btn" service="urology" />
      </div>

      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src="https://www.facebook.com/tr?id=30717045721219493&ev=PageView&noscript=1"
          alt=""
        />
      </noscript>

      {/* Urology Meta Pixel – the global pixel in layout.tsx shares fbq, so
          trackSingle keeps PageView from double-firing on either pixel */}
      <Script
        id="meta-pixel-urology"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');

            fbq('init', '30717045721219493');
            fbq('trackSingle', '30717045721219493', 'PageView');
          `,
        }}
      />
    </BookingModalProvider>
  );
}
