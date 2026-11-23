import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
    dummyProjects,
    getDummyProjectConversation,
} from "../assets/assets";
import { Loader2Icon } from "lucide-react";
import ProjectPreview from "../components/ProjectPreview";
import type { Project } from "../types";

const View = () => {
    const { projectId } = useParams();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!projectId) {
            setLoading(false);
            return;
        }

        const localProject = dummyProjects.find((project) => project.id === projectId);
        const projectWithConversation = localProject
            ? {
                  ...localProject,
                  conversation: getDummyProjectConversation(localProject.id),
              }
            : null;

        setCode(projectWithConversation?.current_code || "");
        setLoading(false);
    }, [projectId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2Icon className="size-7 animate-spin text-indigo-200" />
            </div>
        );
    }

    return (
        <div className="h-screen">
            {code && (
                <ProjectPreview
                    project={{ current_code: code } as Project}
                    isGenerating={false}
                    showEditorPanel={false}
                />
            )}
        </div>
    );
};

export default View;
