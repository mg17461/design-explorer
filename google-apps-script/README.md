# Google Drive Folder Helper

This tiny Apps Script lets Design Explorer load a Google Drive folder directly.

Clients do not need an API key. They only open the Design Explorer link.

## Setup

1. Go to https://script.google.com/
2. Create a new project.
3. Paste the contents of `drive-folder-helper.gs` into `Code.gs`.
4. Click **Deploy** -> **New deployment**.
5. Choose **Web app**.
6. Set **Execute as** to **Me**.
7. Set **Who has access** to **Anyone**.
8. Deploy and copy the Web app URL.

## Usage

In Design Explorer:

1. Select **Google Drive**.
2. Paste the Pollination output folder link.
3. Paste the Apps Script helper URL.
4. Click **Load**.
5. Click **Copy Link**.

The copied link includes both the Drive folder and helper URL, so clients do not need to paste anything.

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
