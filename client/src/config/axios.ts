import axios from "axios";
import { getJwtToken } from "@/lib/auth-client";

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:3000",
    withCredentials: true,
});

const protectedProjectRoutes =
    /^\/api\/project\/(revision|save|rollback|delete|rename|preview)(\/|$)/;

api.interceptors.request.use(async (config) => {
    const url = new URL(
        config.url ?? "",
        config.baseURL ?? "http://localhost:3000"
    );
    const path = url.pathname;
    const requiresJwt =
        path.startsWith("/api/user/") || protectedProjectRoutes.test(path);

    if (requiresJwt) {
        const token = await getJwtToken();
        config.headers.set("Authorization", `Bearer ${token}`);
    }

    return config;
});

export default api;
