import { Router } from 'express';
import { PscipController } from '../controllers/PscipController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const pscipController = new PscipController();
const authMiddleware = new AuthMiddleware();

router.use(authMiddleware.authenticate.bind(authMiddleware));

// Rotas públicas (autenticadas)
router.get('/', pscipController.getAll.bind(pscipController));
router.get('/elegiveis', pscipController.getElegiveis.bind(pscipController));
router.get('/:id', pscipController.getById.bind(pscipController));

// Rotas administrativas (requerem role admin)
router.post('/filter', authMiddleware.requireAdmin.bind(authMiddleware), pscipController.filter.bind(pscipController));
router.patch('/:id/elegibilidade', authMiddleware.requireAdmin.bind(authMiddleware), pscipController.updateElegibilidade.bind(pscipController));
router.patch('/:id/responsavel', authMiddleware.requireAdmin.bind(authMiddleware), pscipController.atribuirResponsavel.bind(pscipController));

export default router;
