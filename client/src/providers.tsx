import { AuthUIProvider } from "@daveyplate/better-auth-ui";
import { authClient } from "@/lib/auth-client";
import { useNavigate, NavLink } from "react-router-dom";

const clientOrigin =
    import.meta.env.VITE_CLIENT_URL || window.location.origin;

export function Providers({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate();

    return (
        <AuthUIProvider
            authClient={authClient}
            navigate={navigate}
            Link={(props) => <NavLink {...props} to={props.href} />}
            social={{
                providers: ["google"],
                signIn: (params) =>
                    authClient.signIn.social({
                        ...params,
                        callbackURL: new URL("/", clientOrigin).toString(),
                    }),
            }}
        >
            {children}
        </AuthUIProvider>
    );
}
