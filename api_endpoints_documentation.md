# Social App — API Endpoints Documentation

**Base URL:** `http://localhost:3000/api`  
**Authentication:** Cookie-based JWT (`access_token` & `refresh_token` set automatically as `httpOnly` cookies on login).  
*(Note: Ensure Postman / Thunder Client / Frontend sends cookies automatically with requests).*

---

## 1. Auth Endpoints (`/api/auth`)
*(All routes in this section are Public unless noted)*

### 1.1 Register User
- **Method:** `POST`
- **URL:** `/api/auth/register`
- **Body (JSON):**
```json
{
  "username": "Ahmed Ali",
  "email": "ahmed@example.com",
  "password": "Password123!",
  "gender": "male"
}
```
*(Allowed `gender` values: `"male"`, `"female"`, `"other"`)*

### 1.2 Verify Email (OTP)
- **Method:** `POST`
- **URL:** `/api/auth/verify-otp`
- **Body (JSON):**
```json
{
  "email": "ahmed@example.com",
  "code": "123456"
}
```

### 1.3 Resend OTP
- **Method:** `POST`
- **URL:** `/api/auth/send-otp`
- **Body (JSON):**
```json
{
  "email": "ahmed@example.com"
}
```

### 1.4 Login
- **Method:** `POST`
- **URL:** `/api/auth/login`
- **Body (JSON):**
```json
{
  "email": "ahmed@example.com",
  "password": "Password123!"
}
```
- **Response:** Sets `access_token` (1h) and `refresh_token` (7d) cookies.

### 1.5 Refresh Access Token
- **Method:** `POST`
- **URL:** `/api/auth/refresh-token`
- **Headers / Cookies:** Requires `refresh_token` cookie.
- **Response:** Refreshes `access_token` cookie.

### 1.6 Forget Password
- **Method:** `POST`
- **URL:** `/api/auth/forget-password`
- **Body (JSON):**
```json
{
  "email": "ahmed@example.com",
  "code": "123456",
  "newPassword": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

### 1.7 Login with Google
- **Method:** `POST`
- **URL:** `/api/auth/google-login`
- **Body (JSON):**
```json
{
  "idToken": "<GOOGLE_ID_TOKEN>"
}
```

---

## 2. Posts Endpoints (`/api/posts`)
*(All routes require Authentication)*

### 2.1 Create Post
- **Method:** `POST`
- **URL:** `/api/posts`
- **Body (JSON):**
```json
{
  "content": "Hello world! This is my first post.",
  "alowsComments": true
}
```
*(Constraints: `content` 1–200 chars, `alowsComments` defaults to `true`)*

### 2.2 Get Feed (All Visible Posts)
- **Method:** `GET`
- **URL:** `/api/posts`
- **Query Params (Optional):** `?page=1&limit=10` (max `limit` is 50)
- **Behavior:** Returns posts from public accounts + private accounts you follow/are friends with, excluding blocked users.

### 2.3 Get My Posts
- **Method:** `GET`
- **URL:** `/api/posts/me`
- **Query Params (Optional):** `?page=1&limit=10`

### 2.4 Get Single Post by ID
- **Method:** `GET`
- **URL:** `/api/posts/:id`
- **URL Params:** `id` (Post ObjectId)

### 2.5 Update Post
- **Method:** `PATCH`
- **URL:** `/api/posts/:id`
- **URL Params:** `id` (Post ObjectId)
- **Body (JSON):** *(At least one field required — Post owner only)*
```json
{
  "content": "Updated post content",
  "alowsComments": false
}
```

### 2.6 Delete Post (Soft Delete)
- **Method:** `DELETE`
- **URL:** `/api/posts/:id`
- **URL Params:** `id` (Post ObjectId — Post owner only)

---

## 3. Comments Endpoints (`/api/posts/:postId/comments` & `/api/comments`)
*(All routes require Authentication)*

### 3.1 Create Comment on a Post
- **Method:** `POST`
- **URL:** `/api/posts/:postId/comments`
- **URL Params:** `postId` (Post ObjectId)
- **Body (JSON):**
```json
{
  "content": "Great post!"
}
```
*(Constraints: `content` 1–500 chars; fails if `alowsComments` is `false` on the post)*

### 3.2 Get All Comments of a Post
- **Method:** `GET`
- **URL:** `/api/posts/:postId/comments`
- **URL Params:** `postId` (Post ObjectId)
- **Query Params (Optional):** `?page=1&limit=10`

### 3.3 Get Single Comment by ID
- **Method:** `GET`
- **URL:** `/api/comments/:id`
- **URL Params:** `id` (Comment ObjectId)

### 3.4 Update Comment
- **Method:** `PATCH`
- **URL:** `/api/comments/:id`
- **URL Params:** `id` (Comment ObjectId — Comment owner only)
- **Body (JSON):**
```json
{
  "content": "Edited comment text"
}
```

### 3.5 Delete Comment (Soft Delete)
- **Method:** `DELETE`
- **URL:** `/api/comments/:id`
- **URL Params:** `id` (Comment ObjectId — Allowed for **Comment Owner** OR **Post Owner**)

---

## 4. User Profile & Settings Endpoints (`/api/user`)
*(All routes require Authentication)*

### 4.1 Get My Profile
- **Method:** `GET`
- **URL:** `/api/user/me`

### 4.2 Update My Profile
- **Method:** `PATCH`
- **URL:** `/api/user/me`
- **Body (JSON):** *(At least one field required)*
```json
{
  "name": "Ahmed Updated",
  "bio": "Backend Developer | Node.js & TypeScript",
  "gender": "male"
}
```
*(Constraints: `name` max 50 chars, `bio` max 160 chars)*

### 4.3 Upload / Update Profile Picture
- **Method:** `PATCH`
- **URL:** `/api/user/me/avatar`
- **Body (`multipart/form-data`):**
  - **Key:** `profilePic` (File — `image/png` or `image/jpeg`)
- **Static Access URL:** `http://localhost:3000/uploads/<filename>`

