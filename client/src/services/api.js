
const API_URL = "https://medicine-reminder-api-uwwk.onrender.com/api";

export const apiRequest = async (
    endpoint,
    method = "GET",
    data = null,
    token = null
) => {
    const headers = {};

    if (data) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const options = {
        method,
        headers
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);

        const responseText = await response.text();

        let result = {};

        try {
            result = responseText ? JSON.parse(responseText) : {};
        } catch {
            throw new Error("Invalid server response");
        }

        if (!response.ok) {
            throw new Error(
                result.message || `Request failed (${response.status})`
            );
        }

        return result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
};
