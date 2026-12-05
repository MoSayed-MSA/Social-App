import { injectable } from "tsyringe";
import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IFriendRequest } from "../interface/request.interface.js";
import friendRequest from "../model/friend-request.model.js";

@injectable()
export class FriendRequestRepo extends AbstractRepo<IFriendRequest> {
    constructor() {
        super(friendRequest)
    }
}