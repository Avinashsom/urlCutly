import express from 'express';
import db from "../db/index.js"
import {usersTable}  from "../models/index.js"
import { eq } from 'drizzle-orm';
import { signupPostRequestBodySchema } from "../validations/request.validation.js"
import { hashedPasswordWithSalt } from "../utils/hash.js"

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
        id: usersTable.id
    })
    .from(usersTable)
    .where(eq(usersTable.email, email));

    if(existedUser){
        return res.status(400).json({
            error: "user is already existed"
        })
    }

    //we hased password with utils
    const {salt, password: hashedPassword} = hashedPasswordWithSalt(password)

    const [user] = await db
    .insert(usersTable)
    .values({
        email,
        firstname,
        lastname,
        salt,
        password: hashedPassword
    }).returning({ id: usersTable.id})

    return res.status(201).json({
        message: "User registered successfully",
        data: {
            userId: user.id
        }
    })

})

export default router