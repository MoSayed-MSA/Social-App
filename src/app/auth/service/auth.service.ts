import { Provider } from "../../../lib/enums/enum.js";
import { hashPassword } from "../../../lib/security/bcrypt.js";
import userRepository, {UserRepository}  from "../../user/repository/user.repository.js";
import { LoginDto, RegisterDto } from "../dto/dto.js";

export class AuthService {

    async register(registerDto:RegisterDto){
        const user = await userRepository.getOne({email:registerDto.email})
        if (user){
            throw new Error ("User Already Exist")
        }

        const newPassword = await hashPassword(registerDto.password)

        registerDto.password = newPassword

        const createdUser = await userRepository.craete({
            name: registerDto.username,
            email: registerDto.email,
            password: registerDto.password,
            gender: registerDto.gender,
            Provider: Provider.LOCAL,
          });    

          return createdUser;

        }
    async login(loginDto : LoginDto){

    }
    async forgetPassword(){

    }
}

export default new AuthService();