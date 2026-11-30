# StrataIQ — Cursor handoff

Source: published version 8, commit f7c556e7f2083063a0ec86d8c12435e01c6c5bda.
Exported 18 November 2026. Application source is unchanged.

## Start locally
Install a current supported Node.js LTS release. Open this folder in Cursor.
Run `npm ci`, then `npm run dev`. Open the local URL printed in the terminal.
Run `npm run build` to verify the production build.

## Stack and entry points
React 19, Vite 6, JavaScript, CSS, Leaflet and lucide-react.
- src.jsx: application entry, navigation and workflow
- data.js, stage-detail.jsx: mining stages
- regional-data.js, regional.jsx: jurisdiction requirements and documents
- atlas.jsx, atlas.css: mineral atlas
- services-data.js, services.jsx: permit routes and opportunity leads
- sources.jsx, intelligence.jsx: data and imagery
- explorer.jsx: mineral/location profiles
- EXPANSION_ROADMAP.md: existing expansion backlog

There is no backend or verified live mining-title feed in this export.
Saved selections and preparation state use browser-local storage.
The map uses approximate regional anchors, not verified deposit boundaries.
Published resource estimates and historical records require their original source/date context.
Unknown areas must never be described as available for lease.

## Product direction
StrataIQ helps businesses investigate mining opportunities in Pakistan, understand the process and assess evidence. Cover Punjab, Sindh, KP, Balochistan, GB, AJK and explicitly identified ICT gaps. AI is deferred.
The agreed future direction is map-led discovery linked to the existing contextual mining workflow; it is not fully implemented in this version.
Keep mineral occurrences, quantities, mineral rights and land ownership distinct.
Use source links, observation/report dates, classification, units, attribution and missing-data states.

## First Cursor task
Read the source and this handoff before editing. Preserve the existing app and design.
1. Identify the actual structure, navigation, data modules and local-storage behavior.
2. Run npm ci and npm run build. Fix only errors that prevent setup/build; explain any required dependency change.
3. Start the development server and report its local URL.
4. Report which features work, which are static/manual data, and which are missing or unverified. Do not invent APIs, coordinates, licence status or quantities.
5. Inspect ignore rules before GitHub upload: exclude node_modules, dist, local environment/secrets and editor/system files. Preserve package-lock.json.
6. Report changed files, commands/results and outstanding issues, then stop. Do not redesign, refactor broadly, add AI, create a backend, publish or deploy.

## GitHub
This ZIP intentionally excludes Git metadata and the ChatGPT-specific hosting identity.
After local verification, create a new private GitHub repository named strataiq and push this folder using your own GitHub sign-in. Never paste access tokens into prompts.
The original hosted site remains separate; editing this local copy does not update it automatically.