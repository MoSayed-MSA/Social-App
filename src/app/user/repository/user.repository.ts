import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IUser } from "../../../lib/interface/user.interface.js";
import User from "../model/user.model.js";

export class UserRepository extends AbstractRepo<IUser> {
    constructor() {
        super(User)
    }
    async findByEmail(email: string) {
        return User.findOne({ email });
    }
    async getAllUsers() {
        return User.find({ isDeleted: false })
    }

}
export default new UserRepository()