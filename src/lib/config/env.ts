import 'dotenv/config';

export const env = {
    db :{
        uri : process.env.DB_URI as string
    },
    nodemailer:{
        user: process.env.USER as string,
        password: process.env.PASS as string,
    },
    jwt:{
        jwtSecret : process.env.JWT_SECRET as string,
        jwtRefreshSecret : process.env.JWT_RFFRESH_SECRET as string,
    }
}