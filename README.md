# 2027 Planner

A small, private website for two: meals for every day of 2027, Sunday prep, shopping lists, calendar, water, habits and health. Its own port, its own logins, no outside services.

## Install on Home Assistant OS

1. Settings → Add-ons (Apps) → store → three dots → **Repositories**, and paste this repository's address.
2. Install **2027 Planner** and start it.
3. Follow [the setup notes](planner/DOCS.md) for the first account, nginx and Samsung Health.

To release an update, raise `version` in `planner/config.yaml` and push. Home Assistant then offers it as an update.

## Install with Docker instead

`docker compose up -d --build`, then `docker compose logs planner` for the setup code.

## Good to know

- No dependencies to install or update: Node's built-in web server and SQLite.
- Recipes are in `planner/server/recipes.js`, shopping items in `items.js`, and the yearly plan in `plan.js`.
- Ingredients come from Lose Weight By Eating recipes. The methods are rewritten in short form, and web recipes link to the original.
- Tests: `cd planner && npm test`.
