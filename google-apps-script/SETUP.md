# Google Sheets setup (RSVP + Wishes)

1. Open the spreadsheet: https://docs.google.com/spreadsheets/d/1DZIibhFryYFpKX1Jd_n7DgTwRFaarerVRmw-gopMw9o/edit
2. Extensions > Apps Script.
3. Replace everything in `Code.gs` with `google-apps-script/code.gs` from this repo. Save.
4. (Optional) Select the `setup` function and click Run to create the sheets now
   (approve the permission prompt). Otherwise they are created on the first submission.
   - `RSVP`: Timestamp | Guest Name | Attendance | Number of Guests | Dietary Notes | Invited As
   - `Wishes`: Timestamp | Name | Message | Invited As
5. Deploy > New deployment > type **Web app**. Execute as: **Me**. Who has access: **Anyone**.
6. Copy the Web App URL (ends with `/exec`).
7. In the project root create `.env` (or set the variable on your host, e.g. Vercel/Netlify):

   ```
   VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/XXXX/exec
   VITE_SITE_URL=https://your-domain.com   # optional, used by /admin for links
   ```

8. Restart `npm run dev` / redeploy the site.

Wishes are saved to the sheet only; they are not shown on the invitation.
If you change the Apps Script later: Deploy > Manage deployments > Edit > New version.
