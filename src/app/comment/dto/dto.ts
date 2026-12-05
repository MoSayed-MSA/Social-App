export interface CreateCommentDto {
    postId: string;
    userId: string;
    content: string;
}

export interface UpdateCommentDto {
    commentId: string;
    userId: string;
    content: string;
}

export interface GetCommentDto {
    commentId: string;
    userId: string;
}

export interface DeleteCommentDto {
    commentId: string;
    userId: string;
}

export interface GetPostCommentsQueryDto {
    postId: string;
    userId: string;
    page?: string | number;
    limit?: string | number;
}
