# Google Workspace in Claude Code

> **Preview guide.** Google's Workspace MCP servers have been a public developer preview since May 2026, and Google's own setup page does not yet cover Claude Code. These steps combine Google's setup with Claude Code's option for pre-registered sign-in apps. They are retested before each PgM OS release. If a step no longer matches what you see, please open an issue.

**Using the Claude desktop app or claude.ai instead?** Skip this guide: turn on the built-in Gmail, Google Calendar and Google Drive connectors from **Customize > Connectors**.

**Time needed:** about 20 to 30 minutes, once.

## What you need

- A Google Workspace account (work or school), or a personal Google account for testing
- Access to the [Google Cloud console](https://console.cloud.google.com/) to create a project
- Claude Code installed and up to date (`claude update`)

## Step 1: Create a Google Cloud project

In the Google Cloud console, create a project, for example `pgm-os-mcp`. Note its project ID.

## Step 2: Turn on the APIs and MCP services

PgM OS uses Gmail, Calendar, Drive, Docs, Sheets and Slides. In Cloud Shell or a terminal with `gcloud`, run:

```bash
gcloud services enable gmail.googleapis.com drive.googleapis.com \
  docs.googleapis.com sheets.googleapis.com slides.googleapis.com \
  calendar-json.googleapis.com --project=PROJECT_ID

gcloud services enable gmailmcp.googleapis.com drivemcp.googleapis.com \
  docsmcp.googleapis.com sheetsmcp.googleapis.com slidesmcp.googleapis.com \
  calendarmcp.googleapis.com --project=PROJECT_ID
```

Replace `PROJECT_ID` with your project ID.

## Step 3: Set up the consent screen

In **Google Auth Platform > Branding**:

1. Name the app, for example `PgM OS for Claude Code`.
2. Choose **Internal** as the audience if you can. If only **External** is available, add your own email address as a test user.
3. In **Data Access > Add or Remove Scopes**, add the scopes for the servers you will use. Read-only scopes are enough for the PgM OS alpha:

| Server | Read-only scopes (alpha) | Extra scopes for drafting and saving (beta) |
| --- | --- | --- |
| Gmail | `gmail.readonly` | `gmail.compose` |
| Calendar | `calendar.calendarlist.readonly`, `calendar.events.readonly` | `calendar.events` |
| Drive | `drive.readonly` | `drive.file` |
| Docs | `drive.readonly`, `documents.readonly` | `drive.file`, `documents` |
| Sheets | `drive.readonly`, `spreadsheets.readonly` | `drive.file`, `spreadsheets` |
| Slides | `drive.readonly`, `presentations.readonly` | `drive.file`, `presentations` |

Each scope starts with `https://www.googleapis.com/auth/`.

## Step 4: Create the sign-in app (OAuth client)

In **Google Auth Platform > Clients > Create Client**:

1. Choose **Web application** and select **Use this client for an AI-powered agent**.
2. Under **Authorized redirect URIs**, add `http://localhost:3119/callback`. Claude Code will listen on this port when you sign in.
3. Save, then copy the **Client ID** and **Client secret**.

## Step 5: Add the servers to Claude Code

Add each server you want. Claude Code asks for the client secret with hidden input when you pass `--client-secret` with no value:

```bash
claude mcp add --scope user --transport http \
  --client-id YOUR_CLIENT_ID --client-secret --callback-port 3119 \
  google-calendar https://calendarmcp.googleapis.com/mcp/v1

claude mcp add --scope user --transport http \
  --client-id YOUR_CLIENT_ID --client-secret --callback-port 3119 \
  gmail https://gmailmcp.googleapis.com/mcp/v1

claude mcp add --scope user --transport http \
  --client-id YOUR_CLIENT_ID --client-secret --callback-port 3119 \
  google-drive https://drivemcp.googleapis.com/mcp/v1
```

Add Docs, Sheets and Slides the same way if you want them:

- Docs: `https://docsmcp.googleapis.com/mcp/v1`
- Sheets: `https://sheetsmcp.googleapis.com/mcp/v1`
- Slides: `https://slidesmcp.googleapis.com/mcp/v1`

## Step 6: Sign in and check

1. Start Claude Code, run `/mcp`, pick each Google server and choose **Authenticate**.
2. Run `/pgm-os:connector-check`. Google Calendar, Gmail and Drive should show as connected.

## If something goes wrong

- **"redirect_uri_mismatch":** the redirect URI in Step 4 must match the callback port in Step 5 exactly, including `http://localhost`.
- **"Access blocked" or "app not verified":** with an External audience, add your account as a test user in Step 3.
- **Asked to sign in again every hour:** Google says web clients need offline access to stay signed in. Remove the server, check your client settings in Google Auth Platform, and add it again.
- **Sign-in finishes but the server still shows "needs authentication":** update Claude Code with `claude update`, then try again.

Sources: [Google: Configure the Google Workspace MCP servers](https://developers.google.com/workspace/guides/configure-mcp-servers).
