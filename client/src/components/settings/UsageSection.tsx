import { useEffect, useState } from "react";

import api from "@/config/axios";
import { authClient } from "@/lib/auth-client";
import { getSettingsErrorMessage } from "./settings-utils";

const UsageSection = () => {
    const { isPending } = authClient.useSession();
    const [credits, setCredits] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isPending) return;

        let isMounted = true;

        const loadCredits = async () => {
            try {
                const { data } = await api.get<{ credits: number }>(
                    "/api/user/credits"
                );
                if (isMounted) {
                    setCredits(data.credits);
                }
            } catch (requestError: unknown) {
                if (isMounted) {
                    setError(getSettingsErrorMessage(requestError));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadCredits();

        return () => {
            isMounted = false;
        };
    }, [isPending]);

    return (
        <section aria-labelledby="usage-heading">
            <div>
                <h2
                    id="usage-heading"
                    className="text-2xl font-semibold text-white"
                >
                    Usage
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                    View your remaining credits.
                </p>
            </div>
            <div className="mt-6 rounded-lg bg-black/10 p-6 text-white ring ring-emerald-950">
                {isPending || isLoading ? (
                    <p className="text-sm text-gray-400">
                        Loading credit balance...
                    </p>
                ) : error ? (
                    <p className="text-sm text-gray-400">{error}</p>
                ) : (
                    <>
                        <p className="text-sm text-gray-400">
                            Available credits
                        </p>
                        <p className="mt-2 text-4xl font-semibold text-emerald-300">
                            {credits}
                        </p>
                        <p className="mt-3 text-sm text-gray-400">
                            Project creation and revision each use 5 credits.
                        </p>
                    </>
                )}
            </div>
        </section>
    );
};

export default UsageSection;
