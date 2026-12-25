type SmallProject = {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  width: number;
  height: number;
  summary: string;
  builtWith: string;
  // Only for public repositories.
  href?: string;
};

export const smallProjects: SmallProject[] = [
  {
    id: "raytracer",
    name: "Ray Tracer",
    subtitle: "Ray Tracing in One Weekend",
    image: "/media/raytracer.jpg",
    width: 960,
    height: 600,
    summary:
      "I read through the book Ray Tracing in One Weekend and implemented the code in it. The picture is the book’s final scene, rendered with that code.",
    builtWith: "C++",
  },
  {
    id: "insidejob",
    name: "insidejob",
    subtitle: "Job Alerts for Discord",
    image: "/media/insidejob.png",
    width: 544,
    height: 340,
    summary:
      "Checks the hiring systems of the companies you choose and posts new internships and junior jobs to your Discord, ranked, with the reasons. It can be set up in 5 minutes.",
    builtWith: "Python, GitHub Actions, Claude Code",
    href: "https://github.com/WainoVanska/insidejob",
  },
  {
    id: "nexus",
    name: "Nexus",
    subtitle: "Rules for AI Coding Agents",
    image: "/media/nexus.svg",
    width: 640,
    height: 400,
    summary:
      "Splits an agent’s rules into a tree, so it reads only the branch its task needs. In my benchmark with 1,000 rules it used 96% fewer extra tokens than one long file, and the rules were followed just as well.",
    builtWith: "Python, Claude Code",
    href: "https://github.com/WainoVanska/nexus-rules",
  },
];
