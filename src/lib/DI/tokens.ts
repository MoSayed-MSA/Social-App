export const TOKENS = {
    AuthService: Symbol("AuthService"),
    PostService: Symbol("PostService"),
    UserService: Symbol("UserService"),
    CommentService: Symbol("CommentService"),
    FollowService: Symbol("FollowService"),
    PrivacyService: Symbol("PrivacyService"),

    AuthRepository: Symbol("AuthRepository"),
    PostRepository: Symbol("PostRepository"),
    UserRepository: Symbol("UserRepository"),
    BlockListRepository: Symbol("BlockListRepository"),
    FriendRequestRepository: Symbol("FriendRequestRepository"),
    FriendListRepository: Symbol("FriendListRepository"),
    CommentRepository: Symbol("CommentRepository"),
    FollowRepository: Symbol("FollowRepository"),

    AuthController: Symbol("AuthController"),
    PostController: Symbol("PostController"),
    UserController: Symbol("UserController"),
    CommentController: Symbol("CommentController"),


    CacheProvider: Symbol("CacheProvider"),
}
