import { createBrowserRouter } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import Transparency from "./pages/Transparency";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import Volunteer from "./pages/Volunteer";
import Unsubscribe from "./pages/Unsubscribe";
import NotFound from "./pages/NotFound";

const lazyPage = (loader) => async () => ({ Component: (await loader()).default });

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about", element: <About /> },
      { path: "/transparency", element: <Transparency /> },
      { path: "/projects", element: <Projects /> },
      { path: "/projects/:slug", element: <ProjectDetail /> },
      { path: "/news", element: <News /> },
      { path: "/news/:slug", element: <NewsDetail /> },
      { path: "/events", element: <Events /> },
      { path: "/events/:slug", element: <EventDetail /> },
      { path: "/gallery", element: <Gallery /> },
      { path: "/contact", element: <Contact /> },
      { path: "/volunteer", element: <Volunteer /> },
      { path: "/unsubscribe/:token", element: <Unsubscribe /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    path: "/admin",
    lazy: lazyPage(() => import("./admin/AdminRoot")),
    children: [
      { path: "login", lazy: lazyPage(() => import("./admin/Login")) },
      {
        lazy: lazyPage(() => import("./admin/RequireAuth")),
        children: [
          {
            lazy: lazyPage(() => import("./admin/AdminLayout")),
            children: [
              { index: true, lazy: lazyPage(() => import("./admin/Dashboard")) },
              { path: "inbox", lazy: lazyPage(() => import("./admin/InboxPage")) },
              { path: "newsletters", lazy: lazyPage(() => import("./admin/NewslettersPage")) },
              { path: "newsletters/new", lazy: lazyPage(() => import("./admin/NewsletterFormPage")) },
              { path: "newsletters/:id", lazy: lazyPage(() => import("./admin/NewsletterFormPage")) },
              { path: "projects", lazy: lazyPage(() => import("./admin/ProjectsPage")) },
              { path: "projects/new", lazy: lazyPage(() => import("./admin/ProjectFormPage")) },
              { path: "projects/:id", lazy: lazyPage(() => import("./admin/ProjectFormPage")) },
              { path: "posts", lazy: lazyPage(() => import("./admin/PostsPage")) },
              { path: "posts/new", lazy: lazyPage(() => import("./admin/PostFormPage")) },
              { path: "posts/:id", lazy: lazyPage(() => import("./admin/PostFormPage")) },
              { path: "events", lazy: lazyPage(() => import("./admin/EventsPage")) },
              { path: "events/new", lazy: lazyPage(() => import("./admin/EventFormPage")) },
              { path: "events/:id", lazy: lazyPage(() => import("./admin/EventFormPage")) },
              { path: "documents", lazy: lazyPage(() => import("./admin/DocumentsPage")) },
              { path: "documents/new", lazy: lazyPage(() => import("./admin/DocumentFormPage")) },
              { path: "documents/:id", lazy: lazyPage(() => import("./admin/DocumentFormPage")) },
              { path: "testimonials", lazy: lazyPage(() => import("./admin/TestimonialsPage")) },
              { path: "banners", lazy: lazyPage(() => import("./admin/BannersPage")) },
              { path: "stats", lazy: lazyPage(() => import("./admin/StatsPage")) },
              { path: "videos", lazy: lazyPage(() => import("./admin/VideosPage")) },
              { path: "gallery", lazy: lazyPage(() => import("./admin/GalleryPage")) },
              { path: "team", lazy: lazyPage(() => import("./admin/TeamPage")) },
              { path: "settings", lazy: lazyPage(() => import("./admin/SettingsPage")) },
            ],
          },
        ],
      },
    ],
  },
]);
