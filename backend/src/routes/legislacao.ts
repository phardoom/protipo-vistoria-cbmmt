import { Router } from 'express';
import { LegislacaoController } from '../controllers/LegislacaoController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const legislacaoController = new LegislacaoController();
const authMiddleware = new AuthMiddleware();

// Rotas públicas (apenas autenticação)
router.get('/', authMiddleware.authenticate.bind(authMiddleware), legislacaoController.listarLegislacoes.bind(legislacaoController));
router.get('/vigentes', authMiddleware.authenticate.bind(authMiddleware), legislacaoController.listarLegislacoes.bind(legislacaoController));
router.get('/:id', authMiddleware.authenticate.bind(authMiddleware), legislacaoController.buscarLegislacaoPorId.bind(legislacaoController));
router.get('/:id/versoes', authMiddleware.authenticate.bind(authMiddleware), legislacaoController.listarHistoricoVersoes.bind(legislacaoController));
router.get('/item/:itemId/legislacoes', authMiddleware.authenticate.bind(authMiddleware), legislacaoController.listarLegislacoesVinculadasItem.bind(legislacaoController));

// Rotas protegidas (apenas super_admin)
router.post('/', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  legislacaoController.criarLegislacao.bind(legislacaoController)
);

router.put('/:id', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  legislacaoController.atualizarLegislacao.bind(legislacaoController)
);

router.post('/:id/versoes', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  legislacaoController.criarNovaVersao.bind(legislacaoController)
);

router.post('/:id/vincular-item', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  legislacaoController.vincularLegislacaoItem.bind(legislacaoController)
);

router.delete('/:id/desvincular-item/:itemId', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  legislacaoController.desvincularLegislacaoItem.bind(legislacaoController)
);

router.post('/:id/revogar', 
  authMiddleware.authenticate.bind(authMiddleware),
  authMiddleware.requireSuperAdmin.bind(authMiddleware),
  legislacaoController.revogarLegislacao.bind(legislacaoController)
);

export default router;

