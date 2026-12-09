import axios from "axios";

export const getSettingsErrorMessage = (error: unknown) => {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        if (error.response?.status === 401) {
            return "Sign in to view this section.";
        }

        return (
            error.response?.data?.message ||
            error.message ||
            "Unable to load this section."
        );
    }

    return error instanceof Error
        ? error.message
        : "Unable to load this section.";
};
