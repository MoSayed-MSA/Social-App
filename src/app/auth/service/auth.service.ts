import { inject, injectable } from "tsyringe";
import { cacheProvider } from "../../../lib/cache/init.js";
import { sendEmail } from "../../../lib/email/email.js";
import { Gender, Provider } from "../../../lib/enums/enum.js";
import { comparePassword, hashPassword } from "../../../lib/security/bcrypt.js";
import { generateRefreshToken, generateToken, verifyRefreshToken } from "../../../lib/security/jwt.js";
import { verifyGoogleAccount } from "../../../lib/utils/google-Oauth.js";
import { AppError } from "../../../pkg/error/error.js";
import { generate0TPCode } from "../../../pkg/utails/otp.js";
import { timeToMS } from "../../../pkg/utails/time.js";
import userRepository, { UserRepository } from "../../user/repository/user.repository.js";
import { ForgetPasswordDto, GoogleLoginDto, LoginDto, RefreshToken, RegisterDto, SendOTPDto, VerifyOTPDto } from "../dto/dto.js";
import { authErrors } from "../utils/error.js";
import { TOKENS } from "../../../lib/DI/tokens.js";

@injectable()
export class AuthService {
    constructor(@inject(TOKENS.AuthRepository) private readonly userRepository: UserRepository) {

    }

    async register(registerDto: RegisterDto) {
        // check if user already exists
        const user = await this.userRepository.findByEmail(registerDto.email);

        // if user exists, throw error
        if (user) {
            throw authErrors.userExist();
        }

        // hash password
        registerDto.password = await hashPassword(registerDto.password)

        // create user
        const createdUser = await this.userRepository.create({
            name: registerDto.username,
            email: registerDto.email,
            password: registerDto.password,
            gender: registerDto.gender,
            Provider: Provider.LOCAL
        });

        // create OTP for email verification
        const otp = await generate0TPCode()

        //set otp in cache for 5 minutes
        await cacheProvider.set(`OTP:${registerDto.email}`, otp, timeToMS(5, 'min'));

        //verify OTP from email 
        await sendEmail(registerDto.email, "Verify your email", `<p>Your OTP is: <h1>${otp}</h1></p>`);

        return createdUser;
    }

    async login(loginDto: LoginDto) {

        //check if user exist and ferified
        const user = await this.userRepository.getOne({ email: loginDto.email })
        if (!user) {
            throw authErrors.userNotExist()
        }

        if (user.isVerified == false) {
            throw authErrors.userNotVerified()
        }

        //check pasword
        const checkPass = await comparePassword(loginDto.password, user.password as string)
        if (!checkPass) {
            throw new AppError("password is not correct", 400)
        }

        //check two step verification
        if (user.twoStepVerification === true) {
            const code = generate0TPCode();

            await cacheProvider.set(`OTP:${loginDto.email}`, code, 180);

            await sendEmail(loginDto.email, '2 step verification email code', `<h3> Your OTP to Login is ${code}</h3>`);

            return
        }

        //generate JWT token
        const payload = {
            userId: user._id.toString(),
            email: user.email
        };
        const accessToken = generateToken(payload, '1h')
        const refreshToken = generateRefreshToken(payload, '7d');

        return { accessToken, refreshToken }

    }

    async verifyOTP(verifyOTPDto: VerifyOTPDto) {
        // check user exist
        const userExisting = await this.userRepository.getOne({ email: verifyOTPDto.email });
        if (!userExisting) {
            throw authErrors.userNotExist();
        }

        //check if user verified
        if (userExisting.isVerified === true) {
            throw authErrors.userVerified()
        }

        //check OTP exist
        const cachedOtp = await cacheProvider.get(`OTP:${verifyOTPDto.email}`);
        if (!cachedOtp) {
            throw authErrors.userNotSignUp()
        }

        if (cachedOtp !== verifyOTPDto.code) {
            throw authErrors.otpNotMatch();
        }

        // make user verified
        if (verifyOTPDto.code === cachedOtp) {
            await this.userRepository.update({ email: verifyOTPDto.email }, { isVerified: true }, { new: true });
        }

        // notify user of his verificatin
        await sendEmail(userExisting.email,
            "verificaton completed",
            `<h2>Your accout has been Verified Successfully</h2> <br> <p>Now you can login welcome to our community, ENJOY❤️</p>`
        );

        //delete used otp
        await cacheProvider.del(`OTP:${verifyOTPDto.email}`);

        return userExisting

    }

    async send0tp(sendOTPDto: SendOTPDto) {
        // 1. check user existence
        const user = await this.userRepository.findByEmail(sendOTPDto.email);// {} | null
        if (!user) throw authErrors.userNotExist();

        // delete old OTPs
        await cacheProvider.del(`OTP:${user.email}`)

        // 2. generate OTP and save it into DB
        const code = await generate0TPCode();

        await cacheProvider.set(`OTP:${user.email}`, code, timeToMS(5, 'min'))

        // 3. send otp email
        await sendEmail(user.email, "Verify your email", `<p>Your OTP is: <h1>${code}</h1></p>`);

    }

    async refreshAccessToken(incomingRefreshToken: string) {
        if (!incomingRefreshToken) {
            throw new AppError("Refresh token missing", 401);
        }

        try {
            // Verify signature and expiration using the refresh secret
            const decoded = verifyRefreshToken(incomingRefreshToken);

            // Optional: Check if user still exists and isn't deleted
            const user = await this.userRepository.getOne({ email: decoded.email });
            if (!user || user.isDeleted) {
                throw new AppError("User no longer exists", 403);
            }

            const payload = {
                userId: user._id.toString(),
                email: user.email
            };

            const newAccessToken = generateToken(payload, '1h'); // Generate a new access token with a 1-hour expiration
            return newAccessToken;

        } catch (error) {
            throw new AppError("Invalid or expired refresh token", 403);
        }
    }

    async forgetPassword(forgetPasswordDto: ForgetPasswordDto) {
        // 1. check OTP
        const cachedOtp = await cacheProvider.get(`OTP:${forgetPasswordDto.email}`);
        if (!cachedOtp) throw authErrors.userNotSignUp();
        if (cachedOtp !== forgetPasswordDto.code) throw authErrors.otpNotMatch();

        // 2. update user password
        const hashPass = await hashPassword(forgetPasswordDto.newPassword)
        await this.userRepository.update({ email: forgetPasswordDto.email }, { password: hashPass })

        //3. delete OTPs 
        await cacheProvider.del(`OTP:${forgetPasswordDto.email}`);
    }

    async loginWithGoogle(googleLoginDto: GoogleLoginDto) {
        const payload = await verifyGoogleAccount(googleLoginDto.idToken);

        if (!payload?.email) {
            throw new AppError("Invalid Google account payload", 400);
        }

        let user = await this.userRepository.getOne({ email: payload.email });

        if (!user) {
            user = await this.userRepository.create({
                name: payload.name ?? payload.email.split("@")[0],
                email: payload.email,
                gender: Gender.MALE,
                Provider: Provider.GOOGLE,
                isVerified: true,
            });
        } else if (user.isDeleted) {
            throw new AppError("User account is deleted", 403);
        }

        const tokenPayload = {
            userId: user._id.toString(),
            email: user.email,
        };

        const accessToken = generateToken(tokenPayload, "1h");
        const refreshToken = generateRefreshToken(tokenPayload, "7d");

        return { accessToken, refreshToken };
    }

}