import express from 'express';

import { signupPostRequestBodySchema } from "../validations/request.validation.js"
import { hashedPasswordWithSalt } from "../utils/hash.js"
import { getUserByEmail } from "../services/user.services.js"

const router = express.Router();


router.post("/signup", async (req,res) => {

    const validationResult = await signupPostRequestBodySchema.safeParseAsync(req.body)


    if(validationResult.error) {
        return res.status(400).json({
            error: validationResult.error.format()
        })
    }

    const {firstname,lastname,email,password} = validationResult.data

   const existedUser = await getUserByEmail(email)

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