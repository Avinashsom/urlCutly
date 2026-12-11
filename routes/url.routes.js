import express from 'express'
import { nanoid } from 'nanoid'

import {shortenPostRequestBodySchema} from "../validations/request.validation.js"
import {db} from "../models/index.js"
import {urlsTable} from "../models/url.model.js"
import { nanoid } from 'zod'

const router = express.Router()

router.post("/shorten", async function(req,res) {
    
    const userId = req.user?.id

    if(!userId) {
        return res
            .status(401)
            .json({ error: "you are need to logged In"})
    }

    const validationResult = await shortenPostRequestBodySchema.safeParseAsync(req.body)

    if(validationResult.error) {
        return res
            .status(400)
            .json({ error: validationResult.error})
    }

    const { url, code} = validationResult.data

    const shortCode = code ?? nanoid(6)

    const [result] = await db.insert(urlsTable).values({
        shortCode,
        targetURL: url,
        userId: req.user.id
    }).returning({
        id: urlsTable.id,
        shortCode: urlsTable.shortCode,
        targetURL: urlsTable.targetURL
    })


    return res
        .status(201)
        .json({
            id: result.id,
            shortCode: result.shortCode,
            targetURL: result.targetURL
        })
    
})



export default router