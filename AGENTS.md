# Portfolio Engineering Guidance

## Project direction
- This is a professional portfolio for a .NET Software Engineer focused on enterprise applications.
- Preserve verified career history, project details, links, and existing functionality. Never invent metrics, dates, credentials, responsibilities, or achievements.
- Keep private residential details and personal phone numbers out of the public site.
- Preserve the established visual direction: technical, professional developer-classic; balanced content density; graphite and warm-white surfaces; dark petrol accents.
- Design tokens: petrol `#164E4A`, light petrol `#6FA9A1`, graphite `#111827`, deep graphite `#172033`, warm white `#F5F6F8`, muted slate `#667085`.
- Typography: Sora for display headings, Manrope for body text, JetBrains Mono for technical labels.

## Frontend architecture
- Use semantic HTML, Tailwind CSS v4, Vite, and vanilla JavaScript.
- Do not introduce React, Vue, or another runtime framework without a clear requirement.
- Prefer CSS-first Tailwind v4 configuration using `@theme`, `@source`, and `@utility` where appropriate.
- Use complete, statically detectable Tailwind class names. Do not construct utility names dynamically.
- Use mobile-first responsive styling and accessible keyboard/focus states.
- Keep custom CSS for genuinely reusable patterns, complex effects, and third-party integration—not as a second competing styling system.
- Do not use Tailwind's Play CDN in production.
- Enable Preflight only after legacy Bootstrap styles have been removed and the page has been migrated.

## Migration and quality
- Migrate in small, reviewable stages. Keep the current homepage working until the Tailwind replacement is validated.
- Preserve existing content and working navigation, project screenshots, downloads, metadata, and external links.
- Remove legacy dependencies only after confirming they are no longer used.
- Run unit tests, production build, and cross-browser Playwright tests after relevant changes.
- Check mobile widths, keyboard navigation, reduced motion, accessibility, broken assets, and browser console errors.
- Do not claim tests passed unless the actual test run confirms it.

## Tailwind AI reference
Use the community Tailwind CSS v4 Agent Skills as the implementation reference:
https://github.com/huxy2023/tailwindcss-skills
Start with `skills/tailwindcss/SKILL.md`, then load the relevant specialized skill for installation, themes, responsive design, source detection, Preflight, and utilities. The official documentation at https://tailwindcss.com/docs remains authoritative when details may have changed.
