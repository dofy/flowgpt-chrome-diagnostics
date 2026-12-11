const MAX_BODY_BYTES = 256 * 1024;
const MAX_HEADER_BYTES = 64 * 1024;

export function captureRequestBody(requestBody, method) {
  if (method === "GET" || method === "HEAD") return { status: "none" };
  if (!requestBody) return { status: "unavailable" };
  if (requestBody.error) return { status: "unavailable" };
  if (requestBody.raw) {
    const chunks = requestBody.raw.map((part) => part.bytes);
    if (chunks.some((chunk) => !(chunk instanceof ArrayBuffer))) return { status: "unavailable" };
    const size = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
    if (size > MAX_BODY_BYTES) return { status: "too_large" };
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(new Uint8Array(chunk), offset);
      offset += chunk.byteLength;
    }
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return text.includes("\0") ? { status: "binary" } : { status: "captured", text };
    } catch {
      return { status: "binary" };
    }
  }
  // Chrome does not preserve multipart boundaries or form field byte order.
  if (requestBody.formData) return { status: "form_data_unavailable" };
  return { status: "unavailable" };
}

export function captureRequestHeaders(requestHeaders) {
  if (!requestHeaders) return { status: "unavailable", headers: [] };
  let size = 0;
  const headers = [];
  let status = "captured";
  for (const header of requestHeaders) {
    if (typeof header.name !== "string" || typeof header.value !== "string") {
      status = "partial";
      continue;
    }
    size += header.name.length + header.value.length;
    if (size > MAX_HEADER_BYTES) return { status: "too_large", headers: [] };
    headers.push({ name: header.name, value: header.value });
  }
  return { status, headers };
}

function quote(value) {
  return "'" + String(value).replaceAll("'", "'\\''") + "'";
}

export function makeCurl(failure) {
  const method = failure.method || "GET";
  const lines = ["curl --request " + quote(method), "  --url " + quote(failure.url)];
  for (const header of failure.requestHeaders ?? []) {
    if (/^(?:host|content-length|transfer-encoding)$/i.test(header.name)) continue;
    lines.push("  --header " + quote(header.name + ": " + header.value));
  }
  if (failure.requestBody?.status === "captured") {
    lines.push("  --data-binary " + quote(failure.requestBody.text));
  }
  return lines.join(" \\\n");
}

export function replayNotes(failure) {
  const notes = [];
  if (failure.headerCapture !== "captured") notes.push("Request headers " + (failure.headerCapture || "unavailable") + "; cURL may need additional headers.");
  const body = failure.requestBody?.status;
  if (body && body !== "captured" && body !== "none") notes.push("Request body " + body.replaceAll("_", " ") + "; cURL may not reproduce this request exactly.");
  else if (!body && !["GET", "HEAD"].includes(failure.method)) notes.push("Request body unavailable; cURL may not reproduce this request exactly.");
  return notes;
}
