export async function analyze(payload) {
  const res = await fetch('/api/credit/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body.message || body.error || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.issues = body.issues;
    throw err;
  }
  return body;
}
