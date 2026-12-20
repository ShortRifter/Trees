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
