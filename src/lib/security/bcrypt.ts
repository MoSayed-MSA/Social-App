import { compare, hash } from "bcrypt";
export function comparePassword(password:string, hashedPass:string) {
    return compare(password, hashedPass)
}
export async function hashPassword(password:string) {
    return hash(password, 10);
}
