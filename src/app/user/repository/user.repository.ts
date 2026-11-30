import { injectable } from "tsyringe";
import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IUser } from "../../../lib/interface/user.interface.js";
import User from "../../auth/model/auth.model.js";

@injectable()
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
