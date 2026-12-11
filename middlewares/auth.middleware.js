import {validateUserToken} from "../utils/token.js"

export function authenticationMiddleware(req,res,next) {
    const authHeader = req.headers('authorization')

    if(!authHeader) return next

    if(!authHeader.startsWith('Bearer')){
        return res.status(400).json({
            error: 'Authorization header must start with bearer'
        })
    }

    const [_, token] = authHeader.split(' ');    //[Bearer, token] so we take token by split by space

    const payload = validateUserToken(token)

    req.user = payload;
    next
}


export function ensureAuthenticated(req,res,next) {
    if(!req.user || !req.user.id) {
        return res
            .status(401)
            .json({ error: "you are need to logged In"})
    }

    return next
}