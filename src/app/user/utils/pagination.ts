import { PaginationQueryDto } from "../dto/dto.js";

// Same rules as the post and comment modules: page >= 1, limit 1..50 (default 10).
export function paginate(query: PaginationQueryDto) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
    return { page, limit, skip: (page - 1) * limit };
}
