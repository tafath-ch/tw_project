/**
 * Effectue une requête HTTP GET (ou personnalisée) et retourne le JSON.
 */
export async function fetchData(url, options = {}) {
    const headers = {
        ...(options.headers || {})
    };

    const response = await fetch(url, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP : ${response.status}`);
    }
    return data;
}

/**
 * Effectue une requête HTTP POST (JSON ou FormData) et retourne le JSON.
 */
export async function postData(url, body, options = {}) {
    const method = options.method || "POST";
    const isFormData = body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {})
    };

    const response = await fetch(url, {
        ...options,
        method,
        headers,
        body: body === undefined ? undefined : (isFormData ? body : JSON.stringify(body))
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP : ${response.status}`);
    }
    return data;
}
