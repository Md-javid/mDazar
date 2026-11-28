import fs from "fs";
import path from "path";
import { Providers } from "@/components/Providers";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Journey } from "@/components/sections/Journey";
import { Expertise } from "@/components/sections/Expertise";
import { Operations } from "@/components/sections/Operations";
import { Impact } from "@/components/sections/Impact";
import { Credentials } from "@/components/sections/Credentials";
import { Testimonials } from "@/components/sections/Testimonials";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/Footer";
import { AICompanion } from "@/components/ai/AICompanion";
import { MobileDock } from "@/components/MobileDock";

/** Drop a high-resolution photo at public/images/portrait.jpg (or .png/.webp) and it is used automatically. */
function findPortrait(): string | null {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    if (fs.existsSync(path.join(process.cwd(), "public", "images", `portrait.${ext}`))) return `/images/portrait.${ext}`;
  }
  return null;
}

export default function Home() {
  const portrait = findPortrait();
  return (
    <Providers>
      <Nav />
      <main id="main">
        <Hero portrait={portrait} />
        <About />
        <Journey />
        <Expertise />
        <Operations />
        <Impact />
        <Credentials />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <MobileDock />
      <AICompanion />
    </Providers>
  );
}
