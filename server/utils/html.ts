export const extractHtmlDocument = (code: string): string | null => {
    const match = code.match(/<!DOCTYPE\s+html\b[\s\S]*?<\/html\s*>/i);
    return match?.[0] ?? null;
};
