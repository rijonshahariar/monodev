import { useCallback, useEffect, useState } from "react";
import {
    DownloadIcon,
    EllipsisIcon,
    ExternalLinkIcon,
    LinkIcon,
    Loader2Icon,
    PencilIcon,
    PlusIcon,
    Trash2Icon,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import type { Project } from "../types";
import api from "@/config/axios";
import { authClient } from "@/lib/auth-client";
import {
    fetchCachedData,
    getCachedData,
    invalidateCachedData,
} from "@/lib/data-cache";

const MY_PROJECTS_CACHE_PREFIX = "my-projects:";
const MY_PROJECTS_CACHE_TTL_MS = 60 * 1000;

const formatRelativeDate = (dateValue: string) => {
    const timestamp = new Date(dateValue).getTime();
    if (Number.isNaN(timestamp)) return "";

    const elapsedSeconds = (timestamp - Date.now()) / 1000;
    const relativeTime = new Intl.RelativeTimeFormat(undefined, {
        numeric: "auto",
    });
    const units: [number, Intl.RelativeTimeFormatUnit][] = [
        [31536000, "year"],
        [2592000, "month"],
        [604800, "week"],
        [86400, "day"],
        [3600, "hour"],
        [60, "minute"],
        [1, "second"],
    ];

    const [unitSeconds, unit] =
        units.find(([seconds]) => Math.abs(elapsedSeconds) >= seconds) ??
        units[units.length - 1];

    return relativeTime.format(
        Math.round(elapsedSeconds / unitSeconds),
        unit
    );
};

const MyProjects = () => {
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<Project[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const navigate = useNavigate();
    const { data: session, isPending } = authClient.useSession();

    const fetchProjects = useCallback(async () => {
        if (!session?.user?.id) return;

        const cacheKey = `${MY_PROJECTS_CACHE_PREFIX}${session.user.id}:page:${page}`;
        const cached = getCachedData<{
            projects: Project[];
            totalPages: number;
        }>(cacheKey);

        if (cached) {
            setProjects(cached.projects);
            setTotalPages(cached.totalPages);
            setLoading(false);
        }

        try {
            const result = await fetchCachedData(
                cacheKey,
                async () => {
                    const { data } = await api.get("/api/user/projects", {
                        params: { page },
                    });
                    return {
                        projects: data.projects as Project[],
                        totalPages: data.pagination.totalPages as number,
                    };
                },
                MY_PROJECTS_CACHE_TTL_MS
            );
            setProjects(result.projects);
            setTotalPages(result.totalPages);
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
    }, [page, session?.user?.id]);

    const deleteProject = async (projectId: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );
        if (!confirmed) return;

        try {
            const { data } = await api.delete(
                `/api/project/delete/${projectId}`
            );

            toast.success(data.message);
            invalidateCachedData(MY_PROJECTS_CACHE_PREFIX);
            if (projects.length === 1 && page > 1) {
                setLoading(true);
                setPage((current) => current - 1);
            } else {
                setLoading(true);
                await fetchProjects();
            }
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                    error.message ||
                    "Something went wrong"
            );
            console.error(error);
        }
    };

    const renameProject = async (project: Project) => {
        const name = window.prompt("Enter a new project name", project.name);
        if (name === null || !name.trim()) return;

        try {
            const { data } = await api.put(
                `/api/project/rename/${project.id}`,
                { name }
            );
            setProjects((currentProjects) =>
                currentProjects.map((currentProject) =>
                    currentProject.id === project.id
                        ? { ...currentProject, name: name.trim() }
                        : currentProject
                )
            );
            invalidateCachedData(MY_PROJECTS_CACHE_PREFIX);
            toast.success(data.message);
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                    error.message ||
                    "Something went wrong"
            );
            console.error(error);
        }
    };

    const copyProjectLink = async (projectId: string) => {
        try {
            await navigator.clipboard.writeText(
                `${window.location.origin}/projects/${projectId}`
            );
            toast.success("Project link copied");
        } catch (error: any) {
            toast.error(error.message || "Unable to copy project link");
            console.error(error);
        }
    };

    const downloadProject = (project: Project) => {
        if (!project.current_code) {
            toast.error("There is no project code to download");
            return;
        }

        const url = URL.createObjectURL(
            new Blob([project.current_code], { type: "text/html" })
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "index.html";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    useEffect(() => {
        if (session?.user && !isPending) {
            fetchProjects();
        } else if (!isPending && !session?.user) {
            navigate("/");
            toast.info("Please login to view your project");
        }
    }, [session?.user, isPending, navigate, fetchProjects]);

    useEffect(() => {
        if (!openMenuId) return;

        const closeOnOutsideClick = (event: PointerEvent) => {
            const target = event.target;
            const menuContainer =
                target instanceof Element
                    ? target.closest<HTMLElement>("[data-project-menu]")
                    : null;

            if (menuContainer?.dataset.projectMenu !== openMenuId) {
                setOpenMenuId(null);
            }
        };

        document.addEventListener("pointerdown", closeOnOutsideClick);
        return () =>
            document.removeEventListener("pointerdown", closeOnOutsideClick);
    }, [openMenuId]);

    return (
        <main className="mx-auto min-h-[80vh] max-w-[1400px] px-4 py-10 md:px-8 lg:px-12">
            {loading ? (
                <div className="flex h-[60vh] items-center justify-center">
                    <Loader2Icon className="size-15 animate-spin text-emerald-500" />
                </div>
            ) : projects.length > 0 ? (
                <>
                <header className="mb-10 flex items-center justify-between gap-4">
                <h1 className="text-3xl font-semibold md:text-5xl">
                    My Projects
                </h1>
                <button
                    onClick={() => navigate("/")}
                    className="flex shrink-0 items-center gap-2 rounded bg-gradient-to-br from-emerald-500 to-emerald-600 px-3 py-2 text-white transition-all hover:opacity-90 active:scale-95 sm:px-5"
                >
                    <PlusIcon size={18} />
                    Create Project
                </button>
            </header>
                <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                        <article
                            key={project.id}
                            className={`group relative min-w-0 rounded-xl text-white ${
                                openMenuId === project.id ? "z-20" : ""
                            }`}
                        >
                            <Link
                                to={`/projects/${project.id}`}
                                aria-label={`Open ${project.name}`}
                                className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            />
                            <div className="pointer-events-none relative z-10">
                                <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#202023]">
                                    {project.current_code ? (
                                        <iframe
                                            title={`${project.name} preview`}
                                            srcDoc={project.current_code}
                                            className="pointer-events-none absolute left-0 top-0 h-[300%] w-[300%] origin-top-left"
                                            sandbox="allow-scripts allow-same-origin"
                                            style={{
                                                transform: "scale(0.339333)",
                                            }}
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-sm text-gray-500">
                                            No Preview Available
                                        </div>
                                    )}

                                    {/* <button
                                        type="button"
                                        aria-label={`Delete ${project.name}`}
                                        onClick={() =>
                                            void deleteProject(project.id)
                                        }
                                        className="pointer-events-auto absolute right-3 top-3 rounded-md border border-white/15 bg-black/50 p-2 text-gray-300 opacity-100 transition hover:border-red-400/50 hover:text-red-400 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                                    >
                                        <Trash2Icon size={18} />
                                    </button> */}
                                </div>

                                <div className="mt-3 flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="truncate font-medium">
                                            {project.name}
                                        </h2>
                                        <p className="mt-1 text-sm text-gray-400">
                                            {formatRelativeDate(
                                                project.createdAt
                                            )}
                                        </p>
                                    </div>

                                    <div
                                        data-project-menu={project.id}
                                        className="pointer-events-auto relative shrink-0"
                                    >
                                        <button
                                            type="button"
                                            aria-label={`More options for ${project.name}`}
                                            aria-expanded={
                                                openMenuId === project.id
                                            }
                                            onClick={() =>
                                                setOpenMenuId((current) =>
                                                    current === project.id
                                                        ? null
                                                        : project.id
                                                )
                                            }
                                            className="rounded-md p-2 text-gray-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                        >
                                            <EllipsisIcon size={20} />
                                        </button>

                                        {openMenuId === project.id && (
                                            <div
                                                role="menu"
                                                className="absolute right-0 top-full z-20 mt-1 w-52 rounded-lg border border-white/10 bg-[#1c1c1f] p-1.5 shadow-xl"
                                            >
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        navigate(
                                                            `/preview/${project.id}`
                                                        );
                                                    }}
                                                    className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-white/10"
                                                >
                                                    <ExternalLinkIcon
                                                        size={16}
                                                    />
                                                    Preview
                                                </button>
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        void renameProject(
                                                            project
                                                        );
                                                    }}
                                                    className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-white/10"
                                                >
                                                    <PencilIcon size={16} />
                                                    Rename
                                                </button>
                                                <div className="my-1 border-t border-white/10" />
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        void copyProjectLink(
                                                            project.id
                                                        );
                                                    }}
                                                    className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-white/10"
                                                >
                                                    <LinkIcon size={16} />
                                                    Copy link
                                                </button>
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        downloadProject(
                                                            project
                                                        );
                                                    }}
                                                    className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-white/10"
                                                >
                                                    <DownloadIcon size={16} />
                                                    Download
                                                </button>
                                                <div className="my-1 border-t border-white/10" />
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        void deleteProject(
                                                            project.id
                                                        );
                                                    }}
                                                    className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10"
                                                >
                                                    <Trash2Icon size={16} />
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                {totalPages > 1 && (
                    <nav
                        aria-label="Project pages"
                        className="mt-8 flex items-center justify-center gap-4"
                    >
                        <button
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                setPage((current) => current - 1);
                            }}
                            disabled={page <= 1}
                            className="rounded border border-white/15 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <span aria-live="polite">
                            Page {page} of {totalPages}
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                setPage((current) => current + 1);
                            }}
                            disabled={page >= totalPages}
                            className="rounded border border-white/15 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </nav>
                )}
                </>
            ) : (
                <div className="flex min-h-[60vh] flex-col items-center justify-center">
                    <h2 className="text-2xl font-semibold text-gray-300">
                        You have no projects yet!
                    </h2>
                    <button
                        onClick={() => navigate("/")}
                        className="mt-5 rounded-md bg-emerald-500 px-5 py-2 text-white transition hover:bg-emerald-600 active:scale-95"
                    >
                        Create New Project
                    </button>
                </div>
            )}
        </main>
    );
};

export default MyProjects;
