import express from 'express';

import { signupPostRequestBodySchema, loginPostRequestBodySchema } from "../validations/request.validation.js"
import { hashedPasswordWithSalt } from "../utils/hash.js"
import { getUserByEmail } from "../services/user.services.js"
import { jwt } from 'jsonwebtoken';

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

router.post("/login", async (req, res) => {
    const validationResult = await loginPostRequestBodySchema.safeParseAsync(req.body)

    if(validationResult.error) {
        return res.status(400).json({ error: validationResult.error })
    }

    const {email,password} = validationResult.data;

    const user = await getUserByEmail(email);

    if(!user) {
        return res
            .status(404)
            .json({
                error: `User with that email ${email} does not exists`
            });
    }

    const { password: hashedPassword} = hashedPasswordWithSalt(password,user.salt)

    if(user.password !== hashedPassword) {
        return res
            .status(400)
            .json({
                error: "Invalid Password"
            })
    }

    const token = jwt.sign(
        {
            id: user.id
        },
        process.env.JWT_SECRET,
    )

    return res.json({ token })

})

export default router