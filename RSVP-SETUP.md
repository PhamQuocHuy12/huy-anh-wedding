# Connect the RSVP form to your private Google Sheet

The website keeps its existing Vietnamese form and artwork. Your spreadsheet stays private; only the Apps Script submission URL is public. Guests do not need Google accounts.

## Google account setup

1. Open [Google Apps Script](https://script.google.com/home/start) using the Google account that should own the guest list. Create a **New project** and name it **Huy & Ánh RSVP**.
2. Replace the contents of `Code.gs` with the complete contents of [`apps-script/Code.gs`](apps-script/Code.gs). Save the project.
3. Select **setupRsvp** from the function dropdown and click **Run**. Google will ask you to authorize your own script to create and update its response spreadsheet. Complete that authorization in your account.
4. The execution log shows the new spreadsheet URL. Open it and share it directly with your partner's email if desired. Keep general access **Restricted**; do not publish the sheet or allow public editing.
5. In **Deploy → New deployment**, select **Web app**. Choose **Execute as: Me**, and **Who has access: Anyone**. Deploy it and copy the URL ending in **`/exec`**. Do not use the editor URL or the `/dev` test URL.

The default accepted website origin is `https://phamquochuy12.github.io`. If your website uses another domain, update `RSVP_ALLOWED_ORIGINS` under **Project Settings → Script properties**. Enter exact origins, separated by commas, with no trailing slash or repository path. Local testing can add `http://127.0.0.1:4178` while needed.

## Connect the website

In `src/data/wedding.js`, set:

```js
rsvpScriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
rsvpUrl: '',
```

Build and publish the website as usual. Only the public script URL belongs in website code; spreadsheet IDs, account passwords, and Google authorization tokens are not needed there.

## Verify before sharing invitations

1. Send one clearly named test response from the actual website. Check that the thank-you message appears **and** that a matching row appears in your private sheet.
2. Test **Mình sẽ đến** and **Rất tiếc, mình không thể đến**, including zero accompanying guests.
3. Confirm the time, name, bride/groom side, attendance, companions, total attendees, and message. Total attendees is `1 + accompanying guests` when attending, otherwise `0`.
4. Try again on a phone. If a request times out, retry without editing the fields: the same response ID prevents adding the same row twice.

The hidden **Mã phản hồi** column is used for retry deduplication. Keep the headers and that column intact. It is safe to filter the sheet or sort complete rows, including the hidden column.

## Behavior and maintenance

- Until `rsvpScriptUrl` is configured, the site remains in preview mode and explicitly says responses have not been saved.
- A successful iframe load is never treated as a saved response. The site waits for a receipt from the Google-hosted script after it writes and flushes the row.
- The script exposes no guest-list read endpoint. Input validation, text escaping, a honeypot, and a write lock are included. The public endpoint is intended for a small wedding guest list, not an abuse-resistant public registration service.
- After changing `Code.gs`, use **Deploy → Manage deployments → Edit → New version → Deploy** to retain the same `/exec` URL. Re-running `setupRsvp` reuses the existing spreadsheet.
- If **Anyone** access is unavailable in a work or school account, use a personal Google account or ask the account administrator. Do not make the sheet public as a workaround.

Official references: [Apps Script web apps](https://developers.google.com/apps-script/guides/web), [HTML output and iframe embedding](https://developers.google.com/apps-script/reference/html/html-output), [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas).
