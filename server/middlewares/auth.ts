import { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";

import { auth } from "../lib/auth.js";

export const protect = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authorization = req.headers.authorization;

        if (authorization?.startsWith("Bearer ")) {
            const token = authorization.slice("Bearer ".length).trim();
            if (!token) {
                return res.status(401).json({ message: "Unauthorized User" });
            }

            const { payload } = await auth.api.verifyJWT({
                body: { token },
            });

            if (!payload?.sub) {
                return res.status(401).json({ message: "Unauthorized User" });
            }

            req.userId = payload.sub;
            return next();
        }

        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session || !session?.user) {
            return res.status(401).json({ message: "Unauthorized User" });
        }

        req.userId = session.user.id;

        next();
    } catch (error: any) {
        console.error("Error in protect middleware", error);
        return res.status(401).json({ message: error.message || error.code });
    }
};
