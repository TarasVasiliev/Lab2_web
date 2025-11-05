const { Router } = require('express');
const User = require('../models/User');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = Router();

// --- Роут Реєстрації ---
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (await User.findOne({ username })) {
            return res.status(400).json({ message: "Користувач з таким ім'ям вже існує" });
        }

        // Вимога 1: Пароль зберігати в зашифрованому вигляді 
        const hashPassword = bcrypt.hashSync(password, 7);
        const userRole = await Role.findOne({ value: "USER" });

        const user = new User({
            username,
            password: hashPassword,
            roles: [userRole.value]
        });

        await user.save();
        return res.json({ message: "Користувача успішно зареєстровано" });

    } catch (e) {
        console.log(e);
        res.status(500).json({ message: 'Registration error' });
    }
});

// --- Роут Логіну (Вимога 2)  ---
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: `Користувача ${username} не знайдено` });
        }

        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Введено невірний пароль' });
        }

        // Вимога 3: Створення токену (authToken) [cite: 3416, 3430]
        const token = jwt.sign(
            { id: user._id, roles: user.roles },
            process.env.JWT_SECRET, // Використовуємо наш секрет з .env
            { expiresIn: "1h" }
        );

        // Повертаємо токен, як на скриншоті 
        return res.json({ token });

    } catch (e) {
        console.log(e);
        res.status(500).json({ message: 'Login error' });
    }
});

module.exports = router;