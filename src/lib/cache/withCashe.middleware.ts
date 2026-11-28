import type { NextFunction, Request, RequestHandler, Response } from "express";
import { cacheProvider } from "./init.js";

export function withCache(ttl: number = 3600): RequestHandler {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {

        const key = `${req.method}:${req.originalUrl}`;
        const cached = await cacheProvider.get(key);
        if (cached) {
            res.setHeader('X-Cache', 'HIT');
            res.json(JSON.parse(cached));
            return;
        }

        const originalJson = res.json.bind(res);

        res.json = ((body: unknown): Response => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                void cacheProvider.set(key, JSON.stringify(body), ttl);
                res.setHeader('X-Cache', 'MISS');
            }
            return originalJson(body);
        }) as Response['json'];

        next();
    };
}
