# Guia de Services Backend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta todos os services do backend, detalhando seus métodos públicos, parâmetros, retornos e responsabilidades. Os services encapsulam a lógica de negócio e orquestram operações complexas entre múltiplos repositories.

## Estrutura dos Services

### Padrão de Implementação

Todos os services seguem o mesmo padrão de implementação:

```typescript
export class ServiceName {
  private repository: Repository;
  private relatedService?: RelatedService;

  constructor() {
    this.repository = new Repository();
    this.relatedService = new RelatedService();
  }

  // Métodos públicos com validações e lógica de negócio
  async publicMethod(params: any): Promise<ResultType> {
    // Validações
    // Lógica de negócio
    // Chamadas para repositories
    // Transformações de dados
    // Retorno do resultado
  }
}
```

## AuthService

**Localização**: `src/services/AuthService.ts`

**Responsabilidades**:
- Autenticação de usuários
- Geração e validação de tokens JWT
- Gerenciamento de sessões
- Validação de credenciais

### Métodos Públicos

#### authenticateUser(email: string, password: string): Promise<AuthResult>

Autentica usuário e retorna token JWT.

**Parâmetros**:
- `email` (string): Email do usuário
- `password` (string): Senha do usuário

**Retorno**:
```typescript
interface AuthResult {
  token: string;
  user: User;
}
```

**Implementação**:
```typescript
async authenticateUser(email: string, password: string): Promise<AuthResult> {
  // Buscar usuário por email
  const user = await this.userRepository.findByEmail(email);
  
  if (!user) {
    throw new Error('Credenciais inválidas');
  }

  // Verificar status do usuário
  if (user.status !== 'ativo') {
    throw new Error('Usuário inativo');
  }

  // Validar senha (em implementação real, usar hash)
  if (user.password !== password) {
    throw new Error('Credenciais inválidas');
  }

  // Gerar token JWT
  const token = this.generateJWT(user);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status
    }
  };
}
```

#### generateJWT(user: User): string

Gera token JWT para o usuário.

**Parâmetros**:
- `user` (User): Dados do usuário

**Retorno**:
- `string`: Token JWT

#### validateToken(token: string): Promise<User>

Valida token JWT e retorna dados do usuário.

**Parâmetros**:
- `token` (string): Token JWT

**Retorno**:
- `Promise<User>`: Dados do usuário

#### refreshToken(token: string): Promise<string>

Renova token JWT.

**Parâmetros**:
- `token` (string): Token atual

**Retorno**:
- `Promise<string>`: Novo token

---

## VistoriaService

**Localização**: `src/services/VistoriaService.ts`

**Responsabilidades**:
- Gerenciamento completo de vistorias
- Validação de regras de negócio
- Orquestração de operações complexas
- Cálculo de progresso e estatísticas

### Métodos Públicos

#### getAll(filters: VistoriaFilters): Promise<Vistoria[]>

Retorna lista de vistorias com filtros aplicados.

**Parâmetros**:
```typescript
interface VistoriaFilters {
  status?: string;
  page: number;
  limit: number;
  userId: string;
  userRole: string;
  responsavelTecnicoId?: string;
  cidade?: string;
  dataInicioInicio?: Date;
  dataInicioFim?: Date;
}
```

**Retorno**:
- `Promise<Vistoria[]>`: Lista de vistorias

**Implementação**:
```typescript
async getAll(filters: VistoriaFilters): Promise<Vistoria[]> {
  // Aplicar filtros baseados no role do usuário
  const queryFilters = { ...filters };
  
  if (filters.userRole === 'responsavel_tecnico') {
    // RT só vê suas próprias vistorias
    queryFilters.responsavelTecnicoId = filters.userId;
  }

  // Aplicar filtros de data
  if (filters.dataInicioInicio && filters.dataInicioFim) {
    queryFilters.dataInicioRange = {
      inicio: filters.dataInicioInicio,
      fim: filters.dataInicioFim
    };
  }

  return await this.vistoriaRepository.findAll(queryFilters);
}
```

#### getById(id: string, userId: string, userRole: string): Promise<Vistoria | null>

Retorna vistoria específica com validação de acesso.

**Parâmetros**:
- `id` (string): ID da vistoria
- `userId` (string): ID do usuário
- `userRole` (string): Role do usuário

**Retorno**:
- `Promise<Vistoria | null>`: Vistoria ou null

#### createFromPscip(pscipProcessId: string, userId: string, observacoesGerais?: string): Promise<Vistoria>

Cria nova vistoria a partir de processo PSCIP.

