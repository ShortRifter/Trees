# Android Device Tree Index

A GitHub Pages catalog for Android ROM device trees and TWRP recovery device trees.

## Catalog sections

- **Android device trees:** device and codename, exact supported models, Android/ROM base, tree branch and build target, kernel and vendor sources, vendor/VNDK base, partition layout, working features, known issues, maintainer, and verification date.
- **TWRP device trees:** device and codename, exact supported models, TWRP manifest branch, tree and kernel sources, recovery partition arrangement, slot and dynamic-partition details, decryption status, ADB/MTP/OTG status, known issues, maintainer, and test date.

No device entries are pre-populated. Add only repositories and compatibility information that have been checked.

## GitHub Pages

The website entry point is `index.html` in the repository root.

To publish it, open **Settings → Pages**, select **Deploy from a branch**, choose branch **main** and folder **/(root)**, then save.

Expected URL: https://shortrifter.github.io/Trees/

## Contributing

Open an issue or pull request with the relevant submission template from the website. Include the exact source repository URL and branch, supported model numbers, build target, and tested feature status. Keep Android ROM trees and TWRP recovery trees as separate entries, even when they share a codename.


## Anonymous pull-request submissions

The website form is designed to let visitors submit device trees without signing in to GitHub. It sends the form to a Cloudflare Worker, which validates the entry, checks Cloudflare Turnstile, commits the proposed entry to a separate branch, and opens a pull request. The catalog changes only after a maintainer reviews and merges that PR.

### One-time setup

1. Create a Cloudflare Turnstile widget for `https://shortrifter.github.io` and copy its site key and secret key.
2. Create a Cloudflare Worker using `worker/submit.js`.
3. Set Worker variables/secrets:
   - `GITHUB_TOKEN`: fine-grained GitHub token restricted to this repository, with **Contents: Read and write** and **Pull requests: Read and write**.
   - `TURNSTILE_SECRET`: the Turnstile secret key.
   - `ALLOWED_ORIGIN`: `https://shortrifter.github.io`.
4. In `index.html`, replace `YOUR-WORKER.workers.dev` with the deployed Worker URL and `YOUR_TURNSTILE_SITE_KEY` with the Turnstile site key.
5. Deploy the updated GitHub Pages site.

Do not put the GitHub token or Turnstile secret in `index.html`. Keep the GitHub token limited to this repository. The Worker creates a separate branch and pull request for every accepted submission; it never writes directly to `main`.
