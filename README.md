# FlowGPT Connection Diagnostics

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/flowgpt-connection-diagnostics/bcpjmhjiednebfodhdfeijhlndckmaem) · [Usage guide](docs/GUIDE.md) · [Privacy policy](docs/PRIVACY.md)

This Chrome extension helps FlowGPT and Emochi users record connection failures and share a diagnostic report with support. Open the Chrome Web Store listing in desktop Chrome and click **Add to Chrome**.

1. Open the affected FlowGPT or Emochi page and choose **Start recording** in the extension. Grant Chrome's website access prompt so failures from services used by that page can be included.
2. Repeat the action that failed in that tab without changing networks. A status ball appears in a bottom corner; click it to see the countdown and number of failed requests. Drag the ball or the expanded panel to dock in either bottom corner. The panel collapses 15 seconds after the pointer leaves it.
3. Open the extension again. Check the selected request. With the error still visible, choose **Download ZIP** to save the diagnostic bundle. You can also copy the report, copy a cURL reproduction command, or save an image. Review the contents and send them privately to trusted support.

Each tab has its own recording. To test FlowGPT and Emochi at the same time, start recording in each tab. Stop, clear or download the report from the tab where you ran that test.

After a recording finishes, click the status ball and use the restart icon to record again. This replaces the previous recording in that tab, so download its ZIP first if you need to keep it.

The extension observes failed HTTP and HTTPS requests in the chosen tab for up to five minutes, including requests to other services such as Sendbird. Chrome requires website access to see those cross-site requests; granting it gives the extension access to websites generally, although the recorder saves failures only while a chosen FlowGPT or Emochi tab is recording. The recording ends if the tab leaves those sites. It reads the Cloudflare Ray ID and challenge response headers and keeps the status, method and time. Reports include the full request URL, request headers available to Chrome, and text request bodies up to 256 KiB, so a report or cURL command may contain live tokens, cookies or personal information. No data is uploaded or submitted to support automatically.

For a page-level Cloudflare error, the extension looks for the public IP in the page footer and checks that the Ray ID matches. Otherwise, for failures on a FlowGPT or Emochi host, it checks /cdn-cgi/trace on the selected request's host and labels the IP as a later measurement. It does not contact third-party hosts for an IP measurement. That value can differ if network routing has changed. Some failed requests have no Ray ID when the browser receives no Cloudflare response.

The ZIP contains the selected report as text, all failures recorded so far in CSV and JSON, and one screenshot of the current page. Stop recording first if you want the bundle to cover the full test. Saving a standalone image combines the visible webpage and report in one PNG; very long reports are shortened in the image, while Copy report and the ZIP retain the full captured text. Review the report, cURL command, ZIP and screenshot for private content before sharing. Chrome does not expose every browser-managed header or every request body; the report marks missing replay data instead of claiming the cURL command is exact.

Use **Filter requests** to narrow by request area or failure type. The ZIP still includes every recorded failure with both labels and the evidence behind the classification. A 403 with only a Ray ID is marked source unverified. Cloudflare-generated errors are identified from their diagnostic headers or a recognized block page with a matching Ray ID.

## Test a local build

Run `node scripts/build-local.mjs`, then load the fixed `dist/local` directory through **chrome://extensions** → **Developer mode** → **Load unpacked**. For later code changes, run the same command, click **Reload** on the extension card, and refresh the page being tested. The directory path stays the same across versions.
