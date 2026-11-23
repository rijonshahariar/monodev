import { Loader2Icon } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import ProjectPreview from "../components/ProjectPreview";
import type { Project } from "../types";
import {
    dummyProjects,
    getDummyProjectConversation,
} from "../assets/assets";

const Preview = () => {
    const { projectId, versionId } = useParams();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const project = dummyProjects.find((item) => item.id === projectId);

        if (!project) {
            setLoading(false);
            return;
        }

        const projectWithConversation = {
            ...project,
            conversation: getDummyProjectConversation(project.id),
        };

        let nextCode = projectWithConversation.current_code;

        // if (versionId && project.versions?.length) {
        //     const version = project.versions.find((item) => item.id === versionId);
        //     if (version) {
        //         nextCode = version.code;
        //     }
        // }

        setCode(nextCode || "");
        setLoading(false);
    }, [projectId, versionId]);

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

export default Preview;
