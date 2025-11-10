import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AuthController } from '../controllers/AuthController';
import { AuthMiddleware } from '../middlewares/auth';
import { ValidationMiddleware } from '../middlewares/validation';

const router = Router();
const authController = new AuthController();
const authMiddleware = new AuthMiddleware();

// Rate limiting específico para login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 tentativas de login por IP
  message: 'Muitas tentativas de login. Tente novamente em 15 minutos.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Rota de login (pública) com rate limiting específico
router.post('/login', 
  loginLimiter,
  ValidationMiddleware.validateLoginRequest,
  authController.login.bind(authController)
);

// Rota para obter dados do usuário autenticado
router.get('/me', 
  authMiddleware.authenticate.bind(authMiddleware),
  authController.me.bind(authController)
);

// Rota de logout
router.post('/logout', 
  authMiddleware.authenticate.bind(authMiddleware),
  authController.logout.bind(authController)
);

export default router;
