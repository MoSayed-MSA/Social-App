import { inject, injectable } from "tsyringe";
import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import User from "../../user/model/user.model.js";
import { IUser } from "../../user/interface/user.interface.js";

@injectable()
export class AuthRepository extends AbstractRepo<IUser> {

    constructor() {
        super(User);
    }

    async findByEmail(email: string) {
        return User.findOne({ email });
    }

}

