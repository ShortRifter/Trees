# Android Device Tree Index

A GitHub Pages catalog for Android ROM / AOSP device trees and TWRP recovery device trees.

## Catalog sections

- **Android / AOSP trees:** device and codename, supported Android versions, one or more device tree repositories, supported branches, kernel and vendor sources, features, known issues, maintainer, and verification date.
- **TWRP trees:** device and codename, one or more recovery tree repositories, TWRP manifest branches, device tree branches, kernel source, recovery partition, decryption, ADB/MTP/OTG, known issues, maintainer, and test date.

Each repository is a separate object in the top-level `trees` array. A single submission can add multiple repository objects for the same device. In the form, enter one branch per line. The site formats the list in the generated JSON. An empty branch field means **all branches**.

Android submissions include supported Android versions separately from source branches. The device tree branch identifies the source revision; it is not the Android version field.

## JSON structure

A submission generates a complete JSON document with a top-level `trees` array. Multiple entries are supported, including multiple entries with the same type and codename:

```json
{
  "trees": [
    {
      "type": "Android",
      "device": "Example phone",
      "codename": "example",
      "tree_url": "https://github.com/owner/device_tree_a",
      "tree_branch": "lineage-23.0, lineage-22.2"
    },
    {
      "type": "Android",
      "device": "Example phone",
      "codename": "example",
      "tree_url": "https://github.com/owner/device_tree_b",
      "tree_branch": ""
    }
  ]
}
```

The empty `tree_branch` value in the second entry means all branches.

## GitHub Pages

The website entry point is `index.html` in the repository root.

To publish it, open **Settings → Pages**, select **Deploy from a branch**, choose branch **main** and folder **/(root)**, then save.

Expected URL: https://shortrifter.github.io/Trees/

## Contributing

Use the separate Android / AOSP / ROM or TWRP form on the website. Add another repository row for each separate tree repository. Each form creates a prefilled GitHub issue for maintainer review; submitters need a GitHub account. Copy the generated complete JSON into `trees.json`, combining it with existing entries instead of deleting entries already in the catalog.


## Reviewing submissions

Open [Review submissions](https://shortrifter.github.io/Trees/manage.html) to fetch all open issues, identify valid tree JSON, and merge selected submissions with the current catalog. The tool preserves existing entries, merges new branch names into matching repositories, and lets the maintainer copy or download a complete `trees.json`. It does not commit changes or close issues automatically.
