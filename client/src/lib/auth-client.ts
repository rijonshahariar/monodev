import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    baseURL: import.meta.env.VITE_BASE_URL!,
    fetchOptions: {
        credentials: "include",
    },
});

export const { signIn, signUp, useSession } = authClient;

const jwtCacheDuration = 14 * 60 * 1000;
let cachedJwt: string | undefined;
let cachedJwtExpiresAt = 0;
let jwtRequest: Promise<string> | undefined;

const clearJwtToken = () => {
    cachedJwt = undefined;
    cachedJwtExpiresAt = 0;
};

authClient.$store.listen("$sessionSignal", clearJwtToken);

const extractJwtToken = (response: unknown): string => {
    if (typeof response !== "object" || response === null) {
        throw new Error("JWT token response was invalid");
    }

    const data = "data" in response ? response.data : response;
    if (
        typeof data !== "object" ||
        data === null ||
        !("token" in data) ||
        typeof data.token !== "string" ||
        !data.token
    ) {
        throw new Error("JWT token response did not contain a token");
    }

    return data.token;
};

export const getJwtToken = (): Promise<string> => {
    if (cachedJwt && Date.now() < cachedJwtExpiresAt) {
        return Promise.resolve(cachedJwt);
    }

    if (jwtRequest) {
        return jwtRequest;
    }

    jwtRequest = authClient
        .$fetch<{ token: string }>("/token", {
            method: "GET",
            throw: true,
        })
        .then((response) => {
            const token = extractJwtToken(response);
            cachedJwt = token;
            cachedJwtExpiresAt = Date.now() + jwtCacheDuration;
            return token;
        })
        .finally(() => {
            jwtRequest = undefined;
        });

    return jwtRequest;
};
