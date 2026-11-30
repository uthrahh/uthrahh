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

// Hero, about me, work with me, skills, the project book, experience,
// education, the personal side, then contact.
export default function Home() {
  return (
    <>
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
