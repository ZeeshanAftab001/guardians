import Hero from "../components/home/Hero";
import Ticker from "../components/home/Ticker";
import ImpactStats from "../components/home/ImpactStats";
import ProjectsSlider from "../components/home/ProjectsSlider";
import LatestNews from "../components/home/LatestNews";
import UpcomingEvents from "../components/home/UpcomingEvents";
import Testimonials from "../components/home/Testimonials";
import VideosSection from "../components/home/VideosSection";
import DonateSection from "../components/home/DonateSection";
import SectionHeading from "../components/ui/SectionHeading";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Home() {
  usePageTitle("");
  const { data: projects, loading: projectsLoading } = useFetch("/projects?featured=1");
  const { data: videos } = useFetch("/videos");

  return (
    <>
      <Hero />
      <Ticker />
      <ImpactStats />

      {(projectsLoading || projects?.length > 0) && (
        <section aria-labelledby="projects-heading" className="pb-16">
          <SectionHeading id="projects-heading">Our Projects</SectionHeading>
          {projects && <ProjectsSlider projects={projects} />}
        </section>
      )}

      <LatestNews />
      <UpcomingEvents />

      {videos?.length > 0 && (
        <section aria-labelledby="videos-heading" className="pb-16">
          <SectionHeading id="videos-heading">Our Videos</SectionHeading>
          <VideosSection videos={videos} />
        </section>
      )}

      <Testimonials />

      <section id="donate" aria-labelledby="donate-heading" className="scroll-mt-20">
        <SectionHeading id="donate-heading">Donate Us</SectionHeading>
        <DonateSection />
      </section>
    </>
  );
}
