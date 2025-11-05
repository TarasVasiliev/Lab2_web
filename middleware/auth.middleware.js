const jwt = require('jsonwebtoken');

// Вимога 3: Сервер отримує токен, верифікує його 
module.exports = (req, res, next) => {
    if (req.method === 'OPTIONS') {
        return next(); // Пропускаємо pre-flight запити
    }

    try {
        // Отримуємо токен з заголовка: "Bearer TOKEN"
        const token = req.headers.authorization.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ message: 'Не авторизований (немає токена)' });
        }
        
        // Верифікуємо токен
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Додаємо дані користувача (id, roles) до запиту
        next(); // Йдемо далі

    } catch (e) {
        return res.status(401).json({ message: 'Не авторизований (помилка токена)' });
    }
};