import { Router } from 'express';
import { ComplianceController } from '../controllers/ComplianceController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const complianceController = new ComplianceController();
const authMiddleware = new AuthMiddleware();

// Rotas protegidas (apenas autenticação)
router.post('/validar-vistoria/:id', 
  authMiddleware.authenticate.bind(authMiddleware),
  complianceController.validarVistoria.bind(complianceController)
);

router.get('/validar-legislacao/:id', 
  authMiddleware.authenticate.bind(authMiddleware),
  complianceController.validarLegislacaoVigente.bind(complianceController)
);

// Rotas protegidas (apenas super_admin)
router.get('/audit', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  complianceController.listarAuditoria.bind(complianceController)
);

router.get('/relatorio/:vistoriaId', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  complianceController.gerarRelatorioCompliance.bind(complianceController)
);

export default router;

