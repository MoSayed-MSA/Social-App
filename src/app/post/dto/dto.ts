export interface CreatePostDto {
    content: string;
    userId: string;
    alowsComments?: boolean;
}

export interface UpdatePostDto {
    postId: string;
    userId: string;
    content?: string;
    alowsComments?: boolean;
}

export interface GetPostsQueryDto {
    page?: string | number;
    limit?: string | number;
}

export interface GetFeedQueryDto extends GetPostsQueryDto {
    viewerId: string;
}

export interface GetUserPostsDto extends GetPostsQueryDto {
    userId: string;
}

export interface DeletePostDto {
    postId: string;
    userId: string;
}