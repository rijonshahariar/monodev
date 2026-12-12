import { useEffect, useState } from "react";
import { Loader2Icon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import type { Project } from "../types";
import api from "@/config/axios";
import {
    fetchCachedData,
    getCachedData,
} from "@/lib/data-cache";

const COMMUNITY_CACHE_KEY = "community:projects";
const COMMUNITY_CACHE_TTL_MS = 60 * 1000;

const Community = () => {
    const cachedProjects = getCachedData<Project[]>(COMMUNITY_CACHE_KEY);
    const [loading, setLoading] = useState(!cachedProjects);
    const [projects, setProjects] = useState<Project[]>(cachedProjects ?? []);
    const navigate = useNavigate();

    const fetchProjects = async () => {
        try {
            const data = await fetchCachedData(
                COMMUNITY_CACHE_KEY,
                async () => {
                    const response = await api.get(`/api/project/published`);
                    return response.data.projects as Project[];
                },
                COMMUNITY_CACHE_TTL_MS
            );
            setProjects(data);
            setLoading(false);
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                    error.message ||
                    "Something went wrong"
            );
            console.error(error);
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchProjects();
    }, []);

    const formatDaysAgo = (dateString: string) => {
        const created = new Date(dateString).getTime();
        const diffInDays = Math.max(
            1,
            Math.floor((Date.now() - created) / (1000 * 60 * 60 * 24))
        );
        return `${diffInDays} days ago`;
    };

    return (
        <>
            <div className="px-4 md:px-16 lg:px-24 xl:px-32">
                {loading ? (
                    <div className="flex items-center justify-center h-[80vh]">
                        <Loader2Icon className="size-15 animate-spin text-emerald-700" />
                    </div>
                ) : projects.length > 0 ? (
                    <div className="py-10 min-h-[80vh]">
                        <div className="flex items-center justify-between mb-12">
                            <h1 className="text-[40px] leading-[48px] md:text-6xl md:leading-[70px] mt-4 font-semibold max-w-3xl">
                                Published Projects from the <span className="text-emerald-500">Community</span>
                            </h1>

                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                            {projects.map((project: Project) => (
                                <Link
                                    to={`/view/${project.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    key={project.id}
                                    className="group relative mx-auto block w-full  overflow-hidden rounded-2xl border border-gray-700/80 bg-gray-900/70 shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-[0_20px_40px_rgba(99,102,241,0.18)]"
                                >
                                    <div className="relative h-[310px] w-full overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-950">
                                        {project.current_code ? (
                                            <iframe
                                                srcDoc={project.current_code}
                                                className="absolute inset-0 h-[800px] w-[1200px] origin-top-left scale[0.5] md:scale-[0.25] cursor-pointer select-none pointer-events-none"
                                                sandbox="allow-scripts allow-same-origin"
                                                title={project.name}
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                                No Preview Available
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                                        <div className="absolute inset-x-0 bottom-0 p-3">
                                            <h2 className="mb-3 line-clamp-2 text-base font-semibold text-white">
                                                {project.name}
                                            </h2>

                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[11px] font-bold text-black shadow-md">
                                                        {project?.user?.name?.slice(0, 1) || "U"}
                                                    </span>
                                                </div>

                                                <span className="text-xs font-medium text-gray-300">
                                                    {formatDaysAgo(project.createdAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-[80vh]">
                        <h1 className="text-3xl font-semibold text-gray-300">
                            No projects published yet!
                        </h1>
                        <button
                            onClick={() => navigate("/")}
                            className="text-white px-5 py-2 mt-5 rounded-md bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-all"
                        >
                            Create New Project
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default Community;
