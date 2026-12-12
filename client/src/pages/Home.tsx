import FAQ from "@/components/FAQ";
import Features from "@/components/Features";
import api from "@/config/axios";
import { authClient } from "@/lib/auth-client";
import { invalidateCachedData } from "@/lib/data-cache";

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
            invalidateCachedData("my-projects:");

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

            <div className="flex flex-wrap items-center justify-center gap-2 px-2 py-2 mt-24 md:mt-30 rounded-full border border-white/15">
                <div className='flex items-center gap-2 rounded-full px-1.5'>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M5 4a.75.75 0 0 1 .738.616l.252 1.388A1.25 1.25 0 0 0 6.996 7.01l1.388.252a.75.75 0 0 1 0 1.476l-1.388.252A1.25 1.25 0 0 0 5.99 9.996l-.252 1.388a.75.75 0 0 1-1.476 0L4.01 9.996A1.25 1.25 0 0 0 3.004 8.99l-1.388-.252a.75.75 0 0 1 0-1.476l1.388-.252A1.25 1.25 0 0 0 4.01 6.004l.252-1.388A.75.75 0 0 1 5 4m7-3a.75.75 0 0 1 .72.544l.196.682c.118.415.443.74.858.858l.682.195a.75.75 0 0 1 0 1.442l-.682.195a1.25 1.25 0 0 0-.858.858l-.195.682a.75.75 0 0 1-1.442 0l-.195-.682a1.25 1.25 0 0 0-.858-.858l-.682-.195a.75.75 0 0 1 0-1.442l.682-.195a1.25 1.25 0 0 0 .858-.858l.195-.682a.75.75 0 0 1 .72-.544m-2 10a.75.75 0 0 1 .728.568.97.97 0 0 0 .704.704.75.75 0 0 1 0 1.456.97.97 0 0 0-.704.704.75.75 0 0 1-1.456 0 .97.97 0 0 0-.704-.704.75.75 0 0 1 0-1.456.97.97 0 0 0 .704-.704A.75.75 0 0 1 10 11" fill="#ffffff" /></svg>
                    <p className='text-sm text-emerald-300'>New</p>
                </div>
                <p className="text-sm flex items-center justify-center gap-2 pr-3">Mono 2.0 is here. <span className='text-emerald-300'>Try it now</span> <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M.75 5.582h10M6.861.75l3.889 4.835-3.889 4.835" stroke="#5ee9b5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></p>
            </div>

            <h1 className="text-center text-[40px] leading-[48px] md:text-6xl md:leading-[70px] mt-4 font-semibold max-w-3xl">
                Turn your ideas into websites in seconds, with AI.
            </h1>

            <p className="text-center text-base text-zinc-400 max-w-md mt-2">
                Create, customize and publish faster than ever with intelligent
                design powered by AI.
            </p>

            <form
                onSubmit={onSubmitHandler}
                className="bg-white/10 max-w-4xl w-full rounded-xl p-4 mt-10 border border-emerald-600/70 focus-within:ring-2 ring-emerald-500 transition-all"
            >
                <textarea

                    onChange={(e) => setInput(e.target.value)}
                    className="bg-transparent text-lg outline-none text-gray-300 resize-none w-full"
                    rows={4}
                    placeholder={placeholder}
                    required
                />
                <button className="ml-auto flex text-lg items-center gap-2 bg-gradient-to-r from-emerald-700 to-emerald-500 hover:from-emerald-600 hover:to-emerald-700 transition duration-500 rounded-lg px-4 py-2">
                    {!loading ? (
                        <svg viewBox="0 0 576 512" className="h-8 w-5" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M234.7 42.7L197 56.8c-3 1.1-5 4-5 7.2s2 6.1 5 7.2l37.7 14.1L248.8 123c1.1 3 4 5 7.2 5s6.1-2 7.2-5l14.1-37.7L315 71.2c3-1.1 5-4 5-7.2s-2-6.1-5-7.2L277.3 42.7 263.2 5c-1.1-3-4-5-7.2-5s-6.1 2-7.2 5L234.7 42.7zM46.1 395.4c-18.7 18.7-18.7 49.1 0 67.9l34.6 34.6c18.7 18.7 49.1 18.7 67.9 0L529.9 116.5c18.7-18.7 18.7-49.1 0-67.9L495.3 14.1c-18.7-18.7-49.1-18.7-67.9 0L46.1 395.4zM484.6 82.6l-105 105-23.3-23.3 105-105 23.3 23.3zM7.5 117.2C3 118.9 0 123.2 0 128s3 9.1 7.5 10.8L64 160l21.2 56.5c1.7 4.5 6 7.5 10.8 7.5s9.1-3 10.8-7.5L128 160l56.5-21.2c4.5-1.7 7.5-6 7.5-10.8s-3-9.1-7.5-10.8L128 96 106.8 39.5C105.1 35 100.8 32 96 32s-9.1 3-10.8 7.5L64 96 7.5 117.2zm352 256c-4.5 1.7-7.5 6-7.5 10.8s3 9.1 7.5 10.8L416 416l21.2 56.5c1.7 4.5 6 7.5 10.8 7.5s9.1-3 10.8-7.5L480 416l56.5-21.2c4.5-1.7 7.5-6 7.5-10.8s-3-9.1-7.5-10.8L480 352l-21.2-56.5c-1.7-4.5-6-7.5-10.8-7.5s-9.1 3-10.8 7.5L416 352l-56.5 21.2z"
                                fill="#ffffff"
                            ></path>
                        </svg>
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

            <div className="relative hidden md:block mt-14 w-full max-w-[950px] lg:max-w-5xl px-4">
                <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[100%] max-w-6xl h-34 bg-emerald-500 blur-[100px] z-0"></div>
                <img style={{ transform: "perspective(1000px) rotateX(30deg) scale(0.9)" }} className="relative z-10 w-full origin-top rounded-xl object-cover object-top transition-all duration-300 ease-out" src={"/hero_image.png"} alt="" />
            </div>
            <Features />
            <FAQ />
        </section>
    );
};



export default Home;
