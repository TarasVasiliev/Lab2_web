// Вимога 4: Забезпечити використання ролей (user та admin) 
module.exports = (allowedRoles) => {
    return (req, res, next) => {
        if (req.method === 'OPTIONS') {
            return next();
        }

        try {
            // Ми беремо ролі з `req.user`, який був доданий у `auth.middleware.js`
            const { roles: userRoles } = req.user; 

            let hasRole = false;
            userRoles.forEach(role => {
                if (allowedRoles.includes(role)) {
                    hasRole = true;
                }
            });

            if (!hasRole) {
                return res.status(403).json({ message: "У вас немає доступу (недостатньо прав)" });
            }
            
            next();

        } catch (e) {
            return res.status(401).json({ message: 'Не авторизований (помилка ролі)' });
        }
    };
};