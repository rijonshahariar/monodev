import { useEffect, useState } from "react";

import api from "@/config/axios";
import { authClient } from "@/lib/auth-client";
import { getSettingsErrorMessage } from "./settings-utils";

interface Transaction {
    id: string;
    planId: string;
    amount: number;
    credits: number;
    createdAt: string;
}

const planNames: Record<string, string> = {
    basic: "Basic",
    pro: "Pro",
    enterprise: "Enterprise",
};

const BillingSection = () => {
    const { isPending } = authClient.useSession();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isPending) return;

        let isMounted = true;

        const loadTransactions = async () => {
            try {
                const { data } = await api.get<{
                    transactions: Transaction[];
                }>("/api/user/transactions");
                if (isMounted) {
                    setTransactions(data.transactions);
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

        void loadTransactions();

        return () => {
            isMounted = false;
        };
    }, [isPending]);

    return (
        <section aria-labelledby="billing-heading">
            <div>
                <h2
                    id="billing-heading"
                    className="text-2xl font-semibold text-white"
                >
                    Billing
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                    Your successful payments and purchased credits.
                </p>
            </div>
            <div className="mt-6 rounded-lg bg-black/10 p-6 text-white ring ring-emerald-950">
                {isPending || isLoading ? (
                    <div className="flex items-center space-x-2">
                        <div className="space-y-2">
                            <div className="animate-pulse rounded-md bg-gray-500 h-4 w-[200px]"> </div>
                            <div className="animate-pulse rounded-md bg-gray-500 h-4 w-[170px]"> </div>
                        </div>
                    </div>

                ) : error ? (
                    <p className="text-sm text-gray-400">{error}</p>
                ) : transactions.length === 0 ? (
                    <p className="text-sm text-gray-400">
                        No successful transactions yet.
                    </p>
                ) : (
                    <ul className="divide-y divide-emerald-950">
                        {transactions.map((transaction) => (
                            <li
                                key={transaction.id}
                                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <h3 className="font-medium">
                                        {planNames[transaction.planId] ??
                                            transaction.planId}{" "}
                                        Plan
                                    </h3>
                                    <time
                                        className="text-sm text-gray-400"
                                        dateTime={transaction.createdAt}
                                    >
                                        {new Date(
                                            transaction.createdAt
                                        ).toLocaleDateString()}
                                    </time>
                                </div>
                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                    <div className="text-sm">
                                        <p className="font-medium">
                                            {new Intl.NumberFormat(undefined, {
                                                style: "currency",
                                                currency: "USD",
                                            }).format(transaction.amount)}
                                        </p>
                                        <p className="text-gray-400">
                                            {transaction.credits} credits
                                        </p>
                                    </div>
                                    <span className="rounded-full border border-emerald-700/70 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                                        Successful
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};

export default BillingSection;
