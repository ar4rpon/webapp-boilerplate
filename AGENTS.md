Use the Node.js and pnpm versions in mise.toml. Run pnpm dev:setup after a fresh install.
Use fate for browser business data, Valibot for mutation inputs and queue payloads, and Drizzle for persistence. Export browser-facing types from src/fate/types.ts.
Read the relevant guides in node_modules/react-fate/docs before changing queries or views.
Run pnpm check before pushing. It verifies the working tree in a temporary project with a fresh local D1 database.
