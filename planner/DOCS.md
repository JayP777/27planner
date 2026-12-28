# 2027 Planner

A website of its own, on port 8127, with its own logins. It does not appear inside Home Assistant. The add-on system only installs it, starts it and backs it up.

## First start

1. Start the add-on and open its **Log** tab. It shows a setup code.
   You can choose your own code under **Configuration** before starting instead.
2. Open `http://<your Pi's address>:8127` and create the first account with that code. Do this before you open it to the internet.
3. Go to the round button at the top right, then **People**, and add your partner.

## nginx

Give the planner its own subdomain, with HTTPS.

**Nginx Proxy Manager:** add a proxy host with your subdomain, scheme `http`, the Pi's address and port `8127`. Leave **Cache Assets** off. On the SSL tab choose a certificate and turn on **Force SSL**.

**Plain nginx:**

```nginx
server {
    listen 443 ssl;
    server_name planner.example.com;
    ssl_certificate     /path/fullchain.pem;
    ssl_certificate_key /path/privkey.pem;

    location / {
        proxy_pass http://PI_ADDRESS:8127;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Keep both `X-Forwarded` lines. They mark the login cookie as HTTPS-only and let the planner block password guessing per visitor. Forward only nginx's port on your router, not 8127.

On a phone, open the site and choose **Add to Home screen**.

## Samsung Health

Samsung has no web service to read from, so the numbers travel like this: Samsung Health → Health Connect → Home Assistant app → planner.

On each phone:

1. In Samsung Health, open Settings, then Health Connect, and allow it to share steps, weight, sleep and heart rate. On Android 13 or older, install Health Connect first.
2. In the Home Assistant app, open Settings, Companion app, Manage sensors, and turn on the Health Connect sensors for daily steps, weight, sleep duration and heart rate.
3. In the planner, open Settings, press **Find my sensors**, pick your own from each list, then **Save and sync**.

It refreshes every 15 minutes. A number you type in yourself is never overwritten.

To make this work the add-on is allowed to use Home Assistant's API, which is a powerful permission. The planner only reads sensor states. If you do not want it, remove the `homeassistant_api` line from `config.yaml`; everything else still works.

## Your data

Everything is in one database in the add-on's private storage, so Home Assistant backups include it. Uninstalling the add-on can delete it, so make a backup first.

Forgot a password? The first account can reset other people's under Settings.
