import { Router } from 'express';
import { ResponsavelTecnicoController } from '../controllers/ResponsavelTecnicoController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const responsavelTecnicoController = new ResponsavelTecnicoController();
const authMiddleware = new AuthMiddleware();

// Middleware de autenticação para todas as rotas
router.use(authMiddleware.authenticate.bind(authMiddleware));

// Rotas protegidas por requireAdmin
router.get('/', authMiddleware.requireAdmin.bind(authMiddleware), responsavelTecnicoController.getAll.bind(responsavelTecnicoController));
router.post('/', authMiddleware.requireAdmin.bind(authMiddleware), responsavelTecnicoController.create.bind(responsavelTecnicoController));
router.put('/:id', authMiddleware.requireAdmin.bind(authMiddleware), responsavelTecnicoController.update.bind(responsavelTecnicoController));
router.delete('/:id', authMiddleware.requireAdmin.bind(authMiddleware), responsavelTecnicoController.delete.bind(responsavelTecnicoController));

// Rota para buscar responsável específico (admin pode ver qualquer um)
router.get('/:id', authMiddleware.requireAdmin.bind(authMiddleware), responsavelTecnicoController.getById.bind(responsavelTecnicoController));

// Rota para listar apenas responsáveis ativos (pode ser usada por admin para dropdowns)
router.get('/ativos/list', authMiddleware.requireAdmin.bind(authMiddleware), responsavelTecnicoController.getAtivos.bind(responsavelTecnicoController));

export default router;