### 4.4 Delete My Account (Soft Delete)
- **Method:** `DELETE`
- **URL:** `/api/user/me`
- **Behavior:** Marks account as deleted and clears `access_token` & `refresh_token` cookies.

### 4.5 Update Account Privacy (Public vs Private)
- **Method:** `PATCH`
- **URL:** `/api/user/settings/privacy`
- **Body (JSON):**
```json
{
  "isPrivate": true
}
```
*(Note: Switching from `true` -> `false` automatically approves all pending follow requests)*

### 4.6 Update Two-Step Verification
- **Method:** `PATCH`
- **URL:** `/api/user/settings/two-step`
- **Body (JSON):**
```json
{
  "twoStepVerification": true
}
```

### 4.7 Search Users
- **Method:** `GET`
- **URL:** `/api/user/search`
- **Query Params:** `?q=ahmed&page=1&limit=10` (`q` is required, max 50 chars)

### 4.8 Get User Suggestions
- **Method:** `GET`
- **URL:** `/api/user/suggestions`
- **Query Params (Optional):** `?limit=10`
- **Behavior:** Suggests users based on mutual connections first, then recently active users.

### 4.9 Get Another User's Profile
- **Method:** `GET`
- **URL:** `/api/user/:id`
- **URL Params:** `id` (Target User ObjectId)
- **Behavior:** Returns full public profile if account is public or viewer is an approved follower/friend; returns limited preview if private.

---

## 5. Follow System Endpoints (`/api/user`)
*(All routes require Authentication)*

### 5.1 Follow a User
- **Method:** `POST`
- **URL:** `/api/user/:id/follow`
- **URL Params:** `id` (Target User ObjectId)
- **Behavior:**
  - If target is **Public**: immediately follows (`status: "active"`).
  - If target is **Private**: creates a pending request (`status: "pending"`).

### 5.2 Unfollow / Cancel Follow Request
- **Method:** `DELETE`
- **URL:** `/api/user/:id/unfollow`
- **URL Params:** `id` (Target User ObjectId)

### 5.3 Get User's Followers
- **Method:** `GET`
- **URL:** `/api/user/:id/followers`
- **URL Params:** `id` (Target User ObjectId)
- **Query Params (Optional):** `?page=1&limit=10`

### 5.4 Get User's Following
- **Method:** `GET`
- **URL:** `/api/user/:id/following`
- **URL Params:** `id` (Target User ObjectId)
- **Query Params (Optional):** `?page=1&limit=10`

### 5.5 Get Incoming Pending Follow Requests (For Private Accounts)
- **Method:** `GET`
- **URL:** `/api/user/follow-requests`
- **Query Params (Optional):** `?page=1&limit=10`

### 5.6 Accept Follow Request
- **Method:** `PATCH`
- **URL:** `/api/user/follow-requests/:id/accept`
- **URL Params:** `id` (Follow Request `_id`)

### 5.7 Decline Follow Request
- **Method:** `PATCH`
- **URL:** `/api/user/follow-requests/:id/decline`
- **URL Params:** `id` (Follow Request `_id`)

---

## 6. Friend Requests Endpoints (`/api/user`)
*(All routes require Authentication)*

### 6.1 Send Friend Request
- **Method:** `POST`
- **URL:** `/api/user/friend-request`
- **Body (JSON):**
```json
{
  "receiverId": "<TARGET_USER_ID>"
}
```

### 6.2 Accept Friend Request
- **Method:** `PATCH`
- **URL:** `/api/user/friend-request/:requestId/accept`
- **URL Params:** `requestId` (Friend Request `_id`)

### 6.3 Decline Friend Request
- **Method:** `PATCH`
- **URL:** `/api/user/friend-request/:requestId/decline`
- **URL Params:** `requestId` (Friend Request `_id`)