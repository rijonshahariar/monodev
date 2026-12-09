import api from "@/config/axios";
import { authClient } from "@/lib/auth-client";

import { Loader2Icon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Home = () => {
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const { data: session } = authClient.useSession();
    const navigate = useNavigate();

    const placeholders = [
        "Build a MVP for my startup...",
        "Build a modern SaaS landing page...",
        "Create a portfolio with dark aesthetics...",
        "Design an elegant restaurant website...",
        "Create an admin panel...",
    ];

    const [placeholder, setPlaceholder] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [index, setIndex] = useState(0);


    const onSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            if (!session?.user) {
                return toast.error("Please sign in to create a project.");
            } else if (!input.trim()) {
                return toast.error("Please enter a message.");
            }

            setLoading(true);

            const { data } = await api.post("/api/user/project", {
                initial_prompt: input,
            });

            setLoading(false);

            navigate(`/projects/${data.projectId}`);
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            );
            console.error(error);
        }
    };

    useEffect(() => {
        const currentText = placeholders[index];
        let timeout: ReturnType<typeof setTimeout>;

        if (!isDeleting && placeholder.length < currentText.length) {
            timeout = setTimeout(() => {
                setPlaceholder(currentText.substring(0, placeholder.length + 1));
            }, 45);
        } else if (isDeleting && placeholder.length > 0) {
            timeout = setTimeout(() => {
                setPlaceholder(currentText.substring(0, placeholder.length - 1));
            }, 25);
        } else if (!isDeleting && placeholder.length === currentText.length) {
            timeout = setTimeout(() => setIsDeleting(true), 1800);
        } else if (isDeleting && placeholder.length === 0) {
            setIsDeleting(false);
            setIndex((prev) => (prev + 1) % placeholders.length);
        }

        return () => clearTimeout(timeout);
    }, [placeholder, isDeleting, index]);


    return (
        <section className="flex flex-col items-center text-white text-sm pb-20 px-4 font-poppins">
            <a
                href="/"
                className="flex items-center gap-2 border border-emerald-700 rounded-full p-1 pr-3 text-sm mt-20"
            >
                <span className="bg-indigo-600 text-xs px-3 py-1 rounded-full">
                    NEW
                </span>
                <p className="flex items-center gap-2">
                    <span>Get 20 Credits for Free Today</span>
                    <svg
                        className="mt-px"
                        width="6"
                        height="9"
                        viewBox="0 0 6 9"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="m1 1 4 3.5L1 8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </p>
            </a>

            <h1 className="text-center text-[40px] leading-[48px] md:text-6xl md:leading-[70px] mt-4 font-semibold max-w-3xl">
                Turn your ideas into websites in seconds, with AI.
            </h1>

            <p className="text-center text-base max-w-md mt-2">
                Create, customize and publish faster than ever with intelligent
                design powered by AI.
            </p>

            <form
                onSubmit={onSubmitHandler}
                className="bg-white/10 max-w-2xl w-full rounded-xl p-4 mt-10 border border-emerald-600/70 focus-within:ring-2 ring-emerald-500 transition-all"
            >
                <textarea

                    onChange={(e) => setInput(e.target.value)}
                    className="bg-transparent text-lg outline-none text-gray-300 resize-none w-full"
                    rows={4}
                    placeholder={placeholder}
                    required
                />
                <button className="ml-auto flex text-lg items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 rounded-md px-4 py-2">
                    {!loading ? (
                        "✦ Create with AI"
                    ) : (
                        <>
                            Creating{" "}
                            <Loader2Icon className="animate-spin size-4 text-white" />
                        </>
                    )}
                </button>
            </form>

            <div className="brightness-0 invert flex flex-wrap items-center justify-center gap-16 md:gap-20 mx-auto mt-16">
                <img
                    className="max-w-28 md:max-w-32"
                    src="/src/assets/driftlab.svg"
                    alt="Framer logo"
                />
                <img
                    className="max-w-28 md:max-w-32"
                    src="/src/assets/mapple.svg"
                    alt="Huawei logo"
                />
                <img
                    className="max-w-28 md:max-w-32"
                    src="/src/assets/novalink.svg"
                    alt="Instagram logo"
                />
                <img
                    className="max-w-28 md:max-w-32"
                    src="/src/assets/splash.svg"
                    alt="Microsoft logo"
                />
                <img
                    className="max-w-28 md:max-w-32"
                    src="/src/assets/layergrid.svg"
                    alt="Walmart logo"
                />
            </div>


        </section>
    );
};

export default Home;
