# Plano de Documentação — Sistema de Auto Vistoria Digital (CBMMT)

Este plano organiza a documentação técnica e funcional do sistema em frentes, fases e estrutura de pastas, priorizando o que já existe no repositório e os documentos de referência em `docs/DOCUMENTACAO/`.

## Objetivos
- Consolidar a visão, requisitos, casos de uso, regras de negócio e modelagem de dados do sistema atual.
- Mapear as referências SST-BM (SST_US_01…21 e UC025…027) para orientar evoluções.
- Criar rastreabilidade entre requisitos, casos de uso, regras, componentes e testes.

## Frentes de Trabalho
- Frente 1 (prioritária): Documentação do sistema atual
  - Baseada em código, rotas, controllers, services e documentação já existente neste repositório.
  - Completar casos de uso implementados e dicionário de dados com base em `docs/DATABASE_ATUAL.md` e `docs/DICIONARIO_DADOS.md`.
- Frente 2 (secundária): Documentação de referência
  - Usar `docs/DOCUMENTACAO/` (SST_US, UC025–UC027, DER/DRQ/Visão/Dicionário) como guia para evoluções.
  - Planejar integrações e roadmap de futuras funcionalidades.

## Priorização por Fases
- Fase 1 — Essenciais (Imediato)
  - `docs/VISAO_PROJETO.md`
  - `docs/REQUISITOS.md`
  - `docs/CASOS_DE_USO_*.md` (consolidados por categoria)
  - `docs/modelagem/DICIONARIO_DADOS_COMPLETO.md`
  - `docs/REGRAS_NEGOCIO.md`
- Fase 2 — Importantes (Curto Prazo)
  - `docs/modelagem/DER.md`
  - `docs/ESPECIFICACOES_FUNCIONAIS.md`
  - `docs/MATRIZ_RASTREABILIDADE.md`
  - `docs/ESPECIFICACAO_INTERFACE.md`
  - `docs/testes/PLANO_TESTES.md`
- Fase 3 — Complementares (Médio Prazo)
  - `docs/MANUAL_USUARIO.md`
  - `docs/integracao/INTEGRACAO_PSCIP.md`
  - `docs/implantacao/PLANO_IMPLANTACAO.md`
  - `docs/seguranca/SEGURANCA.md`
  - `docs/arquitetura/ARQUITETURA_DADOS.md`
- Fase 4 — Suporte (Longo Prazo)
  - `docs/implantacao/MANUAL_OPERACAO.md`
  - `docs/seguranca/ANALISE_RISCOS.md`
  - `docs/integracao/INTEGRACOES_EXTERNAS.md`
  - `docs/testes/CASOS_TESTE.md`
  - `docs/arquitetura/ARQUITETURA_SEGURANCA.md`

## Próximos Passos (Imediato)
- Revisar código: controllers, services, rotas, componentes (frontend) e camadas (backend).
- Completar `docs/CASOS_DE_USO_*.md` com base no que já está implementado.
- Criar `docs/VISAO_PROJETO.md` com foco no sistema atual.
- Consolidar regras de negócio em `docs/REGRAS_NEGOCIO.md`.
- Expandir dicionário de dados em `docs/modelagem/DICIONARIO_DADOS_COMPLETO.md` usando `docs/DATABASE_ATUAL.md`.

## Observações Importantes
- Não confundir: Sistema atual (Auto Vistoria Digital) vs. SST-BM completo.
- Priorizar: primeiro documentar o que existe, depois planejar expansões.
- Usar `docs/DOCUMENTACAO/` como referência abrangente do domínio.
- Manter compatibilidade futura com SST-BM.

## Formato Padrão para Casos de Uso
Cada caso de uso deve seguir o padrão abaixo (arquivo de referência: `docs/casos-de-uso/_TEMPLATE_UC.md`).

```
## UC[ID]: [Nome do Caso de Uso]

### Informações Básicas
- ID: UC[ID]
- Nome: [Nome descritivo]
- Atores: [Lista de atores]
- Descrição: [Descrição resumida]
- Prioridade: Alta/Média/Baixa
- Fonte: SST_US_[XX] / UC[XXX]

### Pré-condições
- [Lista de pré-condições]

### Fluxo Principal
1. [Passo 1]
2. [Passo 2]

### Fluxos Alternativos
#### FA[ID].[N]: [Nome do Fluxo Alternativo]
1. [Passo 1]

### Pós-condições
- [Lista de pós-condições]

### Regras de Negócio Aplicáveis
- RN-[MODULO]-[ID]: [Descrição]

### Requisitos Relacionados
- RF[ID]: [Descrição]
- RNF[ID]: [Descrição]

### Protótipos/Mockups
[Links ou referências a wireframes]

### Notas de Implementação
[Observações técnicas relevantes]
```

