import { Story } from "@/components/story/Story";
import { Book } from "@/components/story/Book";
import { SkillsLamp } from "@/components/story/SkillsLamp";
import { Marquee } from "@/components/story/Marquee";
import { Manifesto } from "@/components/story/Manifesto";
import { PlayerCard } from "@/components/story/PlayerCard";
import { Missions } from "@/components/story/Missions";
import { Finale } from "@/components/story/Finale";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { InterestsSection } from "@/components/sections/InterestsSection";
import { site } from "@/lib/data/site";
import { siteUrl } from "@/lib/siteUrl";

// Structured data for search engines, built only from facts already on the site.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: site.name,
    alternateName: "Uthrah",
    url: siteUrl,
    jobTitle: ["Freelance Application Developer", "Data Engineer"],
    email: `mailto:${site.email}`,
    sameAs: [site.github, site.linkedin],
    alumniOf: { "@type": "CollegeOrUniversity", name: "Vellore Institute of Technology (VIT), Chennai" },
    knowsAbout: ["Next.js", "React", "Django", "FastAPI", "PostgreSQL", "PySpark", "Databricks", "Delta Lake", "SQL", "Power BI"],
  },
};

// Hero, about me, work with me, skills, the project book, experience,
// education, the personal side, then contact.
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Story />
      <PlayerCard />
      <Missions />
      <Marquee words={["Data", "Apps", "Pipelines", "Products"]} />
      <SkillsLamp />
      <Book />
      <ExperienceSection />
      <EducationSection />
      <Manifesto />
      <InterestsSection />
      <Marquee words={["Let's build", "Data", "Apps", "Ship it"]} tone="night" reverse />
      <Finale />
    </>
  );
}
