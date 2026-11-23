import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowBigDownDashIcon,
    FullscreenIcon,
    LaptopIcon,
    Loader2Icon,
    MessageSquareIcon,
    SmartphoneIcon,
    TabletIcon,
    XIcon,
} from "lucide-react";

import {
    dummyProjects,
    getDummyProjectConversation,
} from "../assets/assets";
import type { Project } from "../types";
import Sidebar from "../components/Sidebar";
import ProjectPreview, {
    type ProjectPreviewRef,
} from "../components/ProjectPreview";

const Projects = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [device, setDevice] = useState<"phone" | "tablet" | "desktop">
        ("desktop");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const previewRef = useRef<ProjectPreviewRef>(null);

    useEffect(() => {
        if (!projectId) {
            setLoading(false);
            return;
        }

        const localProject = dummyProjects.find((item) => item.id === projectId);
        setProject(
            localProject
                ? {
                      ...localProject,
                      conversation: getDummyProjectConversation(localProject.id),
                  }
                : null
        );
        setLoading(false);
    }, [projectId]);

    const downloadCode = () => {
        const code = previewRef.current?.getCode() || project?.current_code;
        if (!code) return;

        const element = document.createElement("a");
        const file = new Blob([code], { type: "text/html" });
        element.href = URL.createObjectURL(file);
        element.download = "index.html";
        document.body.appendChild(element);
        element.click();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2Icon className="size-7 animate-spin text-violet-700" />
            </div>
        );
    }

    if (!project) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-white">
                <h1 className="text-2xl font-semibold">Project not found</h1>
                <button
                    onClick={() => navigate("/projects")}
                    className="mt-4 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 transition-colors"
                >
                    Back to My Projects
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen w-full bg-gray-900 text-white">
            <div className="flex max-sm:flex-col sm:items-center gap-4 px-4 py-2 no-scrollbar">
                <div className="flex items-center gap-2 sm:min-w-90 text-nowrap">
                    <img
                        src="/favicon.svg"
                        alt="Logo"
                        className="h-6 cursor-pointer"
                        onClick={() => navigate("/")}
                    />
                    <div className="max-w-64 sm:max-w-xs">
                        <p className="text-sm text-medium capitalize truncate">
                            {project.name}
                        </p>
                        <p className="text-xs text-gray-400 -mt-0.5">
                            Local demo preview
                        </p>
                    </div>
                    <div className="sm:hidden flex flex-1 justify-end">
                        {isMenuOpen ? (
                            <MessageSquareIcon
                                className="size-6 cursor-pointer"
                                onClick={() => setIsMenuOpen(false)}
                            />
                        ) : (
                            <XIcon
                                className="size-6 cursor-pointer"
                                onClick={() => setIsMenuOpen(true)}
                            />
                        )}
                    </div>
                </div>

                <div className="hidden sm:flex gap-2 bg-gray-950 p-1.5 rounded-md">
                    <SmartphoneIcon
                        onClick={() => setDevice("phone")}
                        className={`size-6 p-1 rounded cursor-pointer ${
                            device === "phone" ? "bg-gray-700" : ""
                        }`}
                    />
                    <TabletIcon
                        onClick={() => setDevice("tablet")}
                        className={`size-6 p-1 rounded cursor-pointer ${
                            device === "tablet" ? "bg-gray-700" : ""
                        }`}
                    />
                    <LaptopIcon
                        onClick={() => setDevice("desktop")}
                        className={`size-6 p-1 rounded cursor-pointer ${
                            device === "desktop" ? "bg-gray-700" : ""
                        }`}
                    />
                </div>

                <div className="flex items-center justify-end flex-1 gap-3 text-xs sm:text-sm">
                    <Link
                        to={`/preview/${projectId}`}
                        target="_blank"
                        className="flex items-center gap-2 px-4 py-1 rounded sm:rounded-sm border border-gray-700 hover:bg-gray-500 transition-colors"
                    >
                        <FullscreenIcon size={16} /> Preview
                    </Link>
                    <button
                        onClick={downloadCode}
                        className="bg-linear-to-br from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white px-3.5 py-1 flex items-center gap-2 rounded sm:rounded-sm transition-colors"
                    >
                        <ArrowBigDownDashIcon size={16} /> Download
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-auto">
                <Sidebar
                    isMenuOpen={isMenuOpen}
                    isGenerating={isGenerating}
                    setIsGenerating={setIsGenerating}
                    project={project}
                    setProject={setProject}
                />
                <div className="flex-1 p-2 pl-0">
                    <ProjectPreview
                        ref={previewRef}
                        project={project}
                        isGenerating={isGenerating}
                        device={device}
                    />
                </div>
            </div>
        </div>
    );
};

export default Projects;
