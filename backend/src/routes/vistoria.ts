import { Router } from 'express';
import { VistoriaController } from '../controllers/VistoriaController';
import { AuthMiddleware } from '../middlewares/auth';
import { ValidationMiddleware } from '../middlewares/validation';

const router = Router();
const vistoriaController = new VistoriaController();
const authMiddleware = new AuthMiddleware();

// Todas as rotas de vistoria requerem autenticação
router.use(authMiddleware.authenticate.bind(authMiddleware));

// Criar nova vistoria
router.post('/', 
  ValidationMiddleware.validatePscipVistoriaRequest,
  vistoriaController.createVistoria.bind(vistoriaController)
);

// Buscar vistoria por ID
router.get('/:id', 
  vistoriaController.getVistoriaById.bind(vistoriaController)
);

// Atualizar checklist da vistoria
router.put('/:id/checklist', 
  ValidationMiddleware.validateChecklistRequest,
  vistoriaController.updateChecklist.bind(vistoriaController)
);

// Adicionar foto à vistoria
router.post('/:id/fotos', 
  vistoriaController.addFoto.bind(vistoriaController)
);

// Remover foto da vistoria
router.delete('/:id/fotos/:fotoId', 
  vistoriaController.removeFoto.bind(vistoriaController)
);

// Finalizar vistoria
router.post('/:id/finalizar', 
  vistoriaController.finalizarVistoria.bind(vistoriaController)
);

// Buscar todas as vistorias
router.get('/', 
  vistoriaController.getAllVistorias.bind(vistoriaController)
);

// Estatísticas do dashboard
router.get('/stats/dashboard', 
  vistoriaController.getDashboardStats.bind(vistoriaController)
);

// Atribuir responsável técnico (apenas admin)
router.post('/:id/atribuir', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.atribuirResponsavel.bind(vistoriaController)
);

// Atribuir vistoria por unidade (apenas admin)
router.post('/:id/atribuir-unidade', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.atribuirPorUnidade.bind(vistoriaController)
);

// Iniciar vistoria (responsável técnico)
router.post('/:id/iniciar', 
  vistoriaController.iniciarVistoria.bind(vistoriaController)
);

// Concluir vistoria (responsável técnico)
router.post('/:id/concluir', 
  vistoriaController.concluirVistoria.bind(vistoriaController)
);

// Aprovar/Reprovar (apenas admin)
router.post('/:id/aprovar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.aprovarVistoria.bind(vistoriaController)
);
router.post('/:id/reprovar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.reprovarVistoria.bind(vistoriaController)
);

// Etapas processuais (protótipo)
router.post('/:id/taxa/gerar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.gerarTaxa.bind(vistoriaController)
);
router.post('/:id/taxa/pagar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.pagarTaxa.bind(vistoriaController)
);
router.post('/:id/isencao/solicitar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.solicitarIsencao.bind(vistoriaController)
);
router.post('/:id/isencao/decidir', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.decidirIsencao.bind(vistoriaController)
);
router.post('/:id/agendar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.agendarRvt.bind(vistoriaController)
);
router.post('/:id/rvt/registrar', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.registrarRvt.bind(vistoriaController)
);
router.post('/:id/alvara/emitir', 
  authMiddleware.requireAdmin.bind(authMiddleware),
  vistoriaController.emitirAlvara.bind(vistoriaController)
);

export default router;
