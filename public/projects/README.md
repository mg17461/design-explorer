Put lightweight hosted project CSV files in this folder.

Recommended free workflow:

1. Upload the heavy image files to Google Drive and set them to "Anyone with the link can view".
2. Replace the values in each `img:` CSV column with the corresponding public Google Drive file link.
3. Save the CSV here, for example:

   `public/projects/school-massing/data.csv`

4. Open the deployed app with:

   `/?csv=projects/school-massing/data.csv&name=School%20Massing`

This keeps image storage and image bandwidth off the static site while keeping the small CSV on the same origin as the app, which avoids browser CORS problems.
