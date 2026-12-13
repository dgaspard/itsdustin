import { Icons } from "@/components/icons";
import {
  ClipboardList,
  FolderKanban,
  GitBranch,
  HeartHandshake,
  House,
  Library,
  ListChecks,
  Network,
  RefreshCw,
  Repeat,
  Users,
} from "lucide-react";
import { Azure } from "@/components/ui/svgs/azure";
import { Cucumber } from "@/components/ui/svgs/cucumber";
import { Docker } from "@/components/ui/svgs/docker";
import { Java } from "@/components/ui/svgs/java";
import { ReactLight } from "@/components/ui/svgs/reactLight";

export const DATA = {
  name: "Dustin Gaspard",
  initials: "DG",
  url: "https://dustingaspard.com",
  location: "New Orleans, LA",
  locationLink: "https://www.google.com/maps/place/new+orleans+la",
  description:
    "Enterprise technology and transformation leader. I modernize mission-critical platforms, redesign operations, and build high-performing delivery teams.\n\nI also speak at and sponsor events, and recruit and mentor AI engineers across Louisiana.",
  summary:
    "This site showcases my personal projects, conference talks, and personal views on leading tech during the wave of AI.",
  avatarUrl: "/assets/CartoonDustin.png",
  ogImage: "/assets/CartoonDustin.png",
  sections: {
    about: { order: 1, enabled: true, heading: "About" },
    blog: {
      order: 2,
      enabled: true,
      label: "Blog",
      heading: "Writing on AI, delivery, and teams",
      text: "Recent notes on automation, workflow redesign, and how engineering teams change when coding gets cheap.",
    },
    projects: {
      order: 3,
      enabled: false,
      label: "Highlights",
      heading: "",
      text: "",
    },
    talks: {
      order: 4,
      enabled: true,
      label: "Talks",
      heading: "Presentations and workshops",
      text: "Decks from the speaking circuit",
    },
    hackathons: {
      order: 5,
      enabled: true,
      label: "Community",
      heading: "Meetups and civic tech",
      text: "Outside delivery work I organize local tech community and advise on AI in education. Here are {count} recent threads.",
    },
    photos: {
      order: 6,
      enabled: false,
      heading: "Photos",
    },
    work: { order: 7, enabled: true, heading: "Work Experience", presentLabel: "Present" },
    education: { order: 8, enabled: true, heading: "Education" },
    skills: { order: 9, enabled: true, heading: "Skills" },
    contact: {
      order: 10,
      enabled: true,
      label: "Contact",
      heading: "Get in Touch",
      text: "Want to chat about modernization, AI delivery, or New Orleans tech? Reach out on LinkedIn, X, or email.",
    },
  },
  talks: [
    {
      title: "Why Aren't We Moving Faster?",
      href: "https://drive.google.com/file/d/1MxU1V1N1EadciotanKx_uEC8JNyhBCVX/view?usp=sharing",
    },
    {
      title: "Pitfalls of Managing an AI Project",
      href: "https://drive.google.com/file/d/1Xp4SbDjsfBY1PiEbnpfIU6HnA5GkLRB9/view?usp=sharing",
    },
    {
      title: "AI Made Us Faster. Security Must Make Us Safer.",
      href: "https://drive.google.com/file/d/1XrqqZR-QJ7N3S6sfDbFWRoVh0SUnERrw/view?usp=sharing",
    },
    {
      title: "AI Made Us Faster. Data Makes Us Smarter.",
      href: "https://drive.google.com/file/d/1X7gsePcYgB45zfwgCRwJHCEyeRG7qbeM/view?usp=sharing",
    },
    {
      title: "Confidence-Driven Delivery — NOAI / Excella",
      href: "https://github.com/dgaspard/AI-SDLC-ATDD-SoftwareFactory",
    },
    {
      title: "Black Tech NOLA Workshop",
      href: "https://github.com/dgaspard/Black-Tech-NOLA-Vibecoding-Test-Driven-Development",
    },
  ],
  photos: [
    { src: "/photos/photo1.jpg", alt: "Photo 1" },
    { src: "/photos/photo2.jpg", alt: "Photo 2" },
    { src: "/photos/photo3.jpg", alt: "Photo 3" },
    { src: "/photos/photo4.jpg", alt: "Photo 4" },
    { src: "/photos/photo5.jpg", alt: "Photo 5" },
    { src: "/photos/photo6.jpg", alt: "Photo 6" },
    { src: "/photos/photo7.jpg", alt: "Photo 7" },
    { src: "/photos/photo8.jpg", alt: "Photo 8" },
    { src: "/photos/photo9.jpg", alt: "Photo 9" },
  ],
  skills: [
    { name: "Organizational Transformation", icon: Network },
    { name: "Change Management", icon: RefreshCw },
    { name: "Program Management", icon: FolderKanban },
    { name: "Project Management", icon: ClipboardList },
    { name: "Customer Experience", icon: HeartHandshake },
    { name: "Engineering Leadership", icon: Users },
    { name: "Azure", icon: Azure },
    { name: "Cucumber", icon: Cucumber },
    { name: "Behavior Driven Development", icon: ListChecks },
    { name: "Agile", icon: Repeat },
    { name: "CI/CD Platform Engineering", icon: GitBranch },
    { name: "Java", icon: Java },
    { name: "Docker", icon: Docker },
    { name: "React", icon: ReactLight },
  ],
  navbar: [
    { href: "/", icon: House, label: "Home" },
    { href: "/blog", icon: Library, label: "Blog" },
  ],
  contact: {
    email: "dgaspard@gmail.com",
    tel: "+1 985 217 5664",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/dgaspard",
        icon: Icons.github,
        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://linkedin.com/in/dustin-gaspard",
        icon: Icons.linkedin,
        navbar: true,
      },
      X: {
        name: "X",
        url: "https://x.com/dustingaspard",
        icon: Icons.x,
        navbar: true,
      },
      email: {
        name: "Send Email",
        url: "mailto:dgaspard@gmail.com",
        icon: Icons.email,
        navbar: false,
      },
    },
  },

  work: [
    {
      company: "Excella",
      href: "https://excella.com",
      badges: ["Managing Consultant"],
      location: "New Orleans, LA / Federal",
      title: "Transformation & Engineering Leader",
      logoUrl: "https://www.google.com/s2/favicons?domain=excella.com&sz=128",
      start: "September 2022",
      end: undefined,
      description:
        "Lead an enterprise HR data migration consolidating 119 federal agencies, shared-service providers, payroll providers, and legacy platforms into Oracle Cloud HCM for 2.3M employees. Serve as Excella's technical leader for a $10M+ OPM portfolio. Directed the eOPF cloud modernization for 5.3M+ users and the migration of 453M+ documents to Azure, three months ahead of schedule.\n\nLead all Excella engagements across Louisiana, resulting in 20+ Louisiana hires and $1.4 million in awards from the state of Louisiana.",
    },
    {
      company: "Tulane University",
      href: "https://tulane.edu",
      badges: [],
      location: "New Orleans, LA",
      title: "Executive Director, IT Delivery",
      logoUrl: "https://www.google.com/s2/favicons?domain=tulane.edu&sz=128",
      start: "December 2019",
      end: "September 2022",
      description:
        "Promoted by the CIO to lead project delivery across systems administration, DBA, and software development. Redesigned campus-wide classroom support during COVID-19 with a 50+ person distributed response team (President's Staff Excellence Award). Implemented IaC and CI/CD, cutting deployment times by 75%. Operational lead for workforce management across a 120-person IT organization.",
    },
    {
      company: "GE Digital",
      href: "https://ge.com/digital",
      badges: [],
      location: "Louisiana",
      title: "Technical Development Leader",
      logoUrl: "https://www.google.com/s2/favicons?domain=ge.com&sz=128",
      start: "September 2016",
      end: "December 2019",
      description:
        "Held operating responsibility for a $2.5M annual early-talent program. Replaced a rigid vendor commitment with a flexible consumption model, eliminated $200K in monthly contractor spend by year three, and built a pipeline that was 50% women and 60% people of color. Created a day-three production contribution model that collapsed ramp time from six weeks to three days.",
    },
    {
      company: "Development Career",
      href: "https://github.com/dgaspard",
      badges: ["Software Engineer"],
      location: "Louisiana",
      title: "Developer / Lead Developer / Engineering Manager",
      logoUrl: "https://avatar.vercel.sh/early-career?size=40",
      start: "January 2005",
      end: "September 2016",
      description:
        "Built enterprise software and automation across Capital One, Geocent (Diamond Data Systems), and Gray Insurance — including Capital One's first production marketing workload in its AWS VPC and automated GI Bill benefit-determination correspondence for veterans.",
    },
  ],
  education: [
    {
      school: "Southeastern Louisiana University",
      href: "https://www.southeastern.edu",
      degree: "Bachelor of Science, Computer Science",
      logoUrl: "https://www.google.com/s2/favicons?domain=southeastern.edu&sz=128",
      start: "2001",
      end: "2005",
    },
    {
      school: "Microsoft",
      href: "https://learn.microsoft.com/credentials/certifications/azure-fundamentals/",
      degree: "Microsoft Certified: Azure Fundamentals (AZ-900)",
      logoUrl: "https://www.google.com/s2/favicons?domain=microsoft.com&sz=128",
      start: "2022",
      end: "2022",
    },
  ],
  projects: [
    {
      title: "Federal HR Core Data Migration",
      href: "https://excella.com",
      dates: "2022 - Present",
      active: true,
      description:
        "Enterprise migration consolidating HR data from 119 federal agencies and providers into Oracle Cloud HCM for 2.3 million employees — owning standards, mapping, validation, readiness, and operational reporting.",
      technologies: [
        "Oracle Cloud HCM",
        "Azure",
        "Data Engineering",
        "Program Delivery",
        "Federal HR",
      ],
      links: [],
      image: "/assets/CartoonDustin.png",
      video: "",
    },
    {
      title: "eOPF Azure Modernization",
      href: "https://excella.com",
      dates: "2022 - 2024",
      active: true,
      description:
        "Cloud and operational modernization of a national HR shared-service platform supporting 5.3M+ users and 100+ agencies. Migrated 453M+ documents to Azure ahead of schedule with zero material audit findings and daily releases.",
      technologies: [
        "Azure",
        "Cloud Migration",
        "DevOps",
        "Product Delivery",
        "Governance",
      ],
      links: [],
      image: "",
      video: "",
    },
    {
      title: "NOLA Tech Talks",
      href: "https://github.com/dgaspard",
      dates: "Ongoing",
      active: true,
      description:
        "Founder and organizer of a monthly New Orleans tech meetup (35+ participants) focused on practical engineering, AI delivery, and community connection.",
      technologies: ["Community", "AI", "Public Speaking"],
      links: [
        {
          type: "GitHub",
          href: "https://github.com/dgaspard",
          icon: <Icons.github className="size-3" />,
        },
      ],
      image: "",
      video: "",
    },
  ],
  hackathons: [
    {
      title: "NOLA Tech Talks",
      dates: "Ongoing",
      location: "New Orleans, LA",
      description: "Founder & organizer of a monthly New Orleans tech meetup with 35+ participants.",
      image: "https://avatar.vercel.sh/nola-tech-talks?size=40",
      links: [],
    },
    {
      title: "AI in the Classroom — BESE",
      dates: "Ongoing",
      location: "Louisiana",
      description: "Sub-committee member advising the Louisiana Board of Elementary and Secondary Education on AI in the classroom.",
      image: "https://avatar.vercel.sh/bese-ai?size=40",
      links: [],
    },
  ],
} as const;
