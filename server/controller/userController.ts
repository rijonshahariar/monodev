import { Request, Response } from "express";
import Stripe from "stripe";
import "dotenv/config";

import prisma from "../lib/prisma.js";
import {
    OPENROUTER_MODEL,
    OPENROUTER_REASONING,
    createOpenRouterChatCompletion,
} from "../config/openai.js";
import { extractHtmlDocument } from "../utils/html.js";

// Get the user credits
export const getUserCredits = async (req: Request, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const user = await prisma.user.findUnique({
            where: {
                id: userId,
            },
        });

        if (!user) {
            return res.status(404).json({ message: "User Not Found" });
        }

        res.json({ credits: user?.credits });
    } catch (error: any) {
        console.error(
            "Error in getUserCredits controller",
            error.message || error.code
        );
        return res.status(500).json({ message: error.message || error.code });
    }
};

export const getUserTransactions = async (req: Request, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const transactions = await prisma.transaction.findMany({
            where: {
                userId,
                isPaid: true,
            },
            orderBy: {
                createdAt: "desc",
            },
            select: {
                id: true,
                planId: true,
                amount: true,
                credits: true,
                createdAt: true,
            },
        });

        return res.json({ transactions });
    } catch (error: any) {
        console.error(
            "Error in getUserTransactions controller",
            error.message || error.code
        );
        return res.status(500).json({ message: error.message || error.code });
    }
};

// Create a new project
export const createUserProject = async (req: Request, res: Response) => {
    const userId = req.userId;
    let creditsDeducted = false;

    try {
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { initial_prompt } = req.body;

        const user = await prisma.user.findUnique({
            where: {
                id: userId,
            },
        });

        if (!user) {
            return res.status(404).json({ message: "User Not Found" });
        }

        if (user && user.credits < 5) {
            return res
                .status(403)
                .json({ message: "Add more credits to create a project" });
        }

        // Create a new project
        const project = await prisma.websiteProject.create({
            data: {
                name:
                    initial_prompt.length > 50
                        ? initial_prompt.substring(0, 47) + "..."
                        : initial_prompt,
                initial_prompt,
                userId,
            },
        });

        // Update users total creation
        await prisma.user.update({
            where: {
                id: userId,
            },
            data: {
                totalCreation: {
                    increment: 1,
                },
            },
        });

        await prisma.conversation.create({
            data: {
                role: "user",
                content: initial_prompt,
                projectId: project.id,
            },
        });

        await prisma.user.update({
            where: {
                id: userId,
            },
            data: {
                credits: {
                    decrement: 5,
                },
            },
        });
        creditsDeducted = true;

        res.json({ projectId: project.id });

        // Enhance user prompt
        const promptEnhanceResponse = await createOpenRouterChatCompletion({
            model: OPENROUTER_MODEL,
            reasoning: OPENROUTER_REASONING,
            messages: [
                {
                    role: "system",
                    content: `
                    You are a prompt enhancement specialist. Take the user's website request and expand it into a detailed, comprehensive prompt that will help create the best possible website.

                    Enhance this prompt by:
                    1. Adding specific design details (layout, color scheme, typography)
                    2. Specifying key sections and features
                    3. Describing the user experience and interactions
                    4. Including modern web design best practices
                    5. Mentioning responsive design requirements
                    6. Adding any missing but important elements
                
                    Return ONLY the enhanced prompt, nothing else. Make it detailed but concise (2-3 paragraphs max).`,
                },
                {
                    role: "user",
                    content: initial_prompt,
                },
            ],
        });

        const enhancedPrompt = promptEnhanceResponse.choices[0].message.content;

        await prisma.conversation.create({
            data: {
                role: "assistant",
                content: `I have enhanced your prompt to:\n\n"${enhancedPrompt}"`,
                projectId: project.id,
            },
        });

        await prisma.conversation.create({
            data: {
                role: "assistant",
                content: "Now generating your website...",
                projectId: project.id,
            },
        });

        // Generating website code
        const codeGenerationResponse = await createOpenRouterChatCompletion({
            model: OPENROUTER_MODEL,
            reasoning: OPENROUTER_REASONING,
            messages: [
                {
                    role: "system",
                    content: `
                    You are an expert web developer. Create a complete, production-ready, single-page website based on this request: "${enhancedPrompt}"

                    CRITICAL REQUIREMENTS:
                    - You MUST output valid HTML ONLY. 
                    - Use Tailwind CSS for ALL styling
                    - Include this EXACT script in the <head>: <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
                    - Use Tailwind utility classes extensively for styling, animations, and responsiveness
                    - Make it fully functional and interactive with JavaScript in <script> tag before closing </body>
                    - Use modern, beautiful design with great UX using Tailwind classes
                    - Make it responsive using Tailwind responsive classes (sm:, md:, lg:, xl:)
                    - Use Tailwind animations and transitions (animate-*, transition-*)
                    - Include all necessary meta tags
                    - Use Google Fonts CDN if needed for custom fonts
                    - Use placeholder images from https://placehold.co/600x400
                    - Use Tailwind gradient classes for beautiful backgrounds
                    - Make sure all buttons, cards, and components use Tailwind styling

                    CRITICAL HARD RULES:
                    1. You MUST put ALL output ONLY into message.content.
                    2. You MUST NOT place anything in "reasoning", "analysis", "reasoning_details", or any hidden fields.
                    3. You MUST NOT include internal thoughts, explanations, analysis, comments, or markdown.
                    4. Do NOT include markdown, explanations, notes, or code fences.
                    5. Return the Code Only, nothing else and no extra texts at the beginning or end.
                    6. Do not include any explanations or additional text.
                    The HTML should be complete and ready to render as-is with Tailwind CSS.`,
                },
                {
                    role: "user",
                    content: enhancedPrompt || "",
                },
            ],
        });

        const code = codeGenerationResponse.choices[0].message.content || "";
        const htmlCode = extractHtmlDocument(code);

        if (!htmlCode) {
            await prisma.conversation.create({
                data: {
                    role: "assistant",
                    content: "Unable to generate valid HTML, please try again.",
                    projectId: project.id,
                },
            });

            await prisma.user.update({
                where: {
                    id: userId,
                },
                data: {
                    credits: {
                        increment: 5,
                    },
                },
            });
                creditsDeducted = false;

            return res
                .status(502)
                .json({ message: "Unable to generate valid HTML" });
        }

        // Create version for the project
        const version = await prisma.version.create({
            data: {
                code: htmlCode,
                description: "Initial version",
                projectId: project.id,
            },
        });

        await prisma.conversation.create({
            data: {
                role: "assistant",
                content:
                    "I have created your website! You can now preview it and request any changes.",
                projectId: project.id,
            },
        });

        await prisma.websiteProject.update({
            where: {
                id: project.id,
            },
            data: {
                current_code: htmlCode,
                current_version_index: version.id,
            },
        });

        return res.json({ projectId: project.id });
    } catch (error: any) {
        if (creditsDeducted && userId) {
            await prisma.user.update({
                where: {
                    id: userId,
                },
                data: {
                    credits: {
                        increment: 5,
                    },
                },
            });
        }

        console.error(
            "Error in createUserProject controller",
            error.message || error.code
        );

        return res.status(500).json({ message: error.message || error.code });
    }
};

