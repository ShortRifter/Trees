# Android Device Tree Index

A GitHub Pages catalog for Android ROM device trees and TWRP recovery device trees.

## Catalog sections

- **Android device trees:** device and codename, supported Android versions, device tree repository and branch, kernel and vendor sources, features, known issues, maintainer, and verification date.
- **TWRP device trees:** device and codename, TWRP manifest branch, device tree and kernel sources, recovery partition, decryption status, ADB/MTP/OTG status, known issues, maintainer, and test date.

Android / ROM submissions include the Android versions that the tree supports. The device tree branch identifies the source revision; it is separate from the supported Android versions field. The forms do not ask for supported model numbers or a general partition / slot layout.

No device entries are pre-populated. Add only repositories and compatibility information that have been checked.

## GitHub Pages

The website entry point is `index.html` in the repository root.

To publish it, open **Settings → Pages**, select **Deploy from a branch**, choose branch **main** and folder **/(root)**, then save.

Expected URL: https://shortrifter.github.io/Trees/

## Contributing

Use the separate Android / ROM or TWRP form on the website. Each form creates a prefilled GitHub issue for maintainer review; submitters need a GitHub account. Keep Android ROM trees and TWRP recovery trees as separate entries, even when they share a codename.
