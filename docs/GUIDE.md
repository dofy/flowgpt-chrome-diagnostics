# FlowGPT Diagnostics Guide

Collect a report in desktop Chrome when FlowGPT or Emochi fails to load or sign in.

## Install from the Chrome Web Store

1. Open [FlowGPT Connection Diagnostics in the Chrome Web Store](https://chromewebstore.google.com/detail/flowgpt-connection-diagnostics/bcpjmhjiednebfodhdfeijhlndckmaem) in desktop Chrome.
2. Click **Add to Chrome**, then **Add extension** in the confirmation dialog.

## Run a test

1. Open the affected FlowGPT or Emochi tab. Click the puzzle-piece icon in Chrome’s toolbar, choose **FlowGPT Connection Diagnostics**, and click **Start recording**. Grant Chrome's website access prompt to include requests that the page sends to other services, such as Sendbird.
2. Repeat the action that failed in the same tab and on the same network. Click the status ball in a bottom corner to see the time left and the number of failed requests. Drag the ball or the expanded panel to dock in either bottom corner. The panel collapses 15 seconds after the pointer leaves it.
3. Open the extension again and click **Stop recording**. Use **Filter requests** to find the relevant failure by request area or failure type.
4. With the error still visible, click **Download ZIP**. It includes the selected report, all recorded failures, cURL reproduction commands, and a screenshot of the visible page. You can also use **Copy cURL** for the selected failure. Review the contents and share only privately with trusted support: URLs, headers and request bodies may contain live credentials.

![Diagnostics popup filtered to a sign-in challenge, with Download ZIP visible](images/filter-and-download-v0.5.6.png)

*Example from v0.5.6 using sample data.*

To test another tab, start a separate recording there.

Chrome grants website access to the extension when you accept the prompt. The extension saves only failed HTTP and HTTPS requests from the tab you started recording in, for up to five minutes. The recording ends if that tab leaves FlowGPT or Emochi. Reports preserve the full request URL and any request headers or text body Chrome exposes. A replay note flags missing data; response bodies and file uploads are not captured.

To repeat a test in the same tab, click the status ball and then the restart icon after recording ends. Save the previous ZIP first; a new recording replaces that tab's previous failures.