**Parâmetros**:
- `pscipProcessId` (string): ID do processo PSCIP
- `userId` (string): ID do usuário
- `observacoesGerais` (string, opcional): Observações iniciais

**Retorno**:
- `Promise<Vistoria>`: Vistoria criada

**Implementação**:
```typescript
async createFromPscip(
  pscipProcessId: string, 
  userId: string, 
  observacoesGerais?: string
): Promise<Vistoria> {
  // Validar processo PSCIP
  const pscipProcess = await this.pscipService.getById(pscipProcessId);
  
  if (!pscipProcess) {
    throw new Error('Processo PSCIP não encontrado');
  }

  if (!pscipProcess.autoVistoriaElegivel) {
    throw new Error('Processo PSCIP não elegível para auto vistoria');
  }

  if (pscipProcess.status !== 'aprovado') {
    throw new Error('Processo PSCIP não está aprovado');
  }

  // Verificar se já existe vistoria para este processo
  const existingVistoria = await this.vistoriaRepository.findByPscipProcess(pscipProcessId);
  if (existingVistoria) {
    throw new Error('Já existe vistoria para este processo PSCIP');
  }

  // Obter checklist baseado no tipo de ocupação
  const checklist = await this.checklistService.getByTipoOcupacao(
    pscipProcess.edificacao.tipoOcupacao
  );

  // Criar vistoria
  const vistoriaData: Omit<Vistoria, 'id'> = {
    edificacao: pscipProcess.edificacao,
    checklist: [],
    fotos: [],
    status: 'aguardando_responsavel',
    dataInicio: new Date(),
    observacoesGerais,
    responsavelTecnicoId: userId,
    prazoVencimento: this.calculatePrazoVencimento(),
    dataAtribuicao: new Date()
  };

  const vistoria = await this.vistoriaRepository.create(vistoriaData);

  // Adicionar checklist à vistoria
  vistoria.checklist = checklist.map(item => ({
    id: generateId(),
    checklistItemId: item.id,
    resposta: '',
    observacao: '',
    dataResposta: new Date()
  }));

  return vistoria;
}
```

#### updateChecklist(vistoriaId: string, responses: ChecklistResponse[], userId: string): Promise<ProgressResult>

Atualiza respostas do checklist.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria
- `responses` (ChecklistResponse[]): Respostas do checklist
- `userId` (string): ID do usuário

**Retorno**:
```typescript
interface ProgressResult {
  progresso: number;
  totalItens: number;
  itensRespondidos: number;
  itensObrigatorios: number;
  itensObrigatoriosRespondidos: number;
}
```

#### addFoto(vistoriaId: string, fotoData: Omit<Foto, 'id'>, userId: string): Promise<Foto>

Adiciona foto à vistoria.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria
- `fotoData` (Omit<Foto, 'id'>): Dados da foto
- `userId` (string): ID do usuário

**Retorno**:
- `Promise<Foto>`: Foto adicionada

#### removeFoto(vistoriaId: string, fotoId: string, userId: string): Promise<void>

Remove foto da vistoria.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria
- `fotoId` (string): ID da foto
- `userId` (string): ID do usuário

#### finalizar(vistoriaId: string, observacoesGerais: string, userId: string): Promise<Vistoria>

Finaliza vistoria e envia para aprovação.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria
- `observacoesGerais` (string): Observações gerais
- `userId` (string): ID do usuário

**Retorno**:
- `Promise<Vistoria>`: Vistoria finalizada

#### aprovar(vistoriaId: string, aprovada: boolean, comentarios: string, userId: string): Promise<Vistoria>

Aprova ou reprova vistoria.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria
- `aprovada` (boolean): Se foi aprovada
- `comentarios` (string): Comentários da aprovação
- `userId` (string): ID do usuário

**Retorno**:
- `Promise<Vistoria>`: Vistoria atualizada

#### atribuir(vistoriaId: string, responsavelTecnicoId: string, userId: string): Promise<Vistoria>

Atribui vistoria a responsável técnico.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria
- `responsavelTecnicoId` (string): ID do RT
- `userId` (string): ID do usuário (deve ser admin)

#### getStats(filters: StatsFilters): Promise<VistoriaStats>

Retorna estatísticas de vistorias.

**Parâmetros**:
```typescript
interface StatsFilters {
  userId?: string;
  userRole: string;
  periodo?: {
    inicio: Date;
    fim: Date;
  };
}
```

