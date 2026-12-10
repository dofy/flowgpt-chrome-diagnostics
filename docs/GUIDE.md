# FlowGPT Diagnostics Guide

Collect a report in desktop Chrome when FlowGPT or Emochi fails to load or sign in.

## Install from the Chrome Web Store

1. Open [FlowGPT Connection Diagnostics in the Chrome Web Store](https://chromewebstore.google.com/detail/flowgpt-connection-diagnostics/bcpjmhjiednebfodhdfeijhlndckmaem) in desktop Chrome.
2. Click **Add to Chrome**, then **Add extension** in the confirmation dialog.

## Run a test

1. Open the affected FlowGPT or Emochi tab. Click the puzzle-piece icon in Chrome’s toolbar, choose **FlowGPT Connection Diagnostics**, and click **Start recording**.
2. Repeat the action that failed in the same tab and on the same network. The panel on the page shows the time left and the number of failed requests.
3. Open the extension again and click **Stop recording**. Use **Filter requests** to find the relevant failure by request area or failure type.
4. With the error still visible, click **Download ZIP**. It includes the selected report, all recorded failures, and a screenshot of the visible page. Review the screenshot and share the ZIP privately with support.

![Diagnostics popup filtered to a sign-in challenge, with Download ZIP visible](images/filter-and-download-v0.5.6.png)

*Example from v0.5.6 using sample data.*

To test another tab, start a separate recording there.

To repeat a test in the same tab, click the restart icon in the page panel after recording ends. Save the previous ZIP first; a new recording replaces that tab's previous failures.
