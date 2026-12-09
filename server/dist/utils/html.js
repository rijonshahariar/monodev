export const extractHtmlDocument = (code) => {
    const match = code.match(/<!DOCTYPE\s+html\b[\s\S]*?<\/html\s*>/i);
    return match?.[0] ?? null;
};
