# FlowGPT Connection Diagnostics Privacy Policy

Effective December 11, 2026.

FlowGPT Connection Diagnostics helps you record and share a report about connection failures on FlowGPT and Emochi. It applies to the extension and its diagnostic reports.

## What the extension records

When you select **Start recording** on a FlowGPT or Emochi page, Chrome may ask for website access so the extension can observe HTTP and HTTPS requests from that tab to any service the page uses. This permission applies to websites generally, but the extension only saves failed requests from the selected tab during its recording window of up to five minutes. Recording ends if that tab leaves FlowGPT or Emochi. A report can include the full request URL (including query parameters), the request time and method, HTTP status, Cloudflare Ray ID and diagnostic headers, a browser error name, request headers exposed by Chrome, and text request bodies up to 256 KiB. URLs, headers and bodies can contain tokens, cookies, passwords or personal information. The extension also includes the VPN or proxy option you choose. It does not collect response bodies or file upload contents. Data for requests that succeed is held only temporarily in the extension's memory while recording, then discarded.

The extension can include your public IP in a report. It reads it from the matching Cloudflare error page when it is shown. Otherwise, if a failure on a FlowGPT or Emochi host is recent, it can ask that host's HTTPS Cloudflare trace endpoint for a later measurement. It does not ask third-party hosts for this measurement. The request sends no cookies or report data. The affected site and Cloudflare receive the network information that accompanies an ordinary request to the endpoint.

The extension builds a cURL reproduction command from the request details Chrome makes available. Some browser-managed headers, form or binary bodies, file uploads, and requests spanning a service-worker restart may be missing; the report labels incomplete replay data. A cURL command may reuse live account credentials if you run or share it. If you select an image or ZIP download, the extension captures the visible webpage and saves it to your device with the report. The screenshot can include anything visible on the page. Review the report, command and screenshot before sharing them.

## Storage and sharing

The extension uses this information to diagnose the failures you record. Recording data stays in Chrome’s in-memory session storage. Clearing the report, closing the recorded tab, or restarting Chrome removes the session data. A report or screenshot that you copy or download remains under your control. The extension does not upload reports, screenshots or recordings to the publisher or to support. If you choose to share a report, the recipient receives the copy you send.

The extension does not use diagnostic data for ads, profiling or sale. Its use of user data adheres to the Chrome Web Store User Data Policy, including its Limited Use requirements.

## Contact

For questions about the extension or this policy, contact the publisher through the Chrome Web Store listing.
