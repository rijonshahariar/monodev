import {
    BotIcon,
    EyeIcon,
    Loader2Icon,
    SendIcon,
    UserIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import type { Message, Project, Version } from "../types";

interface SidebarProps {
    isMenuOpen: boolean;
    project: Project;
    setProject: (project: Project) => void;
    isGenerating: boolean;
    setIsGenerating: (isGenerating: boolean) => void;
}

const Sidebar = ({
    isMenuOpen,
    project,
    setProject,
    isGenerating,
    setIsGenerating,
}: SidebarProps) => {
    const messageRef = useRef<HTMLDivElement>(null);
    const [input, setInput] = useState("");

    const handleRollback = (versionId: string) => {
        void versionId;
        toast.info("Demo mode: rollback is disabled without backend access.");
    };

    const handleRevisions = (e: FormEvent) => {
        e.preventDefault();

        if (!input.trim()) return;

        toast.info("Demo mode: project revisions are disabled without backend access.");
        setInput("");
        setIsGenerating(false);
    };

    useEffect(() => {
        if (messageRef.current) {
            messageRef.current.scrollIntoView({
                behavior: "smooth",
            });
        }
    }, [project.conversation.length, isGenerating]);

    return (
        <div
            className={`h-full sm:max-w-sm rounded-xl bg-gray-900 border-gray-800 transition-all ${
                isMenuOpen ? "max-sm:w-0 overflow-hidden" : "w-full"
            }`}
        >
            <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto no-scrollbar px-3 flex flex-col gap-4">
                    {[...project.conversation, ...project.versions]
                        .sort(
                            (a, b) =>
                                new Date(a.timestamp).getTime() -
                                new Date(b.timestamp).getTime()
                        )
                        .map((item) => {
                            const isMessage = "content" in item;

                            if (isMessage) {
                                const msg = item as Message;
                                const isUser = msg.role === "user";
                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex items-start gap-3 ${
                                            isUser
                                                ? "justify-end"
                                                : "justify-start"
                                        }`}
                                    >
                                        {!isUser && (
                                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-emerald-600 to-emerald-700 flex items-center justify-center">
                                                <BotIcon className="size-5 text-white" />
                                            </div>
                                        )}

                                        <div
                                            className={`max-w-[80%] p-2 px-4 rounded-2xl shadow-sm text-sm mt-5 leading-relaxed ${
                                                isUser
                                                    ? "bg-linear-to-r from-emerald-900 to-emerald-600 text-white rounded-tr-none"
                                                    : "rounded-tl-none bg-gray-800 text-gray-100"
                                            }`}
                                        >
                                            {msg.content}
                                        </div>

                                        {isUser && (
                                            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                                                <UserIcon className="size-5 text-white" />
                                            </div>
                                        )}
                                    </div>
                                );
                            } else {
                                const ver = item as Version;
                                return (
                                    <div
                                        key={ver.id}
                                        className="w-4/5 mx-auto my-2 p-3 rounded-xl bg-gray-800 text-gray-100 shadow flex flex-col gap-2"
                                    >
                                        <div className="text-xs font-medium">
                                            Code Updated <br />
                                            <span className="text-gray-500 text-xs font-normal">
                                                {new Date(
                                                    ver.timestamp
                                                ).toLocaleString()}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            {project.current_version_index ===
                                            ver.id ? (
                                                <button className="px-3 py-1 rounded-md text-xs bg-gray-700">
                                                    Current Version
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        handleRollback(ver.id)
                                                    }
                                                    className="px-3 py-1 rounded-md text-xs bg-emerald-500 hover:bg-emerald-600 text-white"
                                                >
                                                    Rollback to this version
                                                </button>
                                            )}
                                            <Link
                                                to={`/preview/${project.id}/${ver.id}`}
                                                target="_blank"
                                            >
                                                <EyeIcon className="size-6 p-1 bg-gray-700 hover:bg-indigo-500 transition-colors rounded" />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            }
                        })}

                    {isGenerating && (
                        <div className="flex items-start gap-3 justify-start">
                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-emerald-600 to-emerald-700 flex items-center justify-center">
                                <BotIcon className="size-5 text-white" />
                            </div>
                            <div className="flex gap-1.5 h-full items-end">
                                <span
                                    className="size-2 rounded-full animate-bounce bg-gray-600"
                                    style={{ animationDelay: "0s" }}
                                />
                                <span
                                    className="size-2 rounded-full animate-bounce bg-gray-600"
                                    style={{ animationDelay: "0.2s" }}
                                />
                                <span
                                    className="size-2 rounded-full animate-bounce bg-gray-600"
                                    style={{ animationDelay: "0.4s" }}
                                />
                            </div>
                        </div>
                    )}
                    <div ref={messageRef} />
                </div>

                <form onSubmit={handleRevisions} className="m-3 relative">
                    <div className="flex items-center gap-2">
                        <textarea
                            onChange={(e) => setInput(e.target.value)}
                            value={input}
                            rows={4}
                            placeholder="Describe your website or request changes..."
                            className="flex-1 p-3 rounded-xl resize-none text-sm outline-none ring ring-gray-700 focus:ring-emerald-500 bg-gray-800 text-gray-100 placeholder-gray-400 transition-all"
                            disabled={isGenerating}
                        />
                        <button
                            disabled={isGenerating || !input.trim()}
                            className="absolute bottom-2.5 right-2.5 rounded-full p-1 bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white transition-colors disabled:opacity-60"
                        >
                            {isGenerating ? (
                                <Loader2Icon className="size-7 p-1.5 animate-spin text-white" />
                            ) : (
                                <SendIcon className="size-7 p-1.5 text-white" />
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Sidebar;
