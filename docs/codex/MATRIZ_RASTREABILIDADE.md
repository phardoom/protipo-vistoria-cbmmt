# Matriz de Rastreabilidade

Relações entre requisitos, casos de uso, regras de negócio, componentes e testes.

## Visões Principais
- Requisitos vs Casos de Uso
- Casos de Uso vs Regras de Negócio
- Requisitos vs Componentes (módulos/código)
- Requisitos vs Testes

## Tabela (exemplo de estrutura)

| ID | Tipo | Descrição | Relacionados |
|----|------|-----------|--------------|
| RF001 | Requisito | [desc] | UC01, RN-CAD-001, API /edificacoes, TC-001 |
| UC01 | Caso de Uso | Cadastro da Edificação | RF001, RN-CAD-001 |
| RN-CAD-001 | Regra | [desc] | UC01, RF001 |
| TC-001 | Teste | [desc] | RF001, UC01 |