**Retorno**:
```typescript
interface VistoriaStats {
  totalVistorias: number;
  vistoriasPendentes: number;
  vistoriasEmExecucao: number;
  vistoriasAguardandoAprovacao: number;
  vistoriasAprovadas: number;
  vistoriasReprovadas: number;
  vistoriasHoje: number;
  vistoriasSemana: number;
  vistoriasMes: number;
}
```

### Métodos Privados

#### calculateProgress(vistoriaId: string): Promise<ProgressResult>

Calcula progresso da vistoria.

#### validateVistoriaAccess(vistoria: Vistoria, userId: string, userRole: string): void

Valida acesso à vistoria.

#### generateProtocolo(): Promise<string>

Gera protocolo único para vistoria.

#### calculatePrazoVencimento(): Date

Calcula prazo de vencimento.

---

## ChecklistService

**Localização**: `src/services/ChecklistService.ts`

**Responsabilidades**:
- Gerenciamento de itens de checklist
- Validação de respostas
- Cálculo de progresso
- Geração de relatórios

### Métodos Públicos

#### getByTipoOcupacao(tipoOcupacao: string): Promise<ChecklistItem[]>

Retorna itens de checklist por tipo de ocupação.

**Parâmetros**:
- `tipoOcupacao` (string): Tipo de ocupação

**Retorno**:
- `Promise<ChecklistItem[]>`: Lista de itens

#### validateResponses(responses: ChecklistResponse[]): Promise<void>

Valida respostas do checklist.

**Parâmetros**:
- `responses` (ChecklistResponse[]): Respostas a validar

#### calculateProgress(vistoriaId: string): Promise<ProgressResult>

Calcula progresso do checklist.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria

**Retorno**:
- `Promise<ProgressResult>`: Resultado do progresso

#### generateSummary(vistoriaId: string): Promise<ChecklistSummary>

Gera resumo quantitativo do checklist.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria

**Retorno**:
```typescript
interface ChecklistSummary {
  totalItens: number;
  itensRespondidos: number;
  respostasPositivas: number;
  respostasNegativas: number;
  itensComObservacao: number;
  categorias: CategoriaSummary[];
}

interface CategoriaSummary {
  categoria: string;
  total: number;
  positivas: number;
  negativas: number;
}
```

#### getTiposOcupacao(): Promise<TipoOcupacao[]>

Retorna tipos de ocupação suportados.

**Retorno**:
```typescript
interface TipoOcupacao {
  tipo: string;
  nome: string;
  descricao: string;
  totalItens: number;
}
```

---

## PscipService

**Localização**: `src/services/PscipService.ts`

**Responsabilidades**:
- Gerenciamento de processos PSCIP
- Validação de elegibilidade
- Filtros e buscas
- Relatórios de processos

### Métodos Públicos

#### getAll(filters: PscipFilters): Promise<PscipProcess[]>

Retorna lista de processos PSCIP.

**Parâmetros**:
```typescript
interface PscipFilters {
  status?: string;
  risco?: string;
  cidade?: string;
  dataAprovacaoInicio?: Date;
  dataAprovacaoFim?: Date;
  page: number;
  limit: number;
}
```

**Retorno**:
- `Promise<PscipProcess[]>`: Lista de processos

#### getById(id: string): Promise<PscipProcess | null>

Retorna processo PSCIP específico.

**Parâmetros**:
- `id` (string): ID do processo

**Retorno**:
- `Promise<PscipProcess | null>`: Processo ou null

#### getElegiveis(): Promise<PscipProcess[]>

Retorna processos elegíveis para auto vistoria.

**Retorno**:
- `Promise<PscipProcess[]>`: Lista de processos elegíveis

#### validateElegibilidade(processoId: string): Promise<boolean>

Valida se processo é elegível.

**Parâmetros**:
- `processoId` (string): ID do processo

**Retorno**:
- `Promise<boolean>`: Se é elegível

#### getStats(): Promise<PscipStats>

Retorna estatísticas de processos PSCIP.

**Retorno**:
```typescript
interface PscipStats {
  totalProcessos: number;
  processosAprovados: number;
  processosPendentes: number;
  processosReprovados: number;
  processosElegiveis: number;
  processosPorRisco: {
    baixo: number;
    medio: number;
    alto: number;
  };
  processosPorCidade: Record<string, number>;
}
```

---

## ResponsavelTecnicoService

**Localização**: `src/services/ResponsavelTecnicoService.ts`

**Responsabilidades**:
- Gerenciamento de responsáveis técnicos
- Validação de dados
- Controle de status
- Relatórios de RTs

### Métodos Públicos

#### getAll(filters: RTFilters): Promise<User[]>

Retorna lista de responsáveis técnicos.

