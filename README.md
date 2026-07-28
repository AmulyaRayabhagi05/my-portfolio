# My Portfolio

This is my personal portfolio website. It is designed to showcase my projects, experience, writing, resume, skills, and contact details in a fast, modern, responsive site.

## What It Includes

- A landing page with a hero section and navigation
- Dedicated sections for experience, projects, skills, writing, resume, and contact
- Reusable UI primitives for building consistent sections and interactions
- Motion-based animations and polished UI states

## Tech Stack

### Core

- React 19
- TypeScript
- Vite
- TanStack Start
- TanStack Router

### Styling and UI

- Tailwind CSS 4
- Radix UI primitives
- `class-variance-authority`
- `clsx`
- `tailwind-merge`
- `tw-animate-css`

### Forms, Data, and Content

- React Hook Form
- Zod
- `@hookform/resolvers`
- TanStack React Query
- `react-markdown`
- `remark-math`
- `rehype-katex`
- `katex`

### Animation and Visuals

- Motion
- Lucide React icons
- Recharts
- Embla Carousel

### Tooling

- Bun
- ESLint
- Prettier
- TanStack router plugin

## Getting Started

### Prerequisites

Make sure you have [Bun](https://bun.sh/) installed.

### Install dependencies

```bash
bun install
```

### Run the development server

```bash
bun run dev
```

This starts the site locally with Vite dev mode and fast refresh.

### Build for production

```bash
bun run build
```

This creates the production-ready build output.

### Preview the production build

```bash
bun run preview
```

This serves the production build locally so you can verify the final output before deploying.

## Available Scripts

- `bun run dev` - start the local development server
- `bun run build` - create a production build
- `bun run build:pages` - build browser output with Vinxi
- `bun run build:dev` - build using development mode
- `bun run preview` - preview the production build locally
- `bun run lint` - run ESLint across the project
- `bun run format` - format the codebase with Prettier

## Project Structure

- `src/components/portfolio` contains the portfolio sections such as hero, projects, skills, writing, resume, contact, and footer
- `src/components/ui` contains shared UI building blocks
- `src/lib` contains shared utilities, portfolio data, and supporting helpers
- `src/routes` contains the TanStack Router routes for the app

## Notes

This project is set up as a modern portfolio app with a strong focus on performance, reusable components, and clean presentation.
