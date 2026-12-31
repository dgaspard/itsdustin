<div align="center">

# Starfolio

**A modern, minimal Astro portfolio template** - built with Astro v6, React, Tailwind CSS v4, shadcn/ui, and MDX. Edit three files, deploy anywhere.

[![Astro](https://img.shields.io/badge/Astro-v6-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)](https://ui.shadcn.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[**Live site**](https://red-meadow-0ec069810.8.azurestaticapps.net) · [**Architecture diagrams**](ARCHITECTURE.md) · [Report Bug](https://github.com/webrating/starfolio/issues) · [Request Feature](https://github.com/webrating/starfolio/issues)

![Starfolio preview](./public/starfolio-preview.png)

</div>

## Why Starfolio?

A developer portfolio template that doesn't make you hunt through twenty component files to change your name. Your entire portfolio - bio, work history, projects, skills, hackathons, social links - lives in a single typed data file. The components read from it. You never touch them.

**TL;DR: Edit three config files, deploy in minutes**

## Features

- **Astro v6** - static-first, ships zero JS by default
- **Three-file customization** - edit your data, config, and posts; never touch components
- **Homepage customization** - show/hide sections, control all of the homepage content, + lots more
- **Tailwind CSS v4 + shadcn/ui** - modern, accessible UI primitives
- **Light & dark mode** - automatic system detection, theme variables in one place
- **MDX blog** - full MDX with components, syntax highlighting, code blocks
- **SEO-ready** - meta tags, Open Graph images, sitemap, robots.txt
- **Type-safe** - TypeScript throughout, including your resume data
- **Variable fonts** - swap fonts in seconds via Fontsource
- **Responsive design** - mobile-first, looks great everywhere
- **Azure Static Web Apps** - static pages with moderated comments in Azure Functions

## Three files, one portfolio

| File | Controls |
| --- | --- |
| `src/data/resume.tsx` | Your name, bio, work, education, projects, skills, hackathons, social links |
| `src/data/config.ts` | Site URL, SEO, theme colors, font size |
| `src/content/blog/*.mdx` | Blog posts |

## Stack

- [Astro v6](https://astro.build) - static site generator
- [React](https://react.dev) - interactive islands
- [Tailwind CSS v4](https://tailwindcss.com) - styling
- [shadcn/ui](https://ui.shadcn.com) - UI components
- [Azure Static Web Apps](https://azure.microsoft.com/products/app-service/static) - hosting
- [pnpm](https://pnpm.io) - package manager

## Quick start

**Prerequisites:** Node.js >= 22.18.0, pnpm

```bash
git clone https://github.com/dgaspard/itsdustin
cd itsdustin
pnpm install
pnpm dev
```

Open <http://localhost:4321>.

## Tests

Cucumber scenarios in `features/` check that every homepage section and blog post renders and that links work. They check structure only, so you can edit wording freely. New posts in `src/content/blog/` are picked up automatically. If you add or disable a homepage section, update the list in `features/homepage.feature`.

```bash
pnpm exec playwright install chromium   # once
pnpm test         # API unit tests, rendering, internal links, deployment checks
pnpm test:links   # external links, needs internet access
```

Both commands build the site and serve it locally with an in-memory comments API. Reports are written to `test-results/`. To check the live site, set `BASE_URL` and `DEPLOY_ENV`:

```bash
BASE_URL=$(gh variable get SITE_URL -R dgaspard/itsdustin) DEPLOY_ENV=production \
  EXPECTED_COMMIT=$(git rev-parse origin/master) pnpm exec cucumber-js
```

## Customizing your portfolio

### 1. Personal info - `src/data/resume.tsx`

Edit the `DATA` object:

```ts
export const DATA = {
  name: "Your Name",
  initials: "YN",
  location: "Your City",
  description: "One-line bio shown in meta and hero",
  summary: "Longer about section, supports markdown links",
  avatarUrl: "/me.png",        // place image in public/
  ogImage: "/og_image.png",    // OG image for social sharing
  skills: [...],
  navbar: [...],
  contact: { email, social },
  work: [...],
  education: [...],
  projects: [...],
  hackathons: [...],
}
```

Replace the placeholder logos in `public/` with your own.

### 2. Site settings - `src/data/config.ts`

```ts
export const CONFIG = {
  site: {
    url: process.env.SITE_URL,     // set by the SITE_URL GitHub variable in CI
    locale: "en_US",
    twitterHandle: "@yourhandle",
  },
  seo: {
    titleTemplate: "%s | %n",      // %s = page title, %n = your name
    twitterCard: "summary_large_image",
    robots: "index, follow",
  },
  typography: {
    baseFontSize: 100,             // 100 = default, 110 = 10% larger
  },
  theme: {
    radius: "0.625rem",
    light: { background, primary, ... },
    dark:  { background, primary, ... },
  },
}
```

**Changing theme colors:** grab any theme from [ui.shadcn.com/themes](https://ui.shadcn.com/themes) or [tweakcn.com](https://tweakcn.com), copy the CSS variables, and paste them into the `light` / `dark` blocks (strip the `--` prefix, camelCase the property names e.g. `card-foreground` → `cardForeground`).

**Changing font size:** set `baseFontSize` to a percentage - `115` = 15% larger across all text, headings, and links at once.

### 3. Blog posts - `src/content/blog/`

Create a `.mdx` file with this frontmatter:

```mdx
---
title: "Your Post Title"
publishedAt: "2025-01-01"
summary: "One-line description shown in the post list."
image: "https://..."   # optional cover image
series: "ai-security"  # optional, lists the post at /ai-security
seriesOrder: 1         # optional position within the series
timing: "About a 10-minute read."  # optional, shown under the byline
---

Your content here. Full MDX - components, code blocks, everything.
```

Blog posts pick up glossary terms from `src/data/glossary.ts`. Matching words, and matching inline code such as `Map`, keep their normal look and show a definition on hover. Add a term there once and every post uses it.


## Changing fonts

1. Find a variable font at [fontsource.org](https://fontsource.org) (filter by Variable)
2. Install it: `pnpm add @fontsource-variable/<font-name>`
3. In `src/styles/global.css`, swap the `@import` and `--font-sans` value:

```css
@import "@fontsource-variable/inter";
--font-sans: 'Inter Variable', sans-serif;
```

You need both a sans and a mono font. The mono font (`--font-mono`) is used for code blocks. Not every sans font has a matching mono - common pairings:

| Sans | Mono |
| --- | --- |
| `geist` | `geist-mono` |
| `inter` | `jetbrains-mono` |
| `plus-jakarta-sans` | `fira-code` |

## Commands

| Command | Action |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start dev server at `localhost:4321` |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build locally |

## Architecture

[ARCHITECTURE.md](ARCHITECTURE.md) has diagrams for the [solution architecture](ARCHITECTURE.md#solution-architecture), [comment moderation](ARCHITECTURE.md#comment-moderation-flow), [Azure infrastructure](ARCHITECTURE.md#infrastructure), [delivery pipeline](ARCHITECTURE.md#delivery-pipeline), and [local development](ARCHITECTURE.md#local-development).

## Deployment

The site runs on Azure Static Web Apps (Free) in the `rg-itsdustin` resource group. Pages are static. Comments go through Azure Functions in `api/` and are stored in Azure Table Storage (single-copy LRS, no backups).

Every push to `master` runs `.github/workflows/deploy.yml`:

1. Build once and run the full test suite locally.
2. Deploy that build to the `staging` environment and test it there, including submitting a comment.
3. Deploy the same build to production and test it again.
4. If the production tests fail, redeploy the last good build and fail the run.

GitHub signs in to Azure with OIDC from the `production` environment, which only `master` can use. External links are checked weekly by `.github/workflows/links.yml`.

### One-time setup

```bash
az login && gh auth login
infra/setup.sh you@example.com   # address for the $5 monthly budget alert
```

Then grant yourself access to moderation and open the link it prints:

```bash
az staticwebapp users invite -g rg-itsdustin -n itsdustin \
  --authentication-provider GitHub --user-details dgaspard --roles admin \
  --domain "$(gh variable get SITE_URL -R dgaspard/itsdustin | sed 's#https://##')" --invitation-expiration-in-hours 24
```

### Moderating comments

New comments stay hidden until you approve them at `/comments`. There are no email alerts, so check it now and then. Locally, `pnpm dev` keeps comments in memory and lets you into `/comments` without signing in.

### Rolling back

Rerun the pipeline for an earlier commit, or revert the bad commit and push:

```bash
gh workflow run deploy.yml -R dgaspard/itsdustin --ref master -f ref=<full commit sha>
```

### Rotating secrets

The API reads storage with a token limited to its own table. Tokens last one year. Rotate them before they expire, or right away if one leaks:

```bash
infra/secrets.sh production
infra/secrets.sh staging
```

To revoke leaked tokens immediately, regenerate the storage key first, then run both commands:

```bash
az storage account keys renew -g rg-itsdustin --key primary \
  -n "$(az storage account list -g rg-itsdustin --query '[0].name' -o tsv)"
```

### Adding a custom domain

1. In the Azure portal, open the `itsdustin` Static Web App, choose **Custom domains**, and add the DNS records it asks for.
2. Run `gh variable set SITE_URL -R dgaspard/itsdustin -b https://your-domain.com`.
3. Run `gh workflow run deploy.yml -R dgaspard/itsdustin --ref master` to rebuild with the new address.

## Project structure

```
src/
├── content/blog/     # MDX blog posts
├── data/
│   ├── resume.tsx    # Your personal data
│   └── config.ts     # Site settings & theme
├── components/       # UI components (no need to edit)
├── layouts/
│   └── Layout.astro  # HTML shell, reads from config.ts
├── pages/
│   ├── index.astro
│   └── blog/
└── styles/
    └── global.css    # Font imports & Tailwind base
public/               # Static assets (images, favicon)
```

## Contributing

Issues and PRs welcome. If you build something with Starfolio, open an issue with a link - happy to feature it in a "Built with Starfolio" section.

## Show your support

If this template saved you time, please **star the repo** - it helps others find it.

## Credits

- [dillionverma/portfolio](https://github.com/dillionverma/portfolio) - the original, and AMAZING, Next.js portfolio this template is inspired by
- [Astro](https://astro.build), [shadcn/ui](https://ui.shadcn.com), [Tailwind CSS](https://tailwindcss.com)

## License

[MIT](LICENSE) - free for personal and commercial use.

---

<div align="center">

**Keywords:** astro portfolio template · astro portfolio theme · astro starter · personal website template · developer portfolio · resume website · astro shadcn template · tailwind portfolio · mdx blog template

</div>
