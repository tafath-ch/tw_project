let tokenGetter = () => null;

/**
 * Enregistre une fonction permettant à fetchData/postData de lire le JWT courant depuis Redux.
 */
export function setTokenGetter(fn) {
    tokenGetter = fn;
}

function buildHeaders(customHeaders = {}, includeJsonContentType = false) {
    const headers = {
        ...(includeJsonContentType ? { "Content-Type": "application/json" } : {}),
        ...customHeaders
    };

    const token = tokenGetter ? tokenGetter() : null;
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}

/**
 * Effectue une requête HTTP GET (ou personnalisée) avec cookies (httpOnly) et en-tête Authorization si un JWT est présent.
 */
export async function fetchData(url, options = {}) {
    const headers = buildHeaders(options.headers || {}, false);

    const response = await fetch(url, {
        ...options,
        credentials: options.credentials || "include",
        headers
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP : ${response.status}`);
    }
    return data;
}

/**
 * Effectue une requête HTTP POST/PUT/DELETE (JSON ou FormData) avec cookies (httpOnly) et en-tête Authorization si un JWT est présent.
 */
export async function postData(url, body, options = {}) {
    const method = options.method || "POST";
    const isFormData = body instanceof FormData;
    const headers = buildHeaders(options.headers || {}, !isFormData);

    const response = await fetch(url, {
        ...options,
        method,
        credentials: options.credentials || "include",
        headers,
        body: body === undefined ? undefined : (isFormData ? body : JSON.stringify(body))
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP : ${response.status}`);
    }
    return data;
}
