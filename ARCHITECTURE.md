# Architecture

How the site is built, hosted on Azure, and deployed. See the [README](README.md#deployment) for operating instructions.

## Solution architecture

Pages are built ahead of time and served as static files. The only server code is the comments API.

```mermaid
flowchart TB
  visitor(["Visitor"])
  owner(["Site owner"])
  github(["GitHub sign-in"])

  subgraph site["Static site built with Astro"]
    home["Homepage<br/>React, rendered in the browser"]
    blog["Blog list and post pages"]
    form["CommentSection<br/>React island"]
    mod["CommentModeration at /comments<br/>React island"]
  end

  subgraph api["Comments API in api/src"]
    routes["index.ts<br/>HTTP routes and settings"]
    app["app.ts<br/>validation, honeypot, rate limit,<br/>moderation, admin role check"]
    captcha["captcha.ts<br/>signed, single-use challenges"]
    store["store.ts<br/>Table Storage client"]
  end

  db[("Comments and rate limits")]

  visitor --> home
  visitor --> blog
  blog --> form
  owner --> github
  github -->|"admin role"| mod
  form -->|"/api/captcha<br/>/api/comments"| routes
  mod -->|"/api/moderation"| routes
  routes --> app
  app --> captcha
  app --> store --> db
```

### Build

```mermaid
flowchart LR
  data["Resume and settings<br/>src/data"] --> astro["Astro static build"]
  posts["MDX posts<br/>src/content/blog"] --> astro
  posts --> bundle["build-api.mjs"]
  astro --> postbuild["postbuild.mjs<br/>adds version.json<br/>and script hashes"] --> dist["dist/<br/>static site"]
  bundle --> apidist["api/dist<br/>bundled API with<br/>valid post slugs"]
```

## Comment moderation flow

```mermaid
sequenceDiagram
  actor V as Visitor
  participant API as Comments API
  participant DB as Table Storage
  actor O as Site owner

  V->>API: GET /api/captcha
  API-->>V: Challenge and signed token
  V->>API: POST /api/comments
  API->>API: Validate input and captcha
  API->>DB: Claim rate limit slot and captcha token
  API->>DB: Save comment as pending
  API-->>V: 202 awaiting approval

  O->>API: GET /api/moderation (admin role)
  API->>DB: Read all comments
  API-->>O: Pending and published comments

  alt Approve
    O->>API: POST /api/moderation/{id}/approve
    API->>DB: Mark approved
    V->>API: GET /api/comments?slug=...
    API->>DB: Read approved comments
    API-->>V: Comments without email addresses
  else Delete
    O->>API: DELETE /api/moderation/{id}
    API->>DB: Delete comment
  end
```

## Infrastructure

Everything runs in one resource group in Central US, defined in [`infra/main.bicep`](infra/main.bicep). Storage keeps a single local copy, with no backups or disaster recovery.

```mermaid
flowchart TB
  users(["Visitors and site owner"])
  idp(["GitHub OAuth"])

  subgraph rg["Resource group rg-itsdustin, Central US"]
    subgraph swa["Static Web App itsdustin, Free tier"]
      subgraph prod["Production"]
        pstatic["Static content"]
        pfn["Managed Functions<br/>Node 22"]
      end
      subgraph stage["Staging preview"]
        sstatic["Static content"]
        sfn["Managed Functions<br/>Node 22"]
      end
    end
    subgraph storage["StorageV2, Standard LRS"]
      ptable[("commentsproduction")]
      stable[("commentsstaging")]
    end
  end

  users -->|"HTTPS"| pstatic
  swa -.-|"sign-in"| idp
  pstatic -->|"/api/*"| pfn
  sstatic -->|"/api/*"| sfn
  pfn -->|"table-scoped SAS"| ptable
  sfn -->|"table-scoped SAS"| stable
```

- The resource group belongs to "Azure subscription Basic" and has a $5 monthly budget alert.
- Each environment keeps its own SAS token and captcha secret in encrypted app settings. The staging token cannot reach the production table.
- Storage requires HTTPS and TLS 1.2 and blocks public blob access.
- GitHub OAuth signs the owner in for `/comments` and `/api/moderation`.

### Deployment access

```mermaid
flowchart TB
  actions["GitHub Actions<br/>production environment, master only"]
  admin(["Owner's machine"])
  subgraph rg["Resource group rg-itsdustin"]
    identity["Managed identity<br/>itsdustin-github-deploy"]
    role["Custom role on the Static Web App<br/>read site, list deployment secrets"]
    swa["Static Web App itsdustin"]
  end
  actions -->|"OIDC federation"| identity --> role -->|"fetch deployment token"| swa
  admin -.->|"infra/setup.sh applies Bicep"| rg
  admin -.->|"infra/secrets.sh rotates secrets"| swa
```

[`public/staticwebapp.config.json`](public/staticwebapp.config.json) sets the security headers, the 404 page, and the `admin` role required for `/comments` and `/api/moderation`.

## Delivery pipeline

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs one deployment at a time.

```mermaid
flowchart TB
  push(["Push to master or manual run"])

  subgraph buildjob["Build job, no Azure access"]
    unit["Type check and API unit tests"]
    local["Build site and run Cucumber locally"]
    pack["Build API and upload release artifact"]
  end

  subgraph deployjob["Deploy job, production environment"]
    prev["Fetch last-good artifact"]
    ds["Deploy to staging"]
    ts{"Staging tests pass?"}
    dp["Deploy same build to production"]
    tp{"Production tests pass?"}
    keep["Save build as last-good"]
    rb["Redeploy last-good build"]
  end
  fail(["Run fails"])

  push --> unit --> local --> pack --> prev --> ds --> ts
  ts -->|"yes"| dp --> tp
  ts -->|"no"| fail
  tp -->|"yes"| keep
  tp -->|"no"| rb --> fail
```

Two other workflows run without Azure access:

- `test.yml` runs the local suite for pull requests.
- `links.yml` checks external links on the live site every week.

## Local development

```mermaid
flowchart LR
  dev(["Developer"])
  subgraph astrodev["pnpm dev"]
    vite["Astro dev server"]
    edit["/edit live copy editor<br/>dev only"]
    localapi["scripts/local-api.mjs"]
    mem[("In-memory store")]
    vite --> edit
    vite -->|"/api/*"| localapi --> mem
  end
  dev --> vite
  edit -->|"writes"| files["src/data/resume.tsx and blog posts"]
```

`pnpm test` uses [`scripts/serve.mjs`](scripts/serve.mjs), which serves the built site with the same headers and the same in-memory API.
