import jwt from 'jsonwebtoken';
import {userTokenSchema} from "../validations/token.validation.js"


const JWT_SECRET = process.env.JWT_SECRET;


export async function createUserToken(payload) {
    const validateResult = await userTokenSchema.safeParseAsync(payload)

    if(validateResult.error) {
        throw new Error(validatePayload.error.message)
    }

    const validatePayloadData = validateResult.data

    const token = jwt.sign(
        validatePayloadData,
        JWT_SECRET,
    )

    return token;
}


export function validateUserToken(payload) {
    try {
        const payload = jwt.verify(token, JWT_SECRET)
        return payload;
    } catch (error) {
        return null;
    }
}