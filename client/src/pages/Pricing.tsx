import { useState } from "react";
import { Link } from "react-router-dom";
import { appPlans } from "../assets/assets";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import api from "@/config/axios";

interface Plan {
    id: string;
    name: string;
    price: string;
    credits: number;
    description: string;
    features: string[];
}

const Pricing = () => {
    const { data: session } = authClient.useSession();
    const [plans] = useState<Plan[]>(appPlans);

    const handlePurchase = async (planId: string) => {
        try {
            if (!session?.user)
                return toast.info("Please sign in to purchase a plan");
            const { data } = await api.post("/api/user/purchase-credits", {
                planId,
            });
            if (!data?.payment_link) {
                throw new Error("Invalid payment link received");
            }
            window.location.href = data.payment_link;
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );
            console.error(error);
        }
    };

    return (
        <>
            <div className="w-full max-w-5xl mx-auto z-20 max-md:px-4 min-h-[80vh]">
                <div className="text-center mt-16">
                    <h1 className="text-[40px] leading-[48px] md:text-6xl md:leading-[70px] font-semibold">
                        Choose Your Plan                            </h1>
                    <p className="text-gray-400 text-lg max-w-md mx-auto mt-2">
                        Start for free and scale up as you grow. Find the
                        perfect plan for your content creation needs.
                    </p>
                </div>

                <div className="pt-14 py-4 px-4 ">
                    <div className="grid grid-cols-1 md:grid-cols-3 flex-wrap gap-4">
                        {plans.map((plan) => (
                            <div
                                key={plan.id}
                                className="p-6 bg-black/20 ring ring-emerald-950 mx-auto w-full max-w-sm rounded-lg text-white shadow-lg hover:ring-emerald-500 transition-all duration-400"
                            >
                                <h3 className="text-xl font-bold">
                                    {plan.name}
                                </h3>
                                <div className="my-2">
                                    <span className="text-4xl font-bold">
                                        {plan.price}
                                    </span>
                                    <span className="text-gray-300">
                                        {" "}
                                        / {plan.credits} credits
                                    </span>
                                </div>

                                <p className="text-gray-300 mb-6">
                                    {plan.description}
                                </p>

                                <ul className="space-y-1.5 mb-6 text-md">
                                    {plan.features.map((feature, i) => (
                                        <li
                                            key={i}
                                            className="flex items-center"
                                        >
                                            <svg
                                                className="h-5 w-5 text-emerald-300 mr-2"
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M5 13l4 4L19 7"
                                                />
                                            </svg>
                                            <span className="text-gray-400">
                                                {feature}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    onClick={() => handlePurchase(plan.id)}
                                    className="w-full py-2 px-4 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-sm rounded-md transition-all"
                                >
                                    Choose Plan
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 w-full rounded-lg bg-black/20 p-6 text-white ring ring-emerald-950 shadow-lg transition-all duration-400 hover:ring-emerald-500">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <h3 className="text-xl font-bold">Free</h3>
                                <div className="my-2">
                                    <span className="text-4xl font-bold">
                                        $0
                                    </span>
                                    <span className="text-gray-300">
                                        {" "}
                                        / 20 credits
                                    </span>
                                </div>
                                {/* <p className="text-gray-300">
                                    Get started with 20 free credits.
                                </p> */}
                                <ul className="mt-4 space-y-1.5 text-md">
                                    <li className="flex items-center">
                                        <svg
                                            className="mr-2 h-5 w-5 text-emerald-300"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                        <span className="text-gray-400">
                                            20 credits for free
                                        </span>
                                    </li>
                                     <li className="flex items-center">
                                        <svg
                                            className="mr-2 h-5 w-5 text-emerald-300"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                        <span className="text-gray-400">
                                            Upto 4 Creations / Revisions
                                        </span>
                                    </li>
                                     <li className="flex items-center">
                                        <svg
                                            className="mr-2 h-5 w-5 text-emerald-300"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                        <span className="text-gray-400">
                                            Basic AI Model
                                        </span>
                                    </li>
                                </ul>
                            </div>
                            <Link
                                to="/"
                                className="w-full shrink-0 rounded-md bg-emerald-500 px-4 py-2 text-center text-sm transition-all hover:bg-emerald-600 active:scale-95 sm:w-auto sm:min-w-40"
                            >
                                Choose Plan
                            </Link>
                        </div>
                    </div>
                </div>

                <p className="mx-auto text-center text-sm max-w-md mt-10 mb-10 text-white/60 font-light">
                    Project{" "}
                    <span className="text-white">Creation / Revision</span>{" "}
                    consumes <span className="text-white">5 credits</span>. You
                    can purchase more credits to create more projects.
                </p>
            </div>
        </>
    );
};

export default Pricing;
