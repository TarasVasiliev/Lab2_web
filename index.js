require('dotenv').config(); // Завантажуємо змінні з .env
const express = require('express');
const mongoose = require('mongoose');
const authRouter = require('./routes/auth.routes');
const Role = require('./models/Role');
const User = require('./models/User'); // Потрібно для захищеного роуту
const authMiddleware = require('./middleware/auth.middleware');
const roleMiddleware = require('./middleware/role.middleware');

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json()); // Дозволяє серверу читати JSON
app.use('/auth', authRouter); // Підключаємо роути реєстрації/логіну

// --- Захищений роут (Вимога 4)  ---
// Цей роут вимагає, щоб користувач був:
// 1. Авторизований (перевіряє authMiddleware)
// 2. Мав роль 'ADMIN' (перевіряє roleMiddleware)
app.get('/api/users', authMiddleware, roleMiddleware(['ADMIN']), async (req, res) => {
    try {
        const users = await User.find(); // Знаходимо всіх користувачів
        res.json(users); // Повертаємо список, як на скриншоті 
    } catch (e) {
        res.status(500).json({ message: 'Server error' });
    }
});


const start = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // Ініціалізуємо ролі при першому запуску
        const adminRole = await Role.findOne({ value: 'ADMIN' });
        if (!adminRole) await new Role({ value: 'ADMIN' }).save();
        
        const userRole = await Role.findOne({ value: 'USER' });
        if (!userRole) await new Role({ value: 'USER' }).save();

        app.listen(PORT, () => console.log(`Server started on port ${PORT}...`));
    } catch (e) {
        console.log('Server Error', e.message);
        process.exit(1);
    }
};

start();