# Chrome Web Store listing

## Description

Record failed network requests on FlowGPT or Emochi and export one diagnostic ZIP for support. The report helps support correlate a failed request with its timestamp, HTTP status and Cloudflare Ray ID.

Open the affected tab, start recording and repeat the action that failed. Chrome may ask for website access so the extension can include requests that page makes to other services, such as Sendbird. The extension saves failed requests only from the tab where you started recording. A status ball on the page shows recording progress when clicked. Filter captured requests by area or failure type to locate a sign-in problem, Cloudflare challenge, server error, or image request blocked by the browser.

Recording lasts up to five minutes per tab. You can copy the selected report or a cURL reproduction command, or download a ZIP with all recorded failures, the selected report and a screenshot of the visible page. The extension keeps records in Chrome and lets you choose what you send to support. Reports contain full request URLs and available request headers and text bodies; these may include live credentials. Review the contents and share only privately with trusted support. Chrome may omit some replay details, which the report labels.

## Single purpose

Record and export diagnostics for failed requests to FlowGPT and Emochi.

## Permission justifications

- webRequest. Observe failed network requests and the request URL, headers and text body needed for a cURL reproduction command during a recording in the tab the user starts. The extension does not modify requests.
- storage. Hold the current diagnostic session and captured failures in Chrome’s in-memory session storage.
- activeTab. Capture the visible webpage when the user chooses a diagnostic image or ZIP.
- scripting. Show recording progress and read a matching Cloudflare error footer when it helps identify the failure or public IP.
- alarms. End the recording automatically after five minutes, even when the extension popup is closed.
- Required host access. Show recording progress on FlowGPT, Emochi and flow.chat HTTPS hosts and obtain a public IP measurement for an eligible failed request when the error page cannot provide it.
- Optional website access. When the user starts recording, Chrome asks for access to HTTP and HTTPS sites so webRequest can observe failures from third-party services used by the selected tab. The extension saves only failures in that tab during its recording window. This is needed because a tab-only activeTab grant does not cover cross-origin requests.

## Reviewer steps

1. Open https://emochi.com in desktop Chrome. No sign-in is needed for this test.
2. Open the extension and select **Start recording**, then grant the website access prompt. A status ball appears on the page; click it to see recording progress.
3. In the same tab, visit https://emochi.com/images/connection-diagnostics-test-not-found.png. This test URL returns HTTP 404 so you can verify that the extension records a failed request.
4. Open the extension again and select **Stop recording**, then select **Download ZIP** to verify the local export.

## Privacy policy

https://gist.github.com/dofy/f5e7c25a12ac484ed91fd80d9a52cbe8
