# DB Design

## User

- id
- userName
- email
- password
- phoneNumber
- isVerified
- isDeleted
- profilePicPath
- gender
- dob

## Post

- id
- content
- attachmentPath
- userId
- isDeleted
- commentCounts
- reactionCounts

## Comment/Reply

- id
- content
- userId
- postId
- parentId id of comment Optional
- reactionCounts

## Reaction

- id
- userId
- refId
- onModel [Post,Comment,Story,Reel]
- reactionType