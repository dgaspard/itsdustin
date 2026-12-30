export const CONFIG = {
  // ---------------------------------------------------------------------------
  // Site Settings
  // ---------------------------------------------------------------------------
  site: {
    // Set SITE_URL at build time to the public address of the site.
    url: (process.env.SITE_URL || "http://localhost:4321").replace(/\/$/, ""),
    locale: "en_US",
    twitterHandle: "@dustingaspard",
  },

  // ---------------------------------------------------------------------------
  // SEO Settings
  // ---------------------------------------------------------------------------
  seo: {
    titleTemplate: "%s | %n", // %s = page title, %n = DATA.name
    twitterCard: "summary_large_image" as const,
    robots: "index, follow",
  },

  // ---------------------------------------------------------------------------
  // Typography
  // ---------------------------------------------------------------------------
  typography: {
    // Base font size as a percentage. 100 = browser default (16px).
    // 110 = 10% larger or 90 = 10% smaller, across all text, headings, and links simultaneously.
    baseFontSize: 112,
  },

  // ---------------------------------------------------------------------------
  // Blog Settings
  // ---------------------------------------------------------------------------
  blog: {
    postsPerPage: 10,
  },

  // ---------------------------------------------------------------------------
  // Font Settings
  // See https://fontsource.org/?variable=true for fonts that can be installed via package registry
  // To change fonts:
  // 1. pnpm install @fontsource-variable/<font-name> (for example 'pnpm add @fontsource-variable/inter'). Install BOTH the sans and mono fonts.
  // 2. Edit src/styles/global.css - swap the @import and --font-sans and --font-mono values
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Design Settings
  // CartoonDustin-forward palette: near-ink backgrounds, coral sweater reds,
  // peach skin highlights — playful without the generic purple/cream tropes.
  // ---------------------------------------------------------------------------

  theme: {
    radius: "1rem",

    light: {
      background: "oklch(0.97 0.018 70)",
      foreground: "oklch(0.22 0.03 35)",
      card: "oklch(0.99 0.01 70)",
      cardForeground: "oklch(0.22 0.03 35)",
      popover: "oklch(0.99 0.01 70)",
      popoverForeground: "oklch(0.22 0.03 35)",
      primary: "oklch(0.52 0.18 35)",
      primaryForeground: "oklch(0.99 0.01 80)",
      secondary: "oklch(0.93 0.035 55)",
      secondaryForeground: "oklch(0.28 0.04 35)",
      muted: "oklch(0.94 0.02 60)",
      mutedForeground: "oklch(0.48 0.03 40)",
      accent: "oklch(0.90 0.05 45)",
      accentForeground: "oklch(0.28 0.05 35)",
      destructive: "oklch(0.55 0.22 25)",
      border: "oklch(0.88 0.025 55)",
      input: "oklch(0.88 0.025 55)",
      ring: "oklch(0.58 0.16 35)",
    },

    dark: {
      background: "oklch(0.16 0.015 40)",
      foreground: "oklch(0.96 0.02 80)",
      card: "oklch(0.21 0.02 40)",
      cardForeground: "oklch(0.96 0.02 80)",
      popover: "oklch(0.21 0.02 40)",
      popoverForeground: "oklch(0.96 0.02 80)",
      primary: "oklch(0.68 0.17 38)",
      primaryForeground: "oklch(0.16 0.02 40)",
      secondary: "oklch(0.28 0.03 40)",
      secondaryForeground: "oklch(0.96 0.02 80)",
      muted: "oklch(0.28 0.025 40)",
      mutedForeground: "oklch(0.74 0.03 60)",
      accent: "oklch(0.32 0.05 35)",
      accentForeground: "oklch(0.96 0.03 70)",
      destructive: "oklch(0.65 0.2 25)",
      border: "oklch(1 0 0 / 12%)",
      input: "oklch(1 0 0 / 16%)",
      ring: "oklch(0.62 0.14 38)",
    },
  },

} as const;
