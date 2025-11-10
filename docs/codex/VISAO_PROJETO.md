# Documento de Visão do Projeto — Sistema de Auto Vistoria Digital CBMMT

## 1. Visão Geral

O Sistema de Auto Vistoria Digital do Corpo de Bombeiros Militar de Mato Grosso (CBMMT) é uma aplicação web completa desenvolvida para digitalizar e otimizar o processo de vistorias técnicas em edificações. O sistema integra administradores e responsáveis técnicos em um fluxo único para acompanhar processos PSCIP (Projeto de Segurança Contra Incêndio e Pânico) aprovados, executar auto vistorias digitais e consolidar as evidências exigidas pelas normas técnicas.

### 1.1 Descrição do Problema

Antes da implementação deste sistema, o processo de vistoria era realizado de forma manual, envolvendo:
- Documentação física que podia ser perdida ou danificada
- Processo demorado e propenso a erros
- Dificuldade de rastreabilidade e auditoria
- Falta de integração entre processos PSCIP e execução de vistorias
- Ausência de evidências georreferenciadas

### 1.2 Solução Proposta

O Sistema de Auto Vistoria Digital oferece:
- **Digitalização completa**: Checklist digital, fotos com GPS, documentos eletrônicos
- **Integração com PSCIP**: Conexão direta entre processos aprovados e vistorias
- **Rastreabilidade total**: Histórico completo de todas as ações e alterações
- **Workflow estruturado**: Processo padronizado desde criação até aprovação
- **Acessibilidade**: Interface responsiva acessível de qualquer dispositivo

## 2. Objetivos e Escopo

### 2.1 Objetivos Principais

1. **Digitalização**: Substituir processos manuais de vistoria por fluxos digitais completos
2. **Integração**: Conectar processos PSCIP aprovados com execução de vistorias de forma automatizada
3. **Rastreabilidade**: Garantir auditoria completa de todas as ações realizadas no sistema
4. **Eficiência**: Reduzir tempo e recursos necessários para realização de vistorias
5. **Conformidade**: Assegurar cumprimento de normas técnicas e regulamentações vigentes

### 2.2 Escopo do Sistema

#### 2.2.1 Funcionalidades Implementadas (Escopo Atual)

- ✅ Autenticação e autorização por perfis (Administrador e Responsável Técnico)
- ✅ Dashboard personalizado por perfil de usuário
- ✅ Criação de vistorias a partir de processos PSCIP elegíveis
- ✅ Checklist dinâmico baseado no tipo de ocupação da edificação
- ✅ Captura de fotos com geolocalização GPS
- ✅ Gestão de responsáveis técnicos
- ✅ Aprovação/reprovação de vistorias por administradores
- ✅ Atribuição manual de vistorias a responsáveis técnicos
- ✅ Visualização de processos PSCIP com filtros
- ✅ Estatísticas e relatórios básicos

#### 2.2.2 Funcionalidades Planejadas (Escopo Futuro)

- 📋 Cadastro completo de edificações (baseado em SST_US_01 a SST_US_06)
- 💰 Cálculo e geração de taxas/boleto (baseado em SST_US_12, SST_US_13, SST_US_16)
- 📊 Análise avançada de processos (baseado em SST_US_17, SST_US_18)
- 📁 Gerenciamento completo de arquivos (baseado em SST_US_10, SST_US_11, SST_US_19, SST_US_21)
- 📜 Histórico detalhado e validação (baseado em SST_US_20)
- 🔄 Atualização de dados (baseado em UC025, UC026, UC027)

### 2.3 Limitações e Exclusões

- **Não inclui**: Integração direta com sistema PSCIP (atualmente usa dados mockados)
- **Não inclui**: Geração de boletos bancários (planejado para futuro)
- **Não inclui**: Assinatura digital ICP-Brasil (planejado para futuro)
- **Não inclui**: Notificações por email/SMS (planejado para futuro)

## 3. Stakeholders e Atores

### 3.1 Stakeholders

- **CBMMT (Corpo de Bombeiros Militar de Mato Grosso)**: Proprietário e principal beneficiário do sistema
- **Gestores**: Administradores que supervisionam processos e aprovam vistorias
- **Equipe Técnica**: Profissionais responsáveis pela análise e validação técnica
- **Responsáveis Técnicos**: Profissionais habilitados que executam as vistorias
- **Equipe de TI**: Responsável pelo desenvolvimento, manutenção e suporte técnico

### 3.2 Atores do Sistema

#### 3.2.1 Administrador
- **Descrição**: Usuário com permissões administrativas completas
- **Responsabilidades**:
  - Gerenciar responsáveis técnicos
  - Aprovar/reprovar vistorias
  - Atribuir vistorias a responsáveis técnicos
  - Visualizar todas as vistorias e processos
  - Acessar relatórios e estatísticas gerais