**Parâmetros**:
```typescript
interface RTFilters {
  status?: string;
  page: number;
  limit: number;
}
```

**Retorno**:
- `Promise<User[]>`: Lista de RTs

#### getById(id: string): Promise<User | null>

Retorna responsável técnico específico.

**Parâmetros**:
- `id` (string): ID do RT

**Retorno**:
- `Promise<User | null>`: RT ou null

#### create(data: CreateRTData): Promise<User>

Cria novo responsável técnico.

**Parâmetros**:
```typescript
interface CreateRTData {
  email: string;
  name: string;
  crea: string;
  telefone?: string;
}
```

**Retorno**:
- `Promise<User>`: RT criado

#### update(id: string, data: UpdateRTData): Promise<User>

Atualiza responsável técnico.

**Parâmetros**:
- `id` (string): ID do RT
- `data` (UpdateRTData): Dados para atualizar

**Retorno**:
- `Promise<User>`: RT atualizado

#### delete(id: string): Promise<boolean>

Remove responsável técnico.

**Parâmetros**:
- `id` (string): ID do RT

**Retorno**:
- `Promise<boolean>`: Se foi removido

#### activate(id: string): Promise<User>

Ativa responsável técnico.

**Parâmetros**:
- `id` (string): ID do RT

**Retorno**:
- `Promise<User>`: RT ativado

#### deactivate(id: string): Promise<User>

Desativa responsável técnico.

**Parâmetros**:
- `id` (string): ID do RT

**Retorno**:
- `Promise<User>`: RT desativado

#### getAtivos(): Promise<User[]>

Retorna lista de RTs ativos.

**Retorno**:
- `Promise<User[]>`: Lista de RTs ativos

#### getStats(): Promise<RTStats>

Retorna estatísticas de responsáveis técnicos.

**Retorno**:
```typescript
interface RTStats {
  totalRTs: number;
  rtsAtivos: number;
  rtsInativos: number;
  rtsPendentes: number;
  rtsComVistorias: number;
  rtsSemVistorias: number;
}
```

### Métodos Privados

#### validateRTData(data: CreateRTData): void

Valida dados do RT.

#### checkUniqueEmail(email: string): Promise<boolean>

Verifica se email é único.

#### checkUniqueCREA(crea: string): Promise<boolean>

Verifica se CREA é único.

---

## RelatorioService

**Localização**: `src/services/RelatorioService.ts`

**Responsabilidades**:
- Geração de relatórios
- Exportação de dados
- Estatísticas consolidadas
- Análises de performance

### Métodos Públicos

#### generateVistoriasReport(filters: ReportFilters): Promise<ReportData>

Gera relatório de vistorias.

**Parâmetros**:
```typescript
interface ReportFilters {
  periodo: {
    inicio: Date;
    fim: Date;
  };
  status?: string[];
  responsavelTecnicoId?: string;
  cidade?: string;
  tipoOcupacao?: string[];
}
```

**Retorno**:
```typescript
interface ReportData {
  periodo: {
    inicio: Date;
    fim: Date;
  };
  totalVistorias: number;
  vistoriasPorStatus: Record<string, number>;
  vistoriasPorRT: Record<string, number>;
  vistoriasPorCidade: Record<string, number>;
  vistoriasPorTipoOcupacao: Record<string, number>;
  tempoMedioExecucao: number;
  taxaAprovacao: number;
  detalhes: VistoriaReportItem[];
}
```

#### generateRTReport(filters: RTReportFilters): Promise<RTReportData>

Gera relatório de responsáveis técnicos.

**Parâmetros**:
```typescript
interface RTReportFilters {
  periodo: {
    inicio: Date;
    fim: Date;
  };
  rtIds?: string[];
}
```

#### generatePscipReport(filters: PscipReportFilters): Promise<PscipReportData>

Gera relatório de processos PSCIP.

#### exportToExcel(reportData: ReportData, format: 'xlsx' | 'csv'): Promise<Buffer>

Exporta relatório para Excel/CSV.

**Parâmetros**:
- `reportData` (ReportData): Dados do relatório
- `format` ('xlsx' | 'csv'): Formato de exportação

**Retorno**:
- `Promise<Buffer>`: Arquivo gerado

#### exportToPDF(reportData: ReportData): Promise<Buffer>

Exporta relatório para PDF.

**Parâmetros**:
- `reportData` (ReportData): Dados do relatório

**Retorno**:
- `Promise<Buffer>`: Arquivo PDF

---

## NotificationService

**Localização**: `src/services/NotificationService.ts`