// Get a single user project
export const getUserProject = async (req: Request, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { projectId } = req.params;

        if (!projectId) {
            return res.status(400).json({ message: "Project ID is required" });
        }

        const project = await prisma.websiteProject.findUnique({
            where: {
                id: projectId,
                userId,
            },
            include: {
                conversation: {
                    orderBy: {
                        timestamp: "asc",
                    },
                },
                versions: {
                    orderBy: {
                        timestamp: "asc",
                    },
                },
            },
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        res.json({ project });
    } catch (error: any) {
        console.error("Error in getUserProject controller", error);
        return res.status(500).json({ message: error.message || error.code });
    }
};

// Get all user projects
export const getUserProjects = async (req: Request, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const rawPage = req.query.page;
        if (typeof rawPage !== "undefined" && typeof rawPage !== "string") {
            return res.status(400).json({ message: "Invalid page number" });
        }

        const requestedPage = rawPage === undefined ? 1 : Number(rawPage);
        if (!Number.isSafeInteger(requestedPage) || requestedPage < 1) {
            return res.status(400).json({ message: "Invalid page number" });
        }

        const pageSize = 6;
        const totalProjects = await prisma.websiteProject.count({
            where: { userId },
        });
        const totalPages = Math.ceil(totalProjects / pageSize);
        const page = Math.min(requestedPage, Math.max(totalPages, 1));
        const projects = await prisma.websiteProject.findMany({
            where: {
                userId,
            },
            select: {
                id: true,
                name: true,
                current_code: true,
                createdAt: true,
            },
            orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * pageSize,
            take: pageSize,
        });

        res.set("Cache-Control", "private, no-store");
        res.json({
            projects,
            pagination: { page, pageSize, totalProjects, totalPages },
        });
    } catch (error: any) {
        console.error("Error in getUserProjects controller", error);
        return res.status(500).json({ message: error.message || error.code });
    }
};

// Toggle project publish
export const togglePublish = async (req: Request, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { projectId } = req.params;

        if (!projectId) {
            return res.status(400).json({ message: "Project ID is required" });
        }

        const project = await prisma.websiteProject.findUnique({
            where: {
                id: projectId,
                userId,
            },
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        await prisma.websiteProject.update({
            where: {
                id: projectId,
            },
            data: {
                isPublished: !project.isPublished,
            },
        });

        res.json({
            message: project.isPublished
                ? "Project Unpublished"
                : "Project Published",
        });
    } catch (error: any) {
        console.error("Error in togglePublish controller", error);
        return res.status(500).json({ message: error.message || error.code });
    }
};

// To purchase credits
export const purchaseCredits = async (req: Request, res: Response) => {
    try {
        interface Plan {
            credits: number;
            amount: number;
        }

        const plans = {
            basic: { credits: 100, amount: 5 },
            pro: { credits: 400, amount: 19 },
            enterprise: { credits: 1000, amount: 49 },
        };

        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { planId } = req.body as { planId: keyof typeof plans };
        const origin = req.headers.origin as string;

        const plan: Plan = plans[planId];
        if (!plan) {
            return res.status(400).json({ message: "Plan not found" });
        }

        const transaction = await prisma.transaction.create({
            data: {
                userId: userId!,
                planId: req.body.planId,
                amount: plan.amount,
                credits: plan.credits,
            },
        });

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/loading`,
            cancel_url: `${origin}`,
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: `Monodev Subscription - ${plan.credits} credits`,
                        },
                        unit_amount: Math.floor(transaction.amount) * 100,
                    },
                    quantity: 1,
                },
            ],
            mode: "payment",
            metadata: {
                transactionId: transaction.id,
                appId: "ai-site-builder",
            },
            expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // Expires in 30 minutes
        });

        if (!session.url) {
            return res.status(500).json({ message: "Failed to create checkout session" });
        }
        res.json({ payment_link: session.url });
    } catch (error: any) {
        console.error("Error in purchaseCredits controller", error);
        return res.status(500).json({ message: error.message || error.code });
    }
};
