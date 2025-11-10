import { Router } from 'express';
import { ChecklistController } from '../controllers/ChecklistController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const checklistController = new ChecklistController();
const authMiddleware = new AuthMiddleware();

// Todas as rotas de checklist requerem autenticação
router.use(authMiddleware.authenticate.bind(authMiddleware));

// Buscar checklist por tipo de ocupação
router.get('/:tipo', 
  checklistController.getChecklistByTipo.bind(checklistController)
);

// Buscar todos os tipos de ocupação
router.get('/', 
  checklistController.getAllTiposOcupacao.bind(checklistController)
);

// Validar checklist
router.post('/validate', 
  checklistController.validateChecklist.bind(checklistController)
);

// Calcular progresso do checklist
router.post('/progress', 
  checklistController.calculateProgress.bind(checklistController)
);

// Gerar resumo do checklist
router.post('/summary', 
  checklistController.getChecklistSummary.bind(checklistController)
);

export default router;
