# Nikunj Prajapati

![I build software for the moments when ordinary software breaks](public/og.png)

My portfolio: lead software engineer for iOS and AI. Live at [prajapati-nikunj.github.io](https://prajapati-nikunj.github.io).

## Run it

Needs Node.js 24.

```bash
npm install
npm run dev          # local site
npm run build        # production build in dist/
npm run share-files  # rebuild the résumé PDF, link-preview image and icons (needs Google Chrome)
```

## Change it

| What | Where |
| --- | --- |
| Text, jobs, skills, projects, stories | `src/data/portfolio.ts` |
| Colours, gradients, fonts, sizes, radii, shadows | `src/styles/tokens.css` |
| The list of colour themes | `src/config/palettes.ts` |
| Menu items | `src/config/site.ts` |
| Festival days and greetings | `src/config/festivals.ts` |

After changing `portfolio.ts`, run `npm run share-files` so the résumé matches the site. Years of experience and the copyright year update on their own.

Festivals appear by themselves on the days they are celebrated. To look at one on any other day, add it to the address: `/?festival=diwali` (or `christmas`, `newyear`, `uttarayan`, `holi`, `navratri`).

## How it is built

React, TypeScript, Vite, Tailwind CSS and Framer Motion.

```
src/
  components/ui/        small shared parts: button, tag, section, phone frame
  components/projects/  the projects section
  components/           one file per page section
  config/               themes, menu, Firebase
  data/                 all content
  lib/                  sound, made in the browser
  hooks/                theme, active section, canvas
  styles/               design tokens and base styles
```

## Publishing

A push to `main` builds the site and publishes it with GitHub Actions. The visitor counter and analytics need the `VITE_FIREBASE_*` and `VITE_GA_MEASUREMENT_ID` repository secrets.

## Contact

[LinkedIn](https://www.linkedin.com/in/nikunjprajapati/) or [GitHub](https://github.com/prajapati-nikunj)
