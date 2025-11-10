import { Router } from 'express';
import { UnidadeController } from '../controllers/UnidadeController';
import { AuthMiddleware } from '../middlewares/auth';

const router = Router();
const unidadeController = new UnidadeController();
const authMiddleware = new AuthMiddleware();

// Todas as rotas requerem autenticação
router.use(authMiddleware.authenticate.bind(authMiddleware));

// Criar unidade (apenas admin)
router.post('/', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  unidadeController.createUnidade.bind(unidadeController)
);

// Listar unidades (com filtros)
router.get('/', 
  unidadeController.getAllUnidades.bind(unidadeController)
);

// Buscar hierarquia completa
router.get('/hierarquia', 
  unidadeController.getHierarquia.bind(unidadeController)
);

// Buscar unidade por ID
router.get('/:id', 
  unidadeController.getUnidadeById.bind(unidadeController)
);

// Atualizar unidade (apenas admin)
router.put('/:id', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  unidadeController.updateUnidade.bind(unidadeController)
);

// Desativar unidade (apenas admin)
router.delete('/:id', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  unidadeController.deleteUnidade.bind(unidadeController)
);

export default router;

