import express from 'express';
import { db } from "../db/index.js"
import { userTable } from "../models/index.js"
import { randomBytes, createHmac } from 'crypto'

const router = express.Router();


router.post("/signup", async (req,res) => {

    const {firstname,lastname,email,password} = req.body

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