# 2027 Planner

A small, private website for a household of two: meals for every day of 2027, Sunday meal prep, shopping lists, a calendar, water, habits and health tracking.

**It is a standalone website.** It has its own port (8127) and its own logins, and is reached through nginx. It is packaged as a Home Assistant add-on only so that it is easy to install, update and back up. It is deliberately not shown inside the Home Assistant interface: no ingress, no sidebar panel.

| | |
|---|---|
| Runs on | Raspberry Pi with Home Assistant OS (`aarch64`), or any `amd64` machine |
| Add-on slug | `planner_2027` |
| Port | `8127` (plain HTTP, nginx adds HTTPS) |
| Health check | `GET /health` returns `{"ok":true}`, no login needed |
| Data | One SQLite file, `/data/planner.db`, in the add-on's private storage |
| Built with | Node 24, no npm packages, no build step |
| Status | Version 1.2.0. Running on the owner's Pi behind Nginx Proxy Manager since 1.0.0. |

## Install on Home Assistant OS

This repository must be **public** for Home Assistant to install from it. If it is private, copy the `planner` folder into the Pi's local add-ons folder instead.

1. Open **Settings → Add-ons** (called **Apps** in newer versions) and go to the store.
2. Three-dot menu → **Repositories** → add `https://github.com/JayP777/27planner`.
3. Install **2027 Planner** and start it. The Pi builds the image itself, so the first install takes a few minutes.
4. Open the **Log** tab and copy the setup code. To choose your own, set `setup_code` under **Configuration** before the first start.
5. Open `http://<Pi address>:8127` and create the first account, which is the admin. **Do this before exposing the site through nginx.**
6. In the planner, open Settings (round button, top right) → **People** to add the second person.

Then follow [planner/DOCS.md](planner/DOCS.md) for **nginx** and **Samsung Health**.

### Update

Changes reach the Pi only when `version` in `planner/config.yaml` goes up:

1. Raise `version` and add a line to `planner/CHANGELOG.md`.
2. Push to `main`.
3. In the add-on store choose **Check for updates**, then update the add-on.

Accounts, plan changes and tracking are kept across updates.

### Without the add-on system

`docker compose up -d --build`, then `docker compose logs planner` for the setup code. Data goes into `./data`. For health data, set `HA_URL` and `HA_TOKEN` in a `.env` file, which is ignored by git.

## How it works

- **Meal plan.** `plan.js` generates the year once, on first start, and stores it in the database. After that the database is the truth, and people can swap meals in the site. Editing `plan.js` later does not change stored meals. Only "Restore original plan" for a week reads it again.
- **Weeks.** Prep is on Sunday, and the food covers Monday to the next Sunday. The first prep day is 3 January 2027 and the last is 26 December 2027.
- **Weekly pattern.** One breakfast, two lunches and two dinners. Week 1 and every 8th week after it use the household's own menu instead, with seven different dinners.
- **Storage.** Each recipe has a fridge life (`keep`, in days). Later portions are marked for the freezer if the recipe freezes, otherwise "Make fresh". The Today page says what to move to the fridge the night before.
- **Meal prep or make on the day.** A recipe counts as meal prep if it keeps for 3 days or more, freezes, or is shelf-stable. `recipes.js` works this out from `keep`, `frz` and `shelf`.
- **Variants.** Recipes such as the muffins are grouped by the `VARIANTS` table in `recipes.js`. Each variant keeps its own id because planned meals are stored by id, so never rename or remove an id.
- **Servings.** Every meal is scaled to 2 servings. That can be changed for the household in Settings, or per recipe.
- **Shopping.** The list is worked out in the browser from the week's meals, so it is always up to date. Only the ticks and extra items are stored.
- **Shared or private.** Meals, prep, shopping and shared events are common to everyone. Water, weight, steps, sleep, habits, notes and private events belong to one person.
- **Health data.** Samsung Health → Health Connect → Home Assistant phone app → sensors → planner. It reads the linked sensors every 15 minutes. Typed-in values are never overwritten.

## Files

```
repository.yaml            tells Home Assistant this is an add-on repository
docker-compose.yml         alternative to the add-on
planner/
  config.yaml              add-on settings: version, port, permissions
  Dockerfile
  DOCS.md                  nginx, Samsung Health and first-start notes
  server/server.js         web server, logins, database, API, Home Assistant sync
  server/recipes.js        recipes (the format is explained at the top)
  server/items.js          shopping items, aisles and unit conversions
  server/plan.js           yearly plan generator
  public/                  the website: index.html, app.js, style.css
  test/api.test.js         tests
```

## Notes for an AI agent working on the Home Assistant side

**What this is:** an independent web app that happens to run as an add-on. It creates no Home Assistant entities, services, dashboards or automations.

**Checking on it**
- Working: the add-on is started, its log says `Planner on port 8127, Home Assistant connected`, and `http://<Pi address>:8127/health` answers `{"ok":true}`.
- The Supervisor watchdog uses the same `/health` address.
- `First run` and a setup code in the log mean no account exists yet. Unless `setup_code` is set, the code changes on every restart until the first account is created.
- `health sync ...` lines in the log mean a linked sensor could not be read, usually because it was renamed or removed.

**You can help with**
- Installing, updating, restarting and reading the log.
- The nginx proxy to port 8127, including `X-Forwarded-For` and `X-Forwarded-Proto` as shown in [DOCS.md](planner/DOCS.md).
- Turning on the companion app's Health Connect sensors for daily steps, weight, sleep duration and heart rate. Each person then links their own sensors in the planner's Settings.

**Please do not**
- Add ingress, a sidebar panel or an iframe. The owner wants it separate.
- Forward port 8127 on the router. Only nginx should face the internet.
- Edit `planner.db` while the add-on runs, or uninstall the add-on without a backup. Uninstalling can delete all data.
- Commit databases, tokens, setup codes, passwords or the owner's PDFs.
- Put the setup code or passwords in chat, automations or notifications.

**Permission to know about:** `homeassistant_api: true` gives the add-on access to Home Assistant's API. The code only reads sensor states. Without it everything except the health sync still works.

**Changing the code:** work in this repository, not inside the running container, because updates replace the container. Run the tests, raise `version`, then push. Tests need Node 22.13 or newer:

```
cd planner
npm test
```

## Troubleshooting

| Problem | Try this |
|---|---|
| The repository will not add, or the add-on is missing | Check that the repository is public, then **Check for updates** in the store |
| The install fails while building | Read the Supervisor log. The Pi needs internet access to download `node:24-alpine` |
| The add-on will not start because of the port | Something else uses 8127. Change the host port under **Network**, and in nginx |
| "Too many tries" when signing in | Wait 15 minutes, or restart the add-on |
| nginx shows 502 Bad Gateway | Set the proxy host's Scheme to `http`, not `https`, and use the Pi's IP address with port 8127 |
| An update is installed but phones show the old site | Fixed in 1.1.1. Turning off **Cache Assets** on the nginx proxy host is still a good idea |
| Everyone gets blocked together | nginx is not sending `X-Forwarded-For` |
| Someone forgot their password | The admin resets it in Settings → People. There is no reset for the admin's own password, so keep it safe |
| No health sensors found | Turn them on in the Home Assistant phone app, then press **Find my sensors** again |
| An update does not appear | `version` in `planner/config.yaml` was not raised |

## Recipes

Ingredients come from [Lose Weight By Eating](https://loseweightbyeating.com/) recipes. The methods are rewritten in short form, and recipes taken from the website link to the original. This is for personal use.
