const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(cors());

const SECRET_KEY = "secret123";
let users = [];
let todos = [];

app.post('/signup', async (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    users.push({ email, password: hashedPassword });
    res.status(201).send({ message: "Created" });
});

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    if (user && await bcrypt.compare(password, user.password)) {
        const token = jwt.sign({ email }, SECRET_KEY, { expiresIn: '1h' });
        return res.json({ token });
    }
    res.status(401).send("Unauthorized");
});

const auth = (req, res, next) => {
    const token = req.headers['authorization']?.split(" ")[1];
    if (!token) return res.sendStatus(403);
    try {
        req.user = jwt.verify(token, SECRET_KEY);
        next();
    } catch { res.sendStatus(401); }
};

app.get('/todos', auth, (req, res) => {
    res.json(todos.filter(t => t.user === req.user.email));
});

app.post('/todos', auth, (req, res) => {
    const item = { id: Date.now(), text: req.body.text, user: req.user.email };
    todos.push(item);
    res.json(item);
});

app.listen(5000);