/**
 * Auth admin portfolio — mot de passe UNIQUEMENT dans les env Netlify (ADMIN_PASSWORD).
 * Jamais dans le dépôt GitHub.
 */
exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ ok: false, error: "method" }) };
  }

  const expected = (process.env.ADMIN_PASSWORD || "").trim();
  if (!expected) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        ok: false,
        error: "not_configured",
        message: "ADMIN_PASSWORD non defini dans Netlify",
      }),
    };
  }

  let password = "";
  try {
    const body = JSON.parse(event.body || "{}");
    password = String(body.password || "").trim();
  } catch (_) {
    return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: "bad_body" }) };
  }

  if (password !== expected) {
    return { statusCode: 401, headers, body: JSON.stringify({ ok: false, error: "invalid" }) };
  }

  const maxAge = 60 * 60 * 12;
  const cookie = [
    "portfolio_admin_session=1",
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
    "Max-Age=" + maxAge,
  ].join("; ");

  return {
    statusCode: 200,
    headers: {
      ...headers,
      "Set-Cookie": cookie,
    },
    body: JSON.stringify({ ok: true }),
  };
};
