import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth';
import vistoriaRoutes from './routes/vistoria';
import checklistRoutes from './routes/checklist';
import pscipRoutes from './routes/pscip';
import responsaveisRoutes from './routes/responsaveis';
import legislacaoRoutes from './routes/legislacao';
import complianceRoutes from './routes/compliance';
import unidadeRoutes from './routes/unidade';
import unidadeResponsavelRoutes from './routes/unidade-responsavel';

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares de segurança
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting global (mais permissivo)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 1000, // máximo 1000 requests por IP (aumentado)
  message: 'Muitas tentativas de acesso. Tente novamente em 15 minutos.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting específico para login (mais restritivo)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 tentativas de login por IP
  message: 'Muitas tentativas de login. Tente novamente em 15 minutos.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(globalLimiter);

// Middlewares de parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging de requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/vistorias', vistoriaRoutes);
app.use('/api/checklists', checklistRoutes);
app.use('/api/pscips', pscipRoutes);
app.use('/api/responsaveis', responsaveisRoutes);
app.use('/api/legislacoes', legislacaoRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/unidades', unidadeRoutes);
app.use('/api', unidadeResponsavelRoutes);

// Rota de health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'Sistema Vistoria CBMMT API'
  });
});

// Middleware de tratamento de erros
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Erro:', err);
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado'
  });
});

// Rota 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada',
    message: `A rota ${req.originalUrl} não existe`
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📋 Sistema de Vistoria Digital - CBMMT`);
  console.log(`🌐 API disponível em: http://localhost:${PORT}`);
});
