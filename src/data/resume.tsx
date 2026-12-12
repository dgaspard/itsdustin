import { Icons } from "@/components/icons";
import { FileText, House, Library } from "lucide-react";
import { ReactLight } from "@/components/ui/svgs/reactLight";
import { NextjsIconDark } from "@/components/ui/svgs/nextjsIconDark";
import { Typescript } from "@/components/ui/svgs/typescript";
import { Nodejs } from "@/components/ui/svgs/nodejs";
import { Python } from "@/components/ui/svgs/python";
import { Golang } from "@/components/ui/svgs/golang";
import { Postgresql } from "@/components/ui/svgs/postgresql";
import { Docker } from "@/components/ui/svgs/docker";
import { Kubernetes } from "@/components/ui/svgs/kubernetes";
import { Astro } from "@/components/ui/svgs/astro";

export const DATA = {
  name: "Dustin Gaspard",
  initials: "DG",
  url: "https://dustingaspard.com",
  location: "New Orleans, LA",
  locationLink: "https://www.google.com/maps/place/new+orleans+la",
  description:
    "Enterprise technology and transformation leader. I modernize mission-critical platforms, redesign operations, and build high-performing delivery teams — with a cartoon avatar that refuses to take itself too seriously.",
  summary:
    "I lead a government-wide HR data migration spanning 119 agencies, multiple payroll and shared-service providers, and 2.3 million federal employees, while serving as Excella's technical leader for a $10M+ federal HR portfolio. Previously I led modernization of eOPF for 5.3 million users, including migration of 453 million documents to Azure. I bridge executives, customers, vendors, and multidisciplinary teams to turn strategy into executable delivery. [Download my resume](/assets/Dustin_Gaspard_Resume.docx).",
  avatarUrl: "/assets/CartoonDustin.png",
  ogImage: "/assets/CartoonDustin.png",
  resumeUrl: "/assets/Dustin_Gaspard_Resume.docx",
  sections: {
    about: { order: 1, enabled: true, heading: "About" },
    work: { order: 2, enabled: true, heading: "Work Experience", presentLabel: "Present" },
    education: { order: 3, enabled: true, heading: "Education" },
    skills: { order: 4, enabled: true, heading: "Skills" },
    projects: {
      order: 5, enabled: true,
      label: "Highlights",
      heading: "Things I've been shipping",
      text: "A few signature efforts from federal modernization, university delivery, and community building — cartoon energy optional, outcomes required.",
    },
    hackathons: {
      order: 7, enabled: true,
      label: "Community",
      heading: "Talks, meetups, and civic tech",
      text: "Outside delivery work I organize local tech community, advise on AI in education, and speak about AI in the SDLC. Here are {count} recent threads.",
    },
    photos: {
      order: 6, enabled: false,
      heading: "Photos",
    },
    contact: {
      order: 8, enabled: true,
      label: "Contact",
      heading: "Get in Touch",
      text: "Want to chat about modernization, AI delivery, or New Orleans tech? Reach out on LinkedIn or email — soliciting gets the cartoon stare.",
    },
  },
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
    { name: "Astro", icon: Astro },
    { name: "React", icon: ReactLight },
    { name: "Next.js", icon: NextjsIconDark },
    { name: "Typescript", icon: Typescript },
    { name: "Node.js", icon: Nodejs },
    { name: "Python", icon: Python },
    { name: "Go", icon: Golang },
    { name: "Postgres", icon: Postgresql },
    { name: "Docker", icon: Docker },
    { name: "Kubernetes", icon: Kubernetes },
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
      Resume: {
        name: "Resume",
        url: "/assets/Dustin_Gaspard_Resume.docx",
        icon: FileText,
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
        "Lead an enterprise HR data migration consolidating 119 federal agencies, shared-service providers, payroll providers, and legacy platforms into Oracle Cloud HCM for 2.3M employees. Serve as Excella's technical leader for a $10M+ OPM portfolio. Directed eOPF cloud modernization for 5.3M+ users and migration of 453M+ documents to Azure three months ahead of schedule.",
    },
    {
      company: "Tulane University",
      href: "https://tulane.edu",
      badges: [],
      location: "New Orleans, LA",
      title: "Executive Director, IT Project Delivery",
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
      company: "Early Career",
      href: "https://github.com/dgaspard",
      badges: ["Software Engineer"],
      location: "Louisiana",
      title: "Lead Java Developer / Software Engineer",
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
      links: [
        {
          type: "Resume",
          href: "/assets/Dustin_Gaspard_Resume.docx",
          icon: <FileText className="size-3" />,
        },
      ],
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
      links: [
        {
          type: "Resume",
          href: "/assets/Dustin_Gaspard_Resume.docx",
          icon: <FileText className="size-3" />,
        },
      ],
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
    {
      title: "Conference Speaking Circuit",
      dates: "December 2025 - July 2026",
      location: "Various",
      description: "Talks including How to Manage an AI Project; AI Exposed Bottlenecks in the SDLC; AI Made Us Faster. Security Must Make Us Safer; AI Made Us Faster. Data Makes Us Smarter.",
      image: "https://avatar.vercel.sh/ai-talks?size=40",
      links: [],
    },
  ],
} as const;
