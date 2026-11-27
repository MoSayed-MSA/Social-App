import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IUser } from "../../../lib/interface/user.interface.js";
import User from "../model/user.model.js";

export class UserRepository extends AbstractRepo <IUser> {
    constructor() {
        super(User)
    }

}
export default new UserRepository()