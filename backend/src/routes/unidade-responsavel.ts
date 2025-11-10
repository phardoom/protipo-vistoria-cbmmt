import { Router } from 'express';
import { UnidadeResponsavelController } from '../controllers/UnidadeResponsavelController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const responsavelController = new UnidadeResponsavelController();
const authMiddleware = new AuthMiddleware();

// Todas as rotas requerem autenticação
router.use(authMiddleware.authenticate.bind(authMiddleware));

// Atribuir responsável a uma unidade (apenas admin)
router.post('/unidades/:id/responsaveis', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  responsavelController.atribuirResponsavel.bind(responsavelController)
);

// Listar responsáveis de uma unidade
router.get('/unidades/:id/responsaveis', 
  responsavelController.getResponsaveisDaUnidade.bind(responsavelController)
);

// Listar unidades de um responsável
router.get('/responsaveis/:id/unidades', 
  responsavelController.getUnidadesDoUsuario.bind(responsavelController)
);

// Remover responsável de uma unidade (apenas admin)
router.delete('/unidades/:id/responsaveis/:responsavelId', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  responsavelController.removerResponsavel.bind(responsavelController)
);

// Definir responsável principal (apenas admin)
router.post('/unidades/:id/responsaveis/:responsavelId/principal', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  responsavelController.definirResponsavelPrincipal.bind(responsavelController)
);

export default router;

