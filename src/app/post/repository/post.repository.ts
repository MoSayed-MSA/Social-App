import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IPost } from "../../../lib/interface/post.interface.js";
import { Post } from "../model/post.model.js";

export class PostRepository extends AbstractRepo<IPost>{
    constructor(){
        super(Post)
    }
}