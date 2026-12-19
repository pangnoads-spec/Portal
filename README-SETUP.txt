# DMPlay Pro — Cloudflare Pages upgrade

This is a static Cloudflare Pages site plus Pages Functions. It provides:
- Gold / black / red public landing page
- Admin login using a Cloudflare secret
- Live settings saved in Cloudflare KV
- Uploadable DMPlay logo stored in Cloudflare R2
- Add/edit/remove as many custom buttons as needed, each with its own destination URL
- Publish changes directly without re-uploading `index.html`

## 1. Put these files in your existing GitHub repository

Replace the existing `index.html` with this package's `index.html`, and add the `functions/` folder at the repository root. Your repository should look like:

```
Portal/
├── index.html
└── functions/
    └── api/
        ├── _auth.js
        ├── config.js
        ├── login.js
        ├── logout.js
        ├── logo.js
        └── session.js
```

Commit and push the changes to `main`.

## 2. Configure Cloudflare Pages bindings

Open Cloudflare Dashboard → Workers & Pages → your `dmplay-portal` Pages project → Settings.

### Functions → KV namespace bindings
Add a binding:
- Variable name: `SITE_CONFIG`
- KV namespace: create a new namespace, e.g. `DMPLAY_SITE_CONFIG`

### Functions → R2 bucket bindings
Add a binding:
- Variable name: `SITE_ASSETS`
- R2 bucket: create a bucket, e.g. `dmplay-site-assets`

### Variables and Secrets
Add these as **encrypted secrets**:
- `ADMIN_PASSWORD`: choose a strong, unique admin password
- `ADMIN_SESSION_SECRET`: generate a long random secret (at least 32 random characters)

Save changes, then trigger a new deployment (Deployments → Retry deployment, or make a new Git commit).

## 3. Admin URL

Visit:

`https://dmplay-portal.pages.dev/?admin=1`

Enter the `ADMIN_PASSWORD` you configured. You can then edit the page, upload your logo, add buttons, choose URLs and click **Publish changes**. The live site reads the saved settings from KV.

## Notes
- The original registration invitation URL is prefilled exactly as supplied:
  `https://www.dmplay20.com/#/register?invitationCode=78466101175`
- This uses a single admin password. Anyone who knows it can manage the site; keep it private.
- For a custom domain, attach it in Cloudflare Pages → Custom domains.
- SVG logos are accepted; only upload SVG files from a trusted source.
