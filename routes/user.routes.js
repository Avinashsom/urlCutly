import express from 'express';
import { db } from "../db/index.js"
import { userTable } from "../models/index.js"
import { randomBytes, createHmac } from 'crypto'
import { signupPostRequestBodySchema } from "../validations/request.validation.js"
import { error } from 'console';

const router = express.Router();


router.post("/signup", async (req,res) => {

    const validationResult = await signupPostRequestBodySchema.safeParseAsync(req.body)


    if(validationResult.error) {
        return res.status(400).json({
            error: validationResult.error.format()
        })
    }

    const {firstname,lastname,email,password} = validationResult.data

    const [existedUser] = await db
    .select({
        id: userTable.id
    })
    .from(userTable)
    .where(eq(userTable.email, email));

    if(existedUser){
        return res.status(400).json({
            error: "user is already existed"
        })
    }

    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256', salt).update(password).digest('hex')

    const [user] = await db
    .insert(userTable)
    .values({
        email,
        firstname,
        lastname,
        salt,
        password: hashedPassword
    }).returning({ id: userTable.id})

    return res.status(201).json({
        message: "User registered successfully",
        data: {
            userId: user.id
        }
    })

})