import { DATA } from "@/data/resume";

export type LiveCopy = {
  name: string;
  description: string;
  summary: string;
  contactEmail: string;
  sections: {
    about: { heading: string };
    projects: { label: string; heading: string; text: string };
    work: { heading: string; presentLabel: string };
    skills: { heading: string };
    blog: { label: string; heading: string; text: string };
    talks: { label: string; heading: string; text: string };
    hackathons: { label: string; heading: string; text: string };
    education: { heading: string };
    contact: { label: string; heading: string; text: string };
  };
  skills: string[];
  talks: string[];
  work: {
    company: string;
    title: string;
    location: string;
    description: string;
  }[];
  projects: {
    title: string;
    dates: string;
    description: string;
    technologies: string[];
  }[];
  education: { school: string; degree: string }[];
  hackathons: {
    title: string;
    dates: string;
    location: string;
    description: string;
  }[];
};

export type LiveBlogPost = {
  id: string;
  title: string;
  publishedAt: string;
  summary?: string;
  number: number;
};

export type LivePreviewPayload = {
  copy: LiveCopy;
  blogPosts: LiveBlogPost[];
};

type MutableData = {
  name: string;
  description: string;
  summary: string;
  sections: {
    about: { heading: string };
    projects: { label: string; heading: string; text: string };
    work: { heading: string; presentLabel: string };
    skills: { heading: string };
    blog: { label: string; heading: string; text: string };
    talks: { label: string; heading: string; text: string };
    hackathons: { label: string; heading: string; text: string };
    education: { heading: string };
    contact: { label: string; heading: string; text: string };
  };
  skills: { name: string }[];
  talks: { title: string }[];
  contact: {
    email: string;
    social: { email: { url: string } };
  };
  work: {
    company: string;
    title: string;
    location: string;
    description: string;
  }[];
  projects: {
    title: string;
    dates: string;
    description: string;
    technologies: string[];
  }[];
  education: { school: string; degree: string }[];
  hackathons: {
    title: string;
    dates: string;
    location: string;
    description: string;
  }[];
};

function mutableData(): MutableData {
  return DATA as unknown as MutableData;
}

export function extractLiveCopy(): LiveCopy {
  return {
    name: DATA.name,
    description: DATA.description,
    summary: DATA.summary,
    contactEmail: DATA.contact.email,
    sections: {
      about: { heading: DATA.sections.about.heading },
      projects: {
        label: DATA.sections.projects.label,
        heading: DATA.sections.projects.heading,
        text: DATA.sections.projects.text,
      },
      work: {
        heading: DATA.sections.work.heading,
        presentLabel: DATA.sections.work.presentLabel,
      },
      skills: { heading: DATA.sections.skills.heading },
      blog: {
        label: DATA.sections.blog.label,
        heading: DATA.sections.blog.heading,
        text: DATA.sections.blog.text,
      },
      talks: {
        label: DATA.sections.talks.label,
        heading: DATA.sections.talks.heading,
        text: DATA.sections.talks.text,
      },
      hackathons: {
        label: DATA.sections.hackathons.label,
        heading: DATA.sections.hackathons.heading,
        text: DATA.sections.hackathons.text,
      },
      education: { heading: DATA.sections.education.heading },
      contact: {
        label: DATA.sections.contact.label,
        heading: DATA.sections.contact.heading,
        text: DATA.sections.contact.text,
      },
    },
    skills: DATA.skills.map((skill) => skill.name),
    talks: DATA.talks.map((talk) => talk.title),
    work: DATA.work.map((job) => ({
      company: job.company,
      title: job.title,
      location: job.location,
      description: job.description,
    })),
    projects: DATA.projects.map((project) => ({
      title: project.title,
      dates: project.dates,
      description: project.description,
      technologies: [...project.technologies],
    })),
    education: DATA.education.map((item) => ({
      school: item.school,
      degree: item.degree,
    })),
    hackathons: DATA.hackathons.map((item) => ({
      title: item.title,
      dates: item.dates,
      location: item.location,
      description: item.description,
    })),
  };
}

export function applyLiveCopy(copy: LiveCopy) {
  const data = mutableData();
  data.name = copy.name;
  data.description = copy.description;
  data.summary = copy.summary;
  data.contact.email = copy.contactEmail;
  data.contact.social.email.url = `mailto:${copy.contactEmail}`;

  data.sections.about.heading = copy.sections.about.heading;
  data.sections.projects.label = copy.sections.projects.label;
  data.sections.projects.heading = copy.sections.projects.heading;
  data.sections.projects.text = copy.sections.projects.text;
  data.sections.work.heading = copy.sections.work.heading;
  data.sections.work.presentLabel = copy.sections.work.presentLabel;
  data.sections.skills.heading = copy.sections.skills.heading;
  data.sections.blog.label = copy.sections.blog.label;
  data.sections.blog.heading = copy.sections.blog.heading;
  data.sections.blog.text = copy.sections.blog.text;
  data.sections.talks.label = copy.sections.talks.label;
  data.sections.talks.heading = copy.sections.talks.heading;
  data.sections.talks.text = copy.sections.talks.text;
  data.sections.hackathons.label = copy.sections.hackathons.label;
  data.sections.hackathons.heading = copy.sections.hackathons.heading;
  data.sections.hackathons.text = copy.sections.hackathons.text;
  data.sections.education.heading = copy.sections.education.heading;
  data.sections.contact.label = copy.sections.contact.label;
  data.sections.contact.heading = copy.sections.contact.heading;
  data.sections.contact.text = copy.sections.contact.text;

  copy.skills.forEach((name, index) => {
    if (data.skills[index]) data.skills[index].name = name;
  });
  copy.talks.forEach((title, index) => {
    if (data.talks[index]) data.talks[index].title = title;
  });
  copy.work.forEach((job, index) => {
    if (!data.work[index]) return;
    data.work[index].company = job.company;
    data.work[index].title = job.title;
    data.work[index].location = job.location;
    data.work[index].description = job.description;
  });
  copy.projects.forEach((project, index) => {
    if (!data.projects[index]) return;
    data.projects[index].title = project.title;
    data.projects[index].dates = project.dates;
    data.projects[index].description = project.description;
    data.projects[index].technologies = [...project.technologies];
  });
  copy.education.forEach((item, index) => {
    if (!data.education[index]) return;
    data.education[index].school = item.school;
    data.education[index].degree = item.degree;
  });
  copy.hackathons.forEach((item, index) => {
    if (!data.hackathons[index]) return;
    data.hackathons[index].title = item.title;
    data.hackathons[index].dates = item.dates;
    data.hackathons[index].location = item.location;
    data.hackathons[index].description = item.description;
  });
}

export function isLivePreviewFrame() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("livePreview") === "1";
}
