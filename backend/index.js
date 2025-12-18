const db = require("./db")
const express = require("express")
const cors = require("cors")
const bcrypt = require("bcrypt")
const cookieParser = require("cookie-parser")
const session = require("express-session")
const csurf = require("csurf")

const app = express()

app.use(cookieParser())
app.use(express.json())
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "DELETE", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-csrf-token"],
    exposedHeaders: ["set-cookie"]
}))
app.use(session({
    name: "sessionId",
    secret: "asdasdasdasdasdasd",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: "lax",
        secure: false
    }
}))

const csrfProtection = csurf()

app.use(csrfProtection)

app.get("/csrf-token", (req, res) => {
    res.status(200).json({ csrfToken: req.csrfToken() })
})

app.get("/auth/me", (req, res) => {
    if (req.session.userId) {
        return res.status(200).json({logged: true, user: {
            userId: req.session.userId,
            email: req.session.email,
            clicks: req.session.clicks
        }})
    }

    return res.status(401).json({logged: false})
})

app.post("/auth/signup", (req, res) => {
    try {
        const hashed = bcrypt.hashSync(req.body.password, 10)
        const newUser = db
            .prepare(`INSERT INTO users (email, password) VALUES (?, ?)`)
            .run(req.body.email, hashed);
        const createdUser = db
            .prepare(`SELECT * FROM users WHERE id = ?`)
            .get(newUser.lastInsertRowid);

        req.session.userId = createdUser.id
        req.session.email = createdUser.email
        req.session.clicks = createdUser.clicks

        res.status(201).json(createdUser)
    } catch (error) {
        console.error(error)
        res.status(400).json(error)
    }
})

app.post("/auth/signin", (req, res) => {
    const { email, password } = req.body
    const user = db
        .prepare(`SELECT * FROM users WHERE email = ?`)
        .get(email)
    if (!user) 
        res
            .status(401)
            .json({ error: "Неправильные данные" })
    const validPassword = bcrypt.compareSync(password, user.password)
    if (!validPassword) 
        res
            .status(401)
            .json({ error: "Неправильные данные" })

    req.session.email = user.email
    req.session.userId = user.id
    req.session.clicks = user.clicks

    res.status(200).json(user)
})

app.post("/auth/logout", (req, res) => {
    req.session.destroy((err) => {
        err && res.status(500).json({error: "Не получилось выйти"})
        res.clearCookie("sessionId")
        res.status(200).json({message: "Выход успешен"})
    })
})

app.post("/click", (req, res) => {
    const { clicks } = req.body
    const updateClicks = db
        .prepare("UPDATE users SET clicks = ? WHERE id = ?")
        .run(clicks, req.session.userId)

    res.status(200).json({message: "Значение кликов обновлено"})
})

app.get("/leaderboard", (req, res) => {
    const users = db
        .prepare("SELECT id as userId, email, clicks FROM users ORDER BY clicks DESC LIMIT 10")
        .all()
    res.status(200).json(users)
})

app.use((err, req, res, next) => {
    if (err.code === "EBADCSRFTOKEN") {
        return res.status(403).json({ error: "Неверный CSRF токен" })
    }
    return next(err)
})

app.listen(3000)