import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/sections/Hero";
import { AlumniCompanies } from "@/components/sections/AlumniCompanies";
import { MongoPartner } from "@/components/sections/MongoPartner";
import { Specializations } from "@/components/sections/Specializations";
import { Mentors } from "@/components/sections/Mentors";
import { Pathways } from "@/components/sections/Pathways";
import { Curriculum } from "@/components/sections/Curriculum";
import { ICPC } from "@/components/sections/ICPC";
import { Legacy } from "@/components/sections/Legacy";
import { Campuses } from "@/components/sections/Campuses";
import { Admission } from "@/components/sections/Admission";
import { Leaders } from "@/components/sections/Leaders";
import { Scholarships } from "@/components/sections/Scholarships";
import { Spotlight } from "@/components/sections/Spotlight";
import { News } from "@/components/sections/News";
import { BrochureBook } from "@/components/sections/BrochureBook";
import { Testimonials } from "@/components/sections/Testimonials";
import { Faqs } from "@/components/sections/Faqs";

export default function Home() {
  return (
    <>
      <Navbar links={false} />
      {/* the page sits above the footer and slides up off it; every section
          is on the same flat near-black (#0b0b0c, the dark tokens) */}
      <main className="theme-dark relative z-10 flex-1 bg-canvas">
        <div className="relative bg-[#0b0b0c] text-white">
          <Hero />
          <AlumniCompanies />
          <MongoPartner />
          <Specializations />
          <Mentors />
          <Pathways />
          <Curriculum />
          <ICPC />
          <Legacy />
          <Campuses />
          <Admission />
          <Leaders />
        </div>
        <Scholarships />
        <Spotlight />
        <News />
        <BrochureBook />
        <Testimonials />
        <Faqs />
      </main>
      <Footer />
    </>
  );
}
