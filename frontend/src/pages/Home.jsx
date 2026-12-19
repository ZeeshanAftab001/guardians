import Hero from "../components/home/Hero";
import Ticker from "../components/home/Ticker";
import ProjectsSlider from "../components/home/ProjectsSlider";
import VideosSection from "../components/home/VideosSection";
import DonateSection from "../components/home/DonateSection";
import SectionHeading from "../components/ui/SectionHeading";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { projects as projectsData, videos as videosData } from "../data/placeholder";

export default function Home() {
  usePageTitle("");
  const { data: projects } = useFetch("/projects", projectsData);
  const { data: videos } = useFetch("/videos", videosData);

  return (
    <>
      <Hero />
      <Ticker />

      <section aria-labelledby="projects-heading" className="pb-16">
        <SectionHeading id="projects-heading">Our Projects</SectionHeading>
        <ProjectsSlider projects={projects} />
      </section>

      <section aria-labelledby="videos-heading" className="pb-16">
        <SectionHeading id="videos-heading">Our Videos</SectionHeading>
        <VideosSection videos={videos} />
      </section>

      <section id="donate" aria-labelledby="donate-heading" className="scroll-mt-20">
        <SectionHeading id="donate-heading">Donate Us</SectionHeading>
        <DonateSection />
      </section>
    </>
  );
}
