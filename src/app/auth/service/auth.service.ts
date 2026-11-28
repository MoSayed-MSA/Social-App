import { cacheProvider } from "../../../lib/cache/init.js";
import { sendEmail } from "../../../lib/email/email.js";
import { Provider } from "../../../lib/enums/enum.js";
import { hashPassword } from "../../../lib/security/bcrypt.js";
import { generate0TPCode } from "../../../pkg/utails/otp.js";
import { timeToMS } from "../../../pkg/utails/time.js";
import userRepository, { UserRepository } from "../../user/repository/user.repository.js";
import { LoginDto, RegisterDto, SendOTPDto, VerifyOTPDto } from "../dto/dto.js";
import { authErrors } from "../utils/error.js";

export class AuthService {
    private readonly userRepository: UserRepository = userRepository;

    constructor() {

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

    async verify2StepOTP(email, code) {
        // check user exist
        const userExisting = await authRepo.getOne(email)
        if (!userExisting) {
            throw userNotExist
        }

        //check if user verified
        if (userExisting.isVerified === false) {
            throw userNotVerified
        }

        //check OTP exist
        const cachedOtp = await cacheProvider.get(`OTP:${email}`);
        if (!cachedOtp) {
            throw OtpExpired
        }


        if (cachedOtp !== code) {
            throw OtpNotMatch;
        }

        // make user verified
        if (code = cachedOtp) {
            await authRepo.updateUserStatus(email, userExisting.isVerified = true)
        }

        //delete used otp
        await cacheProvider.del(`OTP:${email}`);

        //generate JWT token
        const payload = {
            userId: userExisting._id,
            email: userExisting.email
        };
        const accessToken = await generateToken(payload, '1h')
        const refreshToken = generateRefreshToken(payload, '7d');

        return { accessToken, refreshToken }

    }

    async enable2StepVeification(email, otp) {
        // check user exist
        const userExisting = await authRepo.getOne(email)
        if (!userExisting) {
            throw userNotExist
        }

        //check OTP exist
        const cachedOtp = await cacheProvider.get(`OTP:${email}`);
        if (!cachedOtp) {
            throw OtpExpired
        }

        if (cachedOtp !== otp) {
            throw OtpNotMatch;
        }

        // enable 2 step 
        if (otp = cachedOtp) {
            await authRepo.updateUserByEmail(email, { twoStepVerification: true })
        }

        //delete used otp
        await cacheProvider.del(`OTP:${email}`);
    }

    async login(email, password) {

        //check if user exist and ferified
        const user = await authRepo.getOne(email)
        if (!user) {
            throw userNotExist
        }

        if (user.isVerified == false) {
            throw userNotVerified
        }

        //check pasword
        const checkPass = await comparePassword(password, user.password)
        if (!checkPass) {
            throw new AppError("password is not correct", 400)
        }

        //check two step verification
        if (user.twoStepVerification === true) {
            const code = generate0TPCode();

            await cacheProvider.set(`OTP:${email}`, code, 180);

            await sendEmail(email, '2 step verification email code', `<h3> Your OTP to Login is ${code}</h3>`);

            return
        }

        //generate JWT token
        const payload = {
            userId: user._id,
            email: user.email
        };
        const accessToken = await generateToken(payload, '1h')
        const refreshToken = generateRefreshToken(payload, '7d');

        return { accessToken, refreshToken }

    }

    async refreshAccessToken(incomingRefreshToken) {
        if (!incomingRefreshToken) {
            throw new AppError("Refresh token missing", 401);
        }

        try {
            // Verify signature and expiration using the refresh secret
            const decoded = verifyRefreshToken(incomingRefreshToken);

            // Optional: Check if user still exists and isn't deleted
            const user = await authRepo.getOne(decoded.email);
            if (!user || user.isDeleted) {
                throw new AppError("User no longer exists", 403);
            }

            const payload = {
                userId: user._id,
                email: user.email
            };

            const newAccessToken = generateAccessToken(payload, '1h');
            return newAccessToken;

        } catch (error) {
            throw new AppError("Invalid or expired refresh token", 403);
        }
    }

    async forgetPassword(email, code, newPassword) {
        // 1. check OTP
        const cachedOtp = await cacheProvider.get(`OTP:${email}`);
        if (!cachedOtp) throw OtpExpired;
        if (cachedOtp !== code) throw OtpNotMatch;

        // 2. update user password
        const hashPass = await hashPassword(newPassword)
        await authRepo.updateUserByEmail(email, { password: hashPass })

        //3. delete OTPs 
        await cacheProvider.del(`OTP:${email}`);
    }

    async loginWithGoogle(idToken) {
        // verify google account
        const payload = await verifyGoogleAccount(idToken)
        //check user existance
        const user = await authRepo.getOne(payload.email)
        // if user not exist, create token and return
        if (!user) {
            return generateToken({ email: payload.email, id: user._id })
        }
        // if user not exist create new user with token
        const new_user = await authRepo.createUser({
            name: payload.name,
            email: payload.email,
            proiver: 'Google',
            isVerified: true
        })
        const token = generateToken({ email: new_user.email, id: new_user._id })
        const refreshToken = generateRefreshToken({ email: new_user.email, id: new_user._id }, '7d')

        return { token, refreshToken }
    }

    async getAllUsers() {
        const users = await this.userRepository.getAllUsers()
        return users
    }

    async ProfilePic(user, path) {
        if (user.profilePic) {
            try {
                fs.unlinkSync(user.profilePic);
            } catch (e) {

            }
        }

        await authRepo.updateUserByEmail(user.email, { profilePic: path });
    }

}

export default new AuthService();