async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      typeof error.detail === "string" ? error.detail : `HTTP ${response.status}`,
    );
  }
  return response.json();
}

export const api = {
  occupations: () => request("/api/occupations"),
  competencies: (code) =>
    request(`/api/competencies?occupation=${encodeURIComponent(code)}`),
  evaluate: (payload) =>
    request("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  swrl: () => request("/api/swrl"),
  fusekiStatus: () => request("/api/sparql/status"),
};
