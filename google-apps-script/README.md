# Google Drive Folder Helper

This tiny Apps Script lets Design Explorer load a Google Drive folder directly.

Clients do not need an API key. They only open the Design Explorer link.

## Setup

1. Go to https://script.google.com/
2. Create a new project.
3. Paste the contents of `drive-folder-helper.gs` into `Code.gs`.
4. Create a Google Drive folder called something like **Design Explorer Published Projects**.
5. Put only project folders that are safe to publish inside that parent folder.
6. Copy the parent folder ID and set `ALLOWED_PARENT_FOLDER_ID` in the script.
7. Click **Deploy** -> **New deployment**.
8. Choose **Web app**.
9. Set **Execute as** to **Me**.
10. Set **Who has access** to **Anyone**.
11. Deploy and copy the Web app URL.

Do not leave both `ALLOWED_PARENT_FOLDER_ID` and `ALLOWED_FOLDER_IDS` blank in production. The helper runs as you, so this guard is what prevents arbitrary folder IDs from being read through the helper.

## Usage

In Design Explorer:

1. Select **Google Drive**.
2. Paste the Pollination output folder link.
3. Click **Load**.
4. Click **Copy Link**.

The deployed app has the helper URL built in, so clients do not need to paste anything.

## Expected Drive folder

```text
Project Folder/
  data.csv
  X_1_Y_1_Z_3.2.png
  X_2_Y_1_Z_3.2.png
```

The CSV image column should contain the image filenames, as Pollination exports them:

```csv
in:X,in:Y,in:Z,out:Volume,img:Perspective
1,1,3.2,25.6,X_1_Y_1_Z_3.2.png
```