**Responsabilidades**:
- Gerenciamento de notificações
- Envio de alertas
- Templates de mensagens
- Histórico de notificações

### Métodos Públicos

#### sendVistoriaFinalizada(vistoriaId: string): Promise<void>

Envia notificação de vistoria finalizada.

**Parâmetros**:
- `vistoriaId` (string): ID da vistoria

#### sendVistoriaAprovada(vistoriaId: string): Promise<void>

Envia notificação de vistoria aprovada.

#### sendVistoriaReprovada(vistoriaId: string): Promise<void>

Envia notificação de vistoria reprovada.

#### sendPrazoVencendo(vistoriaId: string): Promise<void>

Envia notificação de prazo vencendo.

#### getNotifications(userId: string): Promise<Notification[]>

Retorna notificações do usuário.

**Parâmetros**:
- `userId` (string): ID do usuário

**Retorno**:
- `Promise<Notification[]>`: Lista de notificações

#### markAsRead(notificationId: string): Promise<void>

Marca notificação como lida.

**Parâmetros**:
- `notificationId` (string): ID da notificação

---

## AuditService

**Localização**: `src/services/AuditService.ts`

**Responsabilidades**:
- Auditoria de operações
- Log de alterações
- Rastreamento de ações
- Relatórios de auditoria

### Métodos Públicos

#### logAction(action: AuditAction): Promise<void>

Registra ação na auditoria.

**Parâmetros**:
```typescript
interface AuditAction {
  tableName: string;
  recordId: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  oldValues?: any;
  newValues?: any;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
}
```

#### getAuditLog(filters: AuditFilters): Promise<AuditLog[]>

Retorna log de auditoria.

**Parâmetros**:
```typescript
interface AuditFilters {
  tableName?: string;
  recordId?: string;
  userId?: string;
  action?: string;
  dataInicio?: Date;
  dataFim?: Date;
  page: number;
  limit: number;
}
```

**Retorno**:
- `Promise<AuditLog[]>`: Lista de logs

#### getAuditTrail(recordId: string): Promise<AuditLog[]>

Retorna trilha de auditoria de um registro.

**Parâmetros**:
- `recordId` (string): ID do registro

**Retorno**:
- `Promise<AuditLog[]>`: Trilha de auditoria

---

## Padrões de Implementação

### 1. Validação de Dados

```typescript
// Padrão de validação em services
async create(data: CreateData): Promise<Entity> {
  // Validar dados obrigatórios
  if (!data.email) {
    throw new Error('Email é obrigatório');
  }

  // Validar formato
  if (!this.isValidEmail(data.email)) {
    throw new Error('Email inválido');
  }

  // Validar unicidade
  const existing = await this.repository.findByEmail(data.email);
  if (existing) {
    throw new Error('Email já existe');
  }

  // Criar entidade
  return await this.repository.create(data);
}
```

### 2. Tratamento de Erros

```typescript
// Padrão de tratamento de erros
async operation(params: any): Promise<Result> {
  try {
    // Validações
    this.validateParams(params);
    
    // Lógica de negócio
    const result = await this.executeOperation(params);
    
    return result;
  } catch (error) {
    // Log do erro
    console.error('Service Error:', error);
    
    // Re-throw com contexto
    throw new Error(`Erro na operação: ${error.message}`);
  }
}
```

### 3. Orquestração de Services

```typescript
// Padrão de orquestração
async complexOperation(params: any): Promise<Result> {
  // 1. Validar com service relacionado
  await this.relatedService.validate(params);
  
  // 2. Executar operação principal
  const result = await this.mainOperation(params);
  
  // 3. Atualizar dados relacionados
  await this.relatedService.update(result);
  
  // 4. Enviar notificações
  await this.notificationService.notify(result);
  
  return result;
}
```

### 4. Cálculos e Transformações

```typescript
// Padrão para cálculos
private calculateProgress(data: any[]): ProgressResult {
  const total = data.length;
  const completed = data.filter(item => item.completed).length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  return {
    total,
    completed,
    progress,
    remaining: total - completed
  };
}
```

## Conclusão

Os services do backend fornecem:

- **Lógica de Negócio**: Centralizada e bem organizada
- **Validações**: Robustas e consistentes
- **Orquestração**: Coordenação entre múltiplos repositories
- **Reutilização**: Métodos compartilhados entre controllers
- **Testabilidade**: Lógica isolada e testável
- **Manutenibilidade**: Código limpo e bem documentado

Esta estrutura de services garante um sistema robusto, seguro e eficiente para o gerenciamento de vistorias digitais.