#### 3.2.2 Responsável Técnico (RT)
- **Descrição**: Profissional habilitado (CREA) para executar vistorias
- **Responsabilidades**:
  - Iniciar vistorias a partir de processos PSCIP
  - Preencher checklist de vistoria
  - Capturar fotos com geolocalização
  - Finalizar vistorias para aprovação
  - Visualizar vistorias atribuídas

#### 3.2.3 Sistema PSCIP
- **Descrição**: Sistema externo de processos aprovados (atualmente mockado)
- **Responsabilidades**:
  - Fornecer dados de processos PSCIP aprovados
  - Indicar processos elegíveis para auto vistoria
  - Fornecer dados de edificações e responsáveis técnicos

## 4. Contexto Organizacional

### 4.1 Ambiente Organizacional

O sistema está inserido no contexto do Corpo de Bombeiros Militar de Mato Grosso, uma instituição pública responsável pela segurança contra incêndio e pânico no estado. O sistema apoia diretamente os processos de fiscalização e controle de segurança em edificações.

### 4.2 Integrações

- **Integração com PSCIP**: Planejada para integração futura com sistema de processos PSCIP
- **Integração com sistemas internos**: Possibilidade de integração com outros sistemas do CBMMT
- **Integração com serviços externos**: Planejada integração com Gov.br e assinatura digital ICP-Brasil

### 4.3 Requisitos Legais e Regulatórios

- **Normas Técnicas**: Conformidade com normas de segurança contra incêndio e pânico
- **LGPD**: Proteção de dados pessoais conforme Lei Geral de Proteção de Dados
- **Regulamentações CREA**: Respeito às regulamentações do Conselho Regional de Engenharia e Agronomia
- **Normas do CBMMT**: Conformidade com regulamentos internos da instituição

## 5. Justificativa e Benefícios

### 5.1 Justificativa

A implementação do Sistema de Auto Vistoria Digital justifica-se pela necessidade de:
- Modernizar processos administrativos do CBMMT
- Melhorar a eficiência operacional
- Garantir rastreabilidade e auditoria completa
- Reduzir custos operacionais
- Melhorar a qualidade dos dados coletados
- Facilitar a tomada de decisões baseada em dados

### 5.2 Benefícios Esperados

#### 5.2.1 Benefícios Operacionais
- **Agilidade**: Redução significativa do tempo necessário para realização de vistorias
- **Eficiência**: Eliminação de retrabalho e processos redundantes
- **Padronização**: Processo uniforme e consistente para todas as vistorias
- **Rastreabilidade**: Histórico completo e auditável de todas as ações

#### 5.2.2 Benefícios Estratégicos
- **Qualidade dos Dados**: Dados estruturados e validados automaticamente
- **Tomada de Decisão**: Acesso a estatísticas e relatórios em tempo real
- **Conformidade**: Garantia de cumprimento de normas técnicas e regulamentações
- **Transparência**: Processo transparente e auditável

#### 5.2.3 Benefícios para Usuários
- **Responsáveis Técnicos**: Interface intuitiva e processo simplificado
- **Administradores**: Visão completa e controle total sobre processos
- **CBMMT**: Melhoria na gestão e controle de processos

### 5.3 Métricas de Sucesso

- Redução de 50% no tempo médio de realização de vistorias
- 100% das vistorias com evidências fotográficas georreferenciadas
- Redução de 80% em erros de documentação
- Aumento de 30% na produtividade dos responsáveis técnicos
- 100% de rastreabilidade de todas as ações no sistema

## 6. Visão de Futuro

### 6.1 Evolução Planejada

O sistema está preparado para evoluções futuras baseadas nas referências do SST-BM (Sistema de Segurança Técnica do Bombeiros Militar), incluindo:
- Cadastro completo de edificações
- Cálculo e geração automática de taxas
- Análise avançada de processos
- Gerenciamento completo de documentos
- Integração com sistemas externos

### 6.2 Roadmap

- **Fase 1 (Atual)**: Funcionalidades básicas de vistoria digital
- **Fase 2**: Cadastro completo e gestão de edificações
- **Fase 3**: Cálculo e geração de taxas
- **Fase 4**: Análise avançada e relatórios
- **Fase 5**: Integrações externas e assinatura digital

## 7. Referências

- Documentos de referência na pasta `docs/DOCUMENTACAO/`
- Arquitetura do sistema: `docs/codex/ARQUITETURA.md`
- Casos de uso: `docs/codex/CASOS_DE_USO.md`
- Requisitos: `docs/codex/REQUISITOS.md`

