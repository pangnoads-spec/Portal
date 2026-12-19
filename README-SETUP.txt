DMPLAY PORTAL — CLOUDFLARE PAGES DEPLOYMENT

This package contains a static landing page plus Cloudflare Pages Functions.

FEATURES
- Responsive DMPLAY black / red / gold landing page
- Admin login and signed, HttpOnly session cookie (8-hour expiry)
- Editable brand text, headline, registration URL, buttons, colors and custom CSS
- Publish settings to Cloudflare KV; the public landing page fetches the latest saved settings
- Upload and replace the logo in Cloudflare R2
- Change the admin password from inside the admin dashboard

1. GITHUB FILE STRUCTURE
Put index.html at the repository root and the API files under functions/api/:

Portal/
├── index.html
├── README-SETUP.txt
└── functions/
    └── api/
        ├── _auth.js
        ├── config.js
        ├── login.js
        ├── logout.js
        ├── logo.js
        ├── password.js
        └── session.js

Commit the changes to the branch connected to your Cloudflare Pages project (normally main).

2. CLOUDFLARE PAGES BINDINGS
Open Cloudflare Dashboard → Workers & Pages → dmplay-portal → Settings → Functions.

KV namespace binding:
- Variable name: SITE_CONFIG
- Namespace: create or select a KV namespace, e.g. DMPLAY_SITE_CONFIG

R2 bucket binding:
- Variable name: SITE_ASSETS
- Bucket: create or select an R2 bucket, e.g. dmplay-site-assets

3. CLOUDFLARE ENCRYPTED SECRETS
Open Settings → Variables and Secrets. Add these as encrypted secrets for the Production environment (and Preview too, if you use preview deployments):

- ADMIN_PASSWORD = Paolo1005
- ADMIN_SESSION_SECRET = a unique random string of at least 32 characters

Do not put either secret in index.html or any public repository file. ADMIN_PASSWORD is only the initial password. Once you change it from the admin dashboard, the new password is stored as a PBKDF2 password hash in the SITE_CONFIG KV namespace and takes precedence over the initial secret.

4. DEPLOY
Save the bindings and secrets, then trigger a fresh deployment. Wait until the deployment succeeds.

5. ADMIN DASHBOARD
Open:
https://dmplay-portal.pages.dev/?admin=1

Initial password: Paolo1005

Inside the dashboard, use “Change admin password” to set a new password. Keep the new password private. The dashboard also has “Publish changes”; after publishing, the public landing page fetches the saved configuration from KV automatically.

6. LOGO
Upload a PNG, JPG, WebP or SVG image up to 2 MB. The logo is stored under one stable R2 object key, so a new upload replaces the previous logo even if the file type changes. Click “Publish changes” after uploading to save the logo URL in the site configuration.

NOTES
- The default registration link is https://www.dmplay20.com/#/register?invitationCode=78466101175
- The default Telegram discussion link is https://t.me/DMPLAYDiscussion
- Keep the SITE_CONFIG KV and SITE_ASSETS R2 bindings exactly named as above.
- The public /api/config endpoint returns public website settings only. Never add passwords, API tokens or other secrets to the editable site configuration.
- Password changes require the current password and an authenticated admin session.
