import { User, Checklist, ChecklistItem, Vistoria, Edificacao, PscipProcess, PscipFilters, Legislacao, LegislacaoVersao, ChecklistItemLegislacao, ComplianceAudit, Unidade, UnidadeResponsavel, UnidadeFilters, TipoUnidade, UnidadeHierarquia } from '../types';

// Dados mockados de usuários
const mockUsers: User[] = [
  {
    id: '0',
    email: 'super_admin@vistoria.com',
    name: 'Super Administrador',
    role: 'super_admin',
    status: 'ativo',
    createdAt: new Date('2024-01-01')
  },
  {
    id: '1',
    email: 'admin@vistoria.com',
    name: 'Administrador Sistema',
    role: 'admin',
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    email: 'rt@vistoria.com',
    name: 'Responsável Técnico',
    role: 'responsavel_tecnico',
    crea: '123456',
    telefone: '(65) 99999-9999',
    status: 'ativo',
    createdAt: new Date('2024-01-01')
  },
  {
    id: '3',
    email: 'joao.silva@engenharia.com',
    name: 'João Silva',
    role: 'responsavel_tecnico',
    crea: '789012',
    telefone: '(65) 98888-8888',
    status: 'ativo',
    createdAt: new Date('2024-01-15')
  },
  {
    id: '4',
    email: 'maria.santos@engenharia.com',
    name: 'Maria Santos',
    role: 'responsavel_tecnico',
    crea: '345678',
    telefone: '(65) 97777-7777',
    status: 'ativo',
    createdAt: new Date('2024-02-01')
  },
  {
    id: '5',
    email: 'carlos.oliveira@engenharia.com',
    name: 'Carlos Oliveira',
    role: 'responsavel_tecnico',
    crea: '901234',
    telefone: '(65) 96666-6666',
    status: 'inativo',
    createdAt: new Date('2024-02-15')
  }
];

// Dados mockados de checklists por tipo de ocupação baseados na Norma Técnica PSCIP
const mockChecklists: Record<string, ChecklistItem[]> = {
  comercial: [
    // 1. Saídas de Emergência
    { id: 'saidas_1', description: 'Portas de emergência com largura adequada e sentido de abertura correto', category: 'Saídas de Emergência', required: true },
    { id: 'saidas_2', description: 'Barras antipânico instaladas nas portas de emergência', category: 'Saídas de Emergência', required: true },
    { id: 'saidas_3', description: 'Escadas com largura adequada e corrimãos na altura correta', category: 'Saídas de Emergência', required: true },
    { id: 'saidas_4', description: 'Guarda-corpos com altura adequada nas escadas', category: 'Saídas de Emergência', required: true },
    { id: 'saidas_5', description: 'Piso antiderrapante nas escadas e rampas', category: 'Saídas de Emergência', required: true },
    { id: 'saidas_6', description: 'Placas de lotação em locais de reunião de público', category: 'Saídas de Emergência', required: true },
    { id: 'saidas_7', description: 'Ventilação adequada da escada (janelas, dutos)', category: 'Saídas de Emergência', required: false },
    
    // 2. Sinalização de Emergência
    { id: 'sinal_1', description: 'Placas indicando rotas de fuga e mudanças de direção', category: 'Sinalização de Emergência', required: true },
    { id: 'sinal_2', description: 'Placas indicando localização de extintores', category: 'Sinalização de Emergência', required: true },
    { id: 'sinal_3', description: 'Placas indicando localização de hidrantes', category: 'Sinalização de Emergência', required: true },
    { id: 'sinal_4', description: 'Placas indicando acionadores de alarme', category: 'Sinalização de Emergência', required: true },
    { id: 'sinal_5', description: 'Placas de "SAÍDA" nas portas de emergência', category: 'Sinalização de Emergência', required: true },
    { id: 'sinal_6', description: 'Sinalização de perigo para riscos específicos (GLP, inflamáveis)', category: 'Sinalização de Emergência', required: false },
    
    // 3. Iluminação de Emergência
    { id: 'ilum_1', description: 'Pontos de iluminação ao longo das rotas de fuga', category: 'Iluminação de Emergência', required: true },
    { id: 'ilum_2', description: 'Blocos autônomos instalados na altura e localização corretas', category: 'Iluminação de Emergência', required: false },
    { id: 'ilum_3', description: 'Sistema centralizado/GMG com central de baterias', category: 'Iluminação de Emergência', required: false },
    { id: 'ilum_4', description: 'Reservatório de combustível com bacia de contenção', category: 'Iluminação de Emergência', required: false },
    
    // 4. Sistema de Proteção por Extintores
    { id: 'ext_1', description: 'Extintores do tipo adequado (AP, PQS, CO2) instalados', category: 'Sistema de Extintores', required: true },
    { id: 'ext_2', description: 'Extintores instalados na altura correta', category: 'Sistema de Extintores', required: true },
    { id: 'ext_3', description: 'Demarcação de piso ("caixa" vermelha) nos locais dos extintores', category: 'Sistema de Extintores', required: true },
    
    // 5. Sistema de Hidrantes e Mangotinhos
    { id: 'hidr_1', description: 'Caixas de hidrante/mangotinho com mangueira e esguicho', category: 'Sistema de Hidrantes', required: true },
    { id: 'hidr_2', description: 'Botoeiras de acionamento da bomba de incêndio', category: 'Sistema de Hidrantes', required: true },
    { id: 'hidr_3', description: 'Casa de bombas com bomba(s) de incêndio', category: 'Sistema de Hidrantes', required: true },
    { id: 'hidr_4', description: 'Reservatório de incêndio com capacidade adequada', category: 'Sistema de Hidrantes', required: true },
    { id: 'hidr_5', description: 'Registro de recalque na calçada/entrada', category: 'Sistema de Hidrantes', required: true },
    
    // 6. Sistema de Detecção e Alarme de Incêndio
    { id: 'det_1', description: 'Central do sistema em local de supervisão', category: 'Detecção e Alarme', required: true },
    { id: 'det_2', description: 'Detectores de fumaça/calor instalados no teto', category: 'Detecção e Alarme', required: true },
    { id: 'det_3', description: 'Acionadores manuais ("quebre o vidro") nas rotas de fuga', category: 'Detecção e Alarme', required: true },
    { id: 'det_4', description: 'Sinalizadores sonoros e/ou visuais instalados', category: 'Detecção e Alarme', required: true },
    
    // 7. Medidas de Proteção Passiva
    { id: 'pass_1', description: 'Portas Corta-Fogo (PCF) desobstruídas e com fechamento automático', category: 'Proteção Passiva', required: true },
    { id: 'pass_2', description: 'Selos corta-fogo (fire stopping) em passagens de instalações', category: 'Proteção Passiva', required: true },
    
    // 8. Riscos Específicos
    { id: 'risc_1', description: 'Central de gás com sinalização e afastamentos adequados', category: 'Riscos Específicos', required: false },
    { id: 'risc_2', description: 'Subestação elétrica com paredes corta-fogo', category: 'Riscos Específicos', required: false },
    { id: 'risc_3', description: 'Cozinha profissional com sistema de exaustão', category: 'Riscos Específicos', required: false }
  ],
  industrial: [
    // Itens específicos para edificações industriais
    { id: 'ind_1', description: 'Sistema de detecção automática para áreas de risco', category: 'Detecção Automática', required: true },
    { id: 'ind_2', description: 'Sistema de supressão automática (sprinklers)', category: 'Supressão Automática', required: true },
    { id: 'ind_3', description: 'Controle rigoroso de materiais combustíveis', category: 'Controle de Materiais', required: true },
    { id: 'ind_4', description: 'Ventilação de emergência para áreas confinadas', category: 'Ventilação', required: true },
    { id: 'ind_5', description: 'Saídas de emergência dimensionadas para lotação', category: 'Saídas', required: true },
    { id: 'ind_6', description: 'Sistema de comunicação de emergência', category: 'Comunicação', required: true },
    { id: 'ind_7', description: 'Treinamento específico para funcionários', category: 'Treinamento', required: true },
    { id: 'ind_8', description: 'Manutenção preventiva documentada', category: 'Manutenção', required: true },
    { id: 'ind_9', description: 'Bacia de contenção para transformadores a óleo', category: 'Riscos Específicos', required: false },
    { id: 'ind_10', description: 'Sistema de exaustão para vapores inflamáveis', category: 'Riscos Específicos', required: false }
  ],
  residencial: [
    // Itens específicos para edificações residenciais
    { id: 'res_1', description: 'Detectores de fumaça em todos os dormitórios', category: 'Detecção', required: true },
    { id: 'res_2', description: 'Saídas de emergência desobstruídas', category: 'Saídas', required: true },
    { id: 'res_3', description: 'Extintores portáteis em áreas comuns', category: 'Combate', required: false },
    { id: 'res_4', description: 'Iluminação de emergência em corredores', category: 'Iluminação', required: true },
    { id: 'res_5', description: 'Sinalização de saídas de emergência', category: 'Sinalização', required: true },
    { id: 'res_6', description: 'Controle de materiais combustíveis', category: 'Prevenção', required: true },
    { id: 'res_7', description: 'Instalações elétricas seguras', category: 'Elétrica', required: true },
    { id: 'res_8', description: 'Plano de evacuação familiar', category: 'Planejamento', required: false },
    { id: 'res_9', description: 'Detectores de gás em cozinhas', category: 'Riscos Específicos', required: false },
    { id: 'res_10', description: 'Sistema de exaustão em cozinhas', category: 'Riscos Específicos', required: false }
  ]
};

// Armazenamento em memória para vistorias
let vistorias: Vistoria[] = [];
let edificacoes: Edificacao[] = [];
const mockPscipProcesses: PscipProcess[] = [
  {
    id: 'pscip-001',
    numeroProcesso: 'PSCIP/2024/0001',
    edificacao: {
      id: 'ed-001',
      endereco: 'Av. Historiador Rubens de Mendonça',
      numero: '1234',
      bairro: 'Centro Político',
      cidade: 'Cuiabá',
      cep: '78050-970',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Shopping Cuiabá',
        cpf: '00.000.000/0001-00',
        telefone: '(65) 99999-1001'
      },
      responsavelTecnico: {
        nome: 'Eng. Carlos Alberto',
        crea: 'MT-12345/D',
        telefone: '(65) 99999-2001'
      },
      coordenadas: {
        latitude: -15.588,
        longitude: -56.097
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Carlos Alberto',
      crea: 'MT-12345/D',
      telefone: '(65) 99999-2001',
      email: 'carlos.alberto@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-01-15'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Medidas executadas conforme projeto homologado.'
  },
  {
    id: 'pscip-002',
    numeroProcesso: 'PSCIP/2024/0002',
    edificacao: {
      id: 'ed-002',
      endereco: 'Rua das Flores',
      numero: '256',
      bairro: 'Jardim das Américas',
      cidade: 'Cuiabá',
      cep: '78060-400',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Condomínio Empresarial Flores',
        cpf: '11.111.111/0001-11',
        telefone: '(65) 98888-2002'
      },
      responsavelTecnico: {
        nome: 'Eng. Marina Costa',
        crea: 'MT-67890/D',
        telefone: '(65) 98888-3002'
      },
      coordenadas: {
        latitude: -15.601,
        longitude: -56.059
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Marina Costa',
      crea: 'MT-67890/D',
      telefone: '(65) 98888-3002',
      email: 'marina.costa@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-02-03'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Sistema de hidrantes em fase de testes finais.'
  },
  {
    id: 'pscip-003',
    numeroProcesso: 'PSCIP/2024/0003',
    edificacao: {
      id: 'ed-003',
      endereco: 'Av. Fernando Corrêa da Costa',
      numero: '3456',
      bairro: 'Boa Esperança',
      cidade: 'Cuiabá',
      cep: '78068-000',
      tipoOcupacao: 'industrial',
      proprietario: {
        nome: 'Indústria Verde Ltda.',
        cpf: '22.222.222/0001-22',
        telefone: '(65) 97777-3003'
      },
      responsavelTecnico: {
        nome: 'Eng. Ricardo Lopes',
        crea: 'MT-11223/D',
        telefone: '(65) 97777-4003'
      },
      coordenadas: {
        latitude: -15.651,
        longitude: -56.096
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Ricardo Lopes',
      crea: 'MT-11223/D',
      telefone: '(65) 97777-4003',
      email: 'ricardo.lopes@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-02-18'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: false,
    observacoes: 'Pendência documental referente ao sistema de ventilação.'
  },
  {
    id: 'pscip-004',
    numeroProcesso: 'PSCIP/2024/0004',
    edificacao: {
      id: 'ed-004',
      endereco: 'Rua Presidente Marques',
      numero: '785',
      bairro: 'Porto',
      cidade: 'Cuiabá',
      cep: '78020-300',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Hotel Porto Seguro',
        cpf: '33.333.333/0001-33',
        telefone: '(65) 96666-4004'
      },
      responsavelTecnico: {
        nome: 'Eng. Juliana Freitas',
        crea: 'MT-44556/D',
        telefone: '(65) 96666-5004'
      },
      coordenadas: {
        latitude: -15.6015,
        longitude: -56.0922
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Juliana Freitas',
      crea: 'MT-44556/D',
      telefone: '(65) 96666-5004',
      email: 'juliana.freitas@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-03-07'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Equipe treinada para plano de emergência.'
  },
  {
    id: 'pscip-005',
    numeroProcesso: 'PSCIP/2024/0005',
    edificacao: {
      id: 'ed-005',
      endereco: 'Av. Miguel Sutil',
      numero: '998',
      bairro: 'Duque de Caxias',
      cidade: 'Cuiabá',
      cep: '78043-300',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Centro Empresarial Miguel Sutil',
        cpf: '44.444.444/0001-44',
        telefone: '(65) 95555-5005'
      },
      responsavelTecnico: {
        nome: 'Eng. Pedro Nascimento',
        crea: 'MT-77889/D',
        telefone: '(65) 95555-6005'
      },
      coordenadas: {
        latitude: -15.5943,
        longitude: -56.0928
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Pedro Nascimento',
      crea: 'MT-77889/D',
      telefone: '(65) 95555-6005',
      email: 'pedro.nascimento@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-03-21'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Sistema de detecção automático homologado.'
  },
  {
    id: 'pscip-006',
    numeroProcesso: 'PSCIP/2024/0006',
    edificacao: {
      id: 'ed-006',
      endereco: 'Rua Estevão de Mendonça',
      numero: '415',
      bairro: 'Jardim Petrópolis',
      cidade: 'Cuiabá',
      cep: '78070-610',
      tipoOcupacao: 'residencial',
      proprietario: {
        nome: 'Residencial Jardins',
        cpf: '55.555.555/0001-55',
        telefone: '(65) 94444-6006'
      },
      responsavelTecnico: {
        nome: 'Eng. Ana Beatriz',
        crea: 'MT-99001/D',
        telefone: '(65) 94444-7006'
      },
      coordenadas: {
        latitude: -15.5897,
        longitude: -56.0745
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Ana Beatriz',
      crea: 'MT-99001/D',
      telefone: '(65) 94444-7006',
      email: 'ana.beatriz@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-04-02'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: false,
    observacoes: 'Aguardando laudo de iluminação de emergência.'
  },
  {
    id: 'pscip-007',
    numeroProcesso: 'PSCIP/2024/0007',
    edificacao: {
      id: 'ed-007',
      endereco: 'Av. República do Líbano',
      numero: '789',
      bairro: 'Jardim Europa',
      cidade: 'Cuiabá',
      cep: '78065-800',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Complexo Empresarial Europa',
        cpf: '66.666.666/0001-66',
        telefone: '(65) 93333-7007'
      },
      responsavelTecnico: {
        nome: 'Eng. Bruno Menezes',
        crea: 'MT-22334/D',
        telefone: '(65) 93333-8007'
      },
      coordenadas: {
        latitude: -15.5754,
        longitude: -56.0667
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Bruno Menezes',
      crea: 'MT-22334/D',
      telefone: '(65) 93333-8007',
      email: 'bruno.menezes@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-04-18'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Treinamento de brigada concluído.'
  },
  {
    id: 'pscip-008',
    numeroProcesso: 'PSCIP/2024/0008',
    edificacao: {
      id: 'ed-008',
      endereco: 'Rua Dr. Hélio Ponce de Arruda',
      numero: '150',
      bairro: 'Grande Terceiro',
      cidade: 'Cuiabá',
      cep: '78030-260',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Gastronomia Cuiabana',
        cpf: '77.777.777/0001-77',
        telefone: '(65) 92222-8008'
      },
      responsavelTecnico: {
        nome: 'Eng. Laura Martins',
        crea: 'MT-55667/D',
        telefone: '(65) 92222-9008'
      },
      coordenadas: {
        latitude: -15.6012,
        longitude: -56.0911
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Laura Martins',
      crea: 'MT-55667/D',
      telefone: '(65) 92222-9008',
      email: 'laura.martins@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-05-05'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: false,
    observacoes: 'Aguardando relatório final do comissionamento dos sistemas automáticos.'
  },
  {
    id: 'pscip-009',
    numeroProcesso: 'PSCIP/2024/0009',
    edificacao: {
      id: 'ed-009',
      endereco: 'Av. Tenente-Coronel Duarte',
      numero: '400',
      bairro: 'Centro',
      cidade: 'Cuiabá',
      cep: '78005-200',
      tipoOcupacao: 'comercial',
      proprietario: {
        nome: 'Galeria Centro Norte',
        cpf: '88.888.888/0001-88',
        telefone: '(65) 91111-9009'
      },
      responsavelTecnico: {
        nome: 'Eng. Felipe Rocha',
        crea: 'MT-88990/D',
        telefone: '(65) 91111-0009'
      },
      coordenadas: {
        latitude: -15.5988,
        longitude: -56.0936
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Felipe Rocha',
      crea: 'MT-88990/D',
      telefone: '(65) 91111-0009',
      email: 'felipe.rocha@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-05-22'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: false,
    observacoes: 'Aguardando ensaio de estanqueidade do sistema de sprinklers.'
  },
  {
    id: 'pscip-010',
    numeroProcesso: 'PSCIP/2024/0010',
    edificacao: {
      id: 'ed-010',
      endereco: 'Rua João Ponce de Arruda',
      numero: '980',
      bairro: 'Carumbé',
      cidade: 'Cuiabá',
      cep: '78035-600',
      tipoOcupacao: 'industrial',
      proprietario: {
        nome: 'Logística Norte MT',
        cpf: '99.999.999/0001-99',
        telefone: '(65) 90000-1010'
      },
      responsavelTecnico: {
        nome: 'Eng. Daniela Ribeiro',
        crea: 'MT-66778/D',
        telefone: '(65) 90000-1110'
      },
      coordenadas: {
        latitude: -15.5741,
        longitude: -56.0405
      }
    },
    responsavelTecnico: {
      nome: 'Eng. Daniela Ribeiro',
      crea: 'MT-66778/D',
      telefone: '(65) 90000-1110',
      email: 'daniela.ribeiro@engenharia.com'
    },
    status: 'aprovado',
    dataAprovacao: new Date('2024-06-01'),
    normaTecnica: 'NTCB 01/2025',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Processo selecionado para programa piloto de auto-vistoria.'
  }
];

export class UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return mockUsers.find(user => user.email === email) || null;
  }

  async findById(id: string): Promise<User | null> {
    return mockUsers.find(user => user.id === id) || null;
  }

  async getAll(): Promise<User[]> {
    return [...mockUsers];
  }
}

export class ChecklistRepository {
  async getByTipoOcupacao(tipoOcupacao: string): Promise<ChecklistItem[]> {
    return mockChecklists[tipoOcupacao] || [];
  }

  async getAllTipos(): Promise<string[]> {
    return Object.keys(mockChecklists);
  }
}

export class VistoriaRepository {
  async create(vistoria: Omit<Vistoria, 'id'>): Promise<Vistoria> {
    const newVistoria: Vistoria = {
      ...vistoria,
      id: this.generateId()
    };
    vistorias.push(newVistoria);
    return newVistoria;
  }

  async findById(id: string): Promise<Vistoria | null> {
    return vistorias.find(v => v.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Vistoria[]> {
    return vistorias.filter(v => v.edificacao.id === userId); // Simplificado para demo
  }

  async getAll(filters?: { unidadeId?: string; responsavelTecnicoId?: string }): Promise<Vistoria[]> {
    let filtered = [...vistorias];
    
    if (filters) {
      if (filters.unidadeId) {
        filtered = filtered.filter(v => v.unidadeId === filters.unidadeId);
      }
      if (filters.responsavelTecnicoId) {
        filtered = filtered.filter(v => v.responsavelTecnicoId === filters.responsavelTecnicoId);
      }
    }
    
    return filtered;
  }

  async getByUnidadeId(unidadeId: string): Promise<Vistoria[]> {
    return vistorias.filter(v => v.unidadeId === unidadeId);
  }

  async update(id: string, updates: Partial<Vistoria>): Promise<Vistoria | null> {
    const index = vistorias.findIndex(v => v.id === id);
    if (index === -1) return null;

    vistorias[index] = { ...vistorias[index], ...updates };
    return vistorias[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = vistorias.findIndex(v => v.id === id);
    if (index === -1) return false;

    vistorias.splice(index, 1);
    return true;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

export class EdificacaoRepository {
  async create(edificacao: Omit<Edificacao, 'id'>): Promise<Edificacao> {
    const newEdificacao: Edificacao = {
      ...edificacao,
      id: this.generateId()
    };
    edificacoes.push(newEdificacao);
    return newEdificacao;
  }

  async findById(id: string): Promise<Edificacao | null> {
    return edificacoes.find(e => e.id === id) || null;
  }

  async getAll(): Promise<Edificacao[]> {
    return [...edificacoes];
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

export class PscipRepository {
  async getAll(): Promise<PscipProcess[]> {
    return [...mockPscipProcesses];
  }

  async getElegiveis(): Promise<PscipProcess[]> {
    return mockPscipProcesses.filter(process => process.autoVistoriaElegivel);
  }

  async findById(id: string): Promise<PscipProcess | null> {
    return mockPscipProcesses.find(process => process.id === id) || null;
  }

  async marcarComoNaoElegivel(id: string): Promise<void> {
    const process = mockPscipProcesses.find(proc => proc.id === id);
    if (process) {
      process.autoVistoriaElegivel = false;
      process.observacoes = `${process.observacoes || ''} | Auto-vistoria em andamento.`.trim();
    }
  }

  async getFiltered(filters: PscipFilters): Promise<PscipProcess[]> {
    let filtered = [...mockPscipProcesses];

    // Filtro por cidade
    if (filters.cidade && filters.cidade !== 'todos') {
      filtered = filtered.filter(process => 
        process.edificacao.cidade.toLowerCase().includes(filters.cidade!.toLowerCase())
      );
    }

    // Filtro por status
    if (filters.status && filters.status !== 'todos') {
      filtered = filtered.filter(process => process.status === filters.status);
    }

    // Filtro por risco
    if (filters.risco && filters.risco !== 'todos') {
      filtered = filtered.filter(process => process.risco === filters.risco);
    }

    // Filtro por tipo de ocupação
    if (filters.tipoOcupacao && filters.tipoOcupacao !== 'todos') {
      filtered = filtered.filter(process => process.edificacao.tipoOcupacao === filters.tipoOcupacao);
    }

    // Filtro por responsável técnico
    if (filters.responsavelTecnico && filters.responsavelTecnico !== 'todos') {
      filtered = filtered.filter(process => 
        process.responsavelTecnico.nome.toLowerCase().includes(filters.responsavelTecnico!.toLowerCase()) ||
        process.responsavelTecnico.crea.toLowerCase().includes(filters.responsavelTecnico!.toLowerCase())
      );
    }

    // Filtro por norma técnica
    if (filters.normaTecnica && filters.normaTecnica !== 'todos') {
      filtered = filtered.filter(process => process.normaTecnica === filters.normaTecnica);
    }

    // Filtro por período de aprovação
    if (filters.dataInicio) {
      const dataInicio = new Date(filters.dataInicio);
      filtered = filtered.filter(process => new Date(process.dataAprovacao) >= dataInicio);
    }

    if (filters.dataFim) {
      const dataFim = new Date(filters.dataFim);
      filtered = filtered.filter(process => new Date(process.dataAprovacao) <= dataFim);
    }

    return filtered;
  }

  async updateElegibilidade(id: string, elegivel: boolean, observacao?: string): Promise<PscipProcess | null> {
    const process = mockPscipProcesses.find(proc => proc.id === id);
    if (!process) return null;

    process.autoVistoriaElegivel = elegivel;
    if (observacao) {
      process.observacoes = `${process.observacoes || ''} | ${observacao}`.trim();
    }

    return process;
  }

  async atribuirResponsavel(id: string, responsavelId: string): Promise<PscipProcess | null> {
    const process = mockPscipProcesses.find(proc => proc.id === id);
    if (!process) return null;

    // Buscar o responsável técnico nos dados mockados
    const responsavel = mockUsers.find(user => user.id === responsavelId);
    if (!responsavel) return null;

    // Atualizar dados do responsável técnico
    process.responsavelTecnico = {
      nome: responsavel.name,
      crea: responsavel.crea || '',
      telefone: responsavel.telefone || '',
      email: responsavel.email
    };

    process.edificacao.responsavelTecnico = {
      nome: responsavel.name,
      crea: responsavel.crea || '',
      telefone: responsavel.telefone || ''
    };

    return process;
  }
}

// Dados mockados de legislações
let mockLegislacoes: Legislacao[] = [
  {
    id: 'leg-001',
    codigo: 'NTCB 01/2025',
    titulo: 'Norma Técnica CBMMT 01/2025 - Segurança Contra Incêndio e Pânico',
    descricao: 'Norma técnica que estabelece requisitos de segurança contra incêndio e pânico para edificações',
    tipo: 'norma_tecnica',
    orgao_emissor: 'CBMMT',
    data_publicacao: new Date('2025-01-01'),
    data_vigencia: new Date('2025-01-01'),
    versao_atual: '1.0',
    ativo: true,
    observacoes: 'Norma técnica vigente',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01')
  },
  {
    id: 'leg-002',
    codigo: 'NBR 9077',
    titulo: 'NBR 9077 - Saída de Emergência em Edificações',
    descricao: 'Norma brasileira que estabelece requisitos para saídas de emergência',
    tipo: 'norma_tecnica',
    orgao_emissor: 'ABNT',
    data_publicacao: new Date('2020-01-01'),
    data_vigencia: new Date('2020-01-01'),
    versao_atual: '1.0',
    ativo: true,
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-01-01')
  }
];

let mockLegislacaoVersoes: LegislacaoVersao[] = [];
let mockChecklistItemLegislacoes: ChecklistItemLegislacao[] = [];
let mockComplianceAudit: ComplianceAudit[] = [];

export class LegislacaoRepository {
  async findAll(): Promise<Legislacao[]> {
    return [...mockLegislacoes];
  }

  async findById(id: string): Promise<Legislacao | null> {
    return mockLegislacoes.find(l => l.id === id) || null;
  }

  async findByCodigo(codigo: string): Promise<Legislacao | null> {
    return mockLegislacoes.find(l => l.codigo === codigo) || null;
  }

  async findVigentes(): Promise<Legislacao[]> {
    const agora = new Date();
    return mockLegislacoes.filter(l => 
      l.ativo && 
      l.data_vigencia <= agora && 
      (!l.data_revogacao || l.data_revogacao > agora)
    );
  }

  async create(data: Omit<Legislacao, 'id' | 'createdAt' | 'updatedAt'>): Promise<Legislacao> {
    const novaLegislacao: Legislacao = {
      ...data,
      id: `leg-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockLegislacoes.push(novaLegislacao);
    return novaLegislacao;
  }

  async update(id: string, data: Partial<Legislacao>): Promise<Legislacao | null> {
    const index = mockLegislacoes.findIndex(l => l.id === id);
    if (index === -1) return null;

    mockLegislacoes[index] = {
      ...mockLegislacoes[index],
      ...data,
      updatedAt: new Date()
    };
    return mockLegislacoes[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = mockLegislacoes.findIndex(l => l.id === id);
    if (index === -1) return false;
    mockLegislacoes.splice(index, 1);
    return true;
  }
}

export class LegislacaoVersaoRepository {
  async findByLegislacaoId(legislacaoId: string): Promise<LegislacaoVersao[]> {
    return mockLegislacaoVersoes.filter(v => v.legislacao_id === legislacaoId);
  }

  async findById(id: string): Promise<LegislacaoVersao | null> {
    return mockLegislacaoVersoes.find(v => v.id === id) || null;
  }

  async create(data: Omit<LegislacaoVersao, 'id' | 'createdAt'>): Promise<LegislacaoVersao> {
    const novaVersao: LegislacaoVersao = {
      ...data,
      id: `versao-${Date.now()}`,
      createdAt: new Date()
    };
    mockLegislacaoVersoes.push(novaVersao);
    return novaVersao;
  }

  async findAll(): Promise<LegislacaoVersao[]> {
    return [...mockLegislacaoVersoes];
  }
}

export class ChecklistItemLegislacaoRepository {
  async findByChecklistItemId(itemId: string): Promise<ChecklistItemLegislacao[]> {
    return mockChecklistItemLegislacoes.filter(v => v.checklist_item_id === itemId);
  }

  async findByLegislacaoId(legislacaoId: string): Promise<ChecklistItemLegislacao[]> {
    return mockChecklistItemLegislacoes.filter(v => v.legislacao_id === legislacaoId);
  }

  async findById(id: string): Promise<ChecklistItemLegislacao | null> {
    return mockChecklistItemLegislacoes.find(v => v.id === id) || null;
  }

  async create(data: Omit<ChecklistItemLegislacao, 'id' | 'createdAt'>): Promise<ChecklistItemLegislacao> {
    const novaVinculacao: ChecklistItemLegislacao = {
      ...data,
      id: `vinculacao-${Date.now()}`,
      createdAt: new Date()
    };
    mockChecklistItemLegislacoes.push(novaVinculacao);
    return novaVinculacao;
  }

  async delete(id: string): Promise<boolean> {
    const index = mockChecklistItemLegislacoes.findIndex(v => v.id === id);
    if (index === -1) return false;
    mockChecklistItemLegislacoes.splice(index, 1);
    return true;
  }

  async deleteByItemAndLegislacao(itemId: string, legislacaoId: string): Promise<boolean> {
    const index = mockChecklistItemLegislacoes.findIndex(
      v => v.checklist_item_id === itemId && v.legislacao_id === legislacaoId
    );
    if (index === -1) return false;
    mockChecklistItemLegislacoes.splice(index, 1);
    return true;
  }

  async findAll(): Promise<ChecklistItemLegislacao[]> {
    return [...mockChecklistItemLegislacoes];
  }
}

export class ComplianceAuditRepository {
  async create(data: Omit<ComplianceAudit, 'id'>): Promise<ComplianceAudit> {
    const novoAudit: ComplianceAudit = {
      ...data,
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    mockComplianceAudit.push(novoAudit);
    return novoAudit;
  }

  async findByTabelaOrigem(tabela: string, registroId: string): Promise<ComplianceAudit[]> {
    return mockComplianceAudit.filter(
      a => a.tabela_origem === tabela && a.registro_id === registroId
    );
  }

  async findByLegislacaoId(legislacaoId: string): Promise<ComplianceAudit[]> {
    return mockComplianceAudit.filter(a => a.legislacao_id === legislacaoId);
  }

  async findByUsuarioId(usuarioId: string): Promise<ComplianceAudit[]> {
    return mockComplianceAudit.filter(a => a.usuario_id === usuarioId);
  }

  async findAll(): Promise<ComplianceAudit[]> {
    return [...mockComplianceAudit];
  }

  async findByTipoAcao(tipoAcao: ComplianceAudit['tipo_acao']): Promise<ComplianceAudit[]> {
    return mockComplianceAudit.filter(a => a.tipo_acao === tipoAcao);
  }
}

// Dados mockados de unidades organizacionais
let mockUnidades: Unidade[] = [];
let mockUnidadeResponsaveis: UnidadeResponsavel[] = [];

export class UnidadeRepository {
  async create(unidade: Omit<Unidade, 'id' | 'createdAt' | 'updatedAt'>): Promise<Unidade> {
    const novaUnidade: Unidade = {
      ...unidade,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockUnidades.push(novaUnidade);
    return novaUnidade;
  }

  async findById(id: string): Promise<Unidade | null> {
    return mockUnidades.find(u => u.id === id) || null;
  }

  async findByCodigo(codigo: string): Promise<Unidade | null> {
    return mockUnidades.find(u => u.codigo === codigo) || null;
  }

  async getAll(filters?: UnidadeFilters): Promise<Unidade[]> {
    let filtered = [...mockUnidades];

    if (filters) {
      if (filters.tipo && filters.tipo !== 'todos') {
        filtered = filtered.filter(u => u.tipo === filters.tipo);
      }
      if (filters.cidade) {
        filtered = filtered.filter(u => 
          u.cidade.toLowerCase().includes(filters.cidade!.toLowerCase())
        );
      }
      if (filters.ativo !== undefined) {
        filtered = filtered.filter(u => u.ativo === filters.ativo);
      }
      if (filters.unidadePaiId) {
        filtered = filtered.filter(u => u.unidadePaiId === filters.unidadePaiId);
      }
    }

    return filtered;
  }

  async getByTipo(tipo: TipoUnidade): Promise<Unidade[]> {
    return mockUnidades.filter(u => u.tipo === tipo && u.ativo);
  }

  async getByCidade(cidade: string): Promise<Unidade[]> {
    return mockUnidades.filter(u => 
      u.cidade.toLowerCase().includes(cidade.toLowerCase()) && u.ativo
    );
  }

  async getFilhas(unidadePaiId: string): Promise<Unidade[]> {
    return mockUnidades.filter(u => u.unidadePaiId === unidadePaiId && u.ativo);
  }

  async getHierarquia(): Promise<UnidadeHierarquia[]> {
    const unidadesRaiz = mockUnidades.filter(u => !u.unidadePaiId && u.ativo);
    
    const construirHierarquia = (unidade: Unidade): UnidadeHierarquia => {
      const filhos = mockUnidades
        .filter(u => u.unidadePaiId === unidade.id && u.ativo)
        .map(construirHierarquia);
      
      return {
        ...unidade,
        filhos: filhos.length > 0 ? filhos : undefined
      };
    };

    return unidadesRaiz.map(construirHierarquia);
  }

  async update(id: string, updates: Partial<Omit<Unidade, 'id' | 'createdAt'>>): Promise<Unidade | null> {
    const index = mockUnidades.findIndex(u => u.id === id);
    if (index === -1) return null;

    mockUnidades[index] = {
      ...mockUnidades[index],
      ...updates,
      updatedAt: new Date()
    };
    return mockUnidades[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = mockUnidades.findIndex(u => u.id === id);
    if (index === -1) return false;

    // Soft delete
    mockUnidades[index].ativo = false;
    mockUnidades[index].updatedAt = new Date();
    return true;
  }

  private generateId(): string {
    return `unidade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export class UnidadeResponsavelRepository {
  async create(responsavel: Omit<UnidadeResponsavel, 'id' | 'createdAt' | 'updatedAt'>): Promise<UnidadeResponsavel> {
    const novoResponsavel: UnidadeResponsavel = {
      ...responsavel,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockUnidadeResponsaveis.push(novoResponsavel);
    return novoResponsavel;
  }

  async findByUnidadeId(unidadeId: string, apenasAtivos: boolean = true): Promise<UnidadeResponsavel[]> {
    return mockUnidadeResponsaveis.filter(r => 
      r.unidadeId === unidadeId && (!apenasAtivos || r.ativo)
    );
  }

  async findByUsuarioId(usuarioId: string, apenasAtivos: boolean = true): Promise<UnidadeResponsavel[]> {
    return mockUnidadeResponsaveis.filter(r => 
      r.usuarioId === usuarioId && (!apenasAtivos || r.ativo)
    );
  }

  async getResponsaveisAtivos(unidadeId: string): Promise<UnidadeResponsavel[]> {
    return mockUnidadeResponsaveis.filter(r => 
      r.unidadeId === unidadeId && r.ativo
    );
  }

  async getUnidadesDoUsuario(usuarioId: string): Promise<Unidade[]> {
    const responsaveis = this.findByUsuarioId(usuarioId, true);
    const unidadeIds = (await responsaveis).map(r => r.unidadeId);
    return mockUnidades.filter(u => unidadeIds.includes(u.id) && u.ativo);
  }

  async getResponsaveisDaUnidade(unidadeId: string): Promise<UnidadeResponsavel[]> {
    return this.getResponsaveisAtivos(unidadeId);
  }

  async findById(id: string): Promise<UnidadeResponsavel | null> {
    return mockUnidadeResponsaveis.find(r => r.id === id) || null;
  }

  async findByUnidadeEUsuario(unidadeId: string, usuarioId: string, apenasAtivo: boolean = true): Promise<UnidadeResponsavel | null> {
    return mockUnidadeResponsaveis.find(r => 
      r.unidadeId === unidadeId && 
      r.usuarioId === usuarioId && 
      (!apenasAtivo || r.ativo)
    ) || null;
  }

  async update(id: string, updates: Partial<Omit<UnidadeResponsavel, 'id' | 'createdAt'>>): Promise<UnidadeResponsavel | null> {
    const index = mockUnidadeResponsaveis.findIndex(r => r.id === id);
    if (index === -1) return null;

    mockUnidadeResponsaveis[index] = {
      ...mockUnidadeResponsaveis[index],
      ...updates,
      updatedAt: new Date()
    };
    return mockUnidadeResponsaveis[index];
  }

  async desativar(id: string): Promise<boolean> {
    const responsavel = await this.findById(id);
    if (!responsavel) return false;

    responsavel.ativo = false;
    responsavel.dataFim = new Date();
    responsavel.updatedAt = new Date();
    return true;
  }

  async desativarTodosDaUnidade(unidadeId: string): Promise<number> {
    const responsaveis = await this.findByUnidadeId(unidadeId, true);
    responsaveis.forEach(r => {
      r.ativo = false;
      r.dataFim = new Date();
      r.updatedAt = new Date();
    });
    return responsaveis.length;
  }

  private generateId(): string {
    return `resp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Exportar dados mockados para uso em serviços
export { mockUsers, mockUnidades };

// Seed de unidades organizacionais CBMMT
(function seedUnidades() {
  try {
    if (mockUnidades.length === 0) {
      const unidades: Omit<Unidade, 'id' | 'createdAt' | 'updatedAt'>[] = [
        // Batalhões
        { codigo: '1BBM', nome: '1º Batalhão Bombeiro Militar', nomeCompleto: '1º Batalhão Bombeiro Militar "1º BBM - Cacique"', tipo: 'batalhao', cidade: 'Cuiabá', ativo: true },
        { codigo: '2BBM', nome: '2º Batalhão Bombeiro Militar', nomeCompleto: '2º Batalhão Bombeiro Militar "2º BBM - Guardiões do Pantanal"', tipo: 'batalhao', cidade: 'Várzea Grande', ativo: true },
        { codigo: '3BBM', nome: '3º Batalhão Bombeiro Militar', nomeCompleto: '3º Batalhão Bombeiro Militar "3º BBM"', tipo: 'batalhao', cidade: 'Rondonópolis', ativo: true },
        { codigo: '4BBM', nome: '4º Batalhão Bombeiro Militar', nomeCompleto: '4º Batalhão Bombeiro Militar "4º BBM"', tipo: 'batalhao', cidade: 'Sinop', ativo: true },
        { codigo: '5BBM', nome: '5º Batalhão Bombeiro Militar', nomeCompleto: '5º Batalhão Bombeiro Militar "5º BBM"', tipo: 'batalhao', cidade: 'Sorriso', ativo: true },
        { codigo: 'BEA', nome: 'Batalhão de Emergências Ambientais', nomeCompleto: 'Batalhão de Emergências Ambientais "BEA"', tipo: 'batalhao', cidade: 'Cuiabá', ativo: true },
        
        // Companhias Independentes
        { codigo: '1CIBM', nome: '1ª Companhia Independente Bombeiro Militar', nomeCompleto: '1ª Companhia Independente Bombeiro Militar "1ª CIBM"', tipo: 'companhia', cidade: 'Barra do Garças', ativo: true },
        { codigo: '2CIBM', nome: '2ª Companhia Bombeiro Militar', nomeCompleto: '2ª Companhia Bombeiro Militar "2º CIBM"', tipo: 'companhia', cidade: 'Cáceres', ativo: true },
        { codigo: '3CIBM', nome: '3ª Companhia Bombeiro Militar', nomeCompleto: '3ª Companhia Bombeiro Militar "3ª CIBM"', tipo: 'companhia', cidade: 'Tangará da Serra', ativo: true },
        { codigo: '4CIBM', nome: '4ª Companhia Independente Bombeiro Militar', nomeCompleto: '4ª Companhia Independente Bombeiro Militar "4ª CIBM"', tipo: 'companhia', cidade: 'Nova Xavantina', ativo: true },
        { codigo: '5CIBM', nome: '5ª Companhia Independente Bombeiro Militar', nomeCompleto: '5ª Companhia Independente Bombeiro Militar "5ª CIBM"', tipo: 'companhia', cidade: 'Nova Mutum', ativo: true },
        { codigo: '6CIBM', nome: '6ª Companhia Independente Bombeiro Militar', nomeCompleto: '6ª Companhia Independente Bombeiro Militar "6ª CIBM"', tipo: 'companhia', cidade: 'Primavera do Leste', ativo: true },
        { codigo: '7CIBM', nome: '7ª Companhia Independente Bombeiro Militar', nomeCompleto: '7ª Companhia Independente Bombeiro Militar "7ª CIBM"', tipo: 'companhia', cidade: 'Alta Floresta', ativo: true },
        { codigo: '8CIBM', nome: '8ª Companhia Independente Bombeiro Militar', nomeCompleto: '8ª Companhia Independente Bombeiro Militar "8ª CIBM"', tipo: 'companhia', cidade: 'Pontes e Lacerda', ativo: true },
        { codigo: '9CIBM', nome: '9ª Companhia Independente Bombeiro Militar', nomeCompleto: '9ª Companhia Independente Bombeiro Militar "9ª CIBM"', tipo: 'companhia', cidade: 'Jaciara', ativo: true },
        { codigo: '11CIBM', nome: '11ª Companhia Independente Bombeiros Militar', nomeCompleto: '11ª Companhia Independente Bombeiros Militar "11ª CIBM"', tipo: 'companhia', cidade: 'Campo Verde', ativo: true },
        { codigo: '12CIBM', nome: '12ª Companhia Independente Bombeiro', nomeCompleto: '12ª Companhia Independente Bombeiro "12ª CIBM"', tipo: 'companhia', cidade: 'Colíder', ativo: true },
        { codigo: '13CIBM', nome: '13ª Companhia Independente Bombeiro Militar', nomeCompleto: '13ª Companhia Independente Bombeiro Militar "13ª CIBM"', tipo: 'companhia', cidade: 'Lucas do Rio Verde', ativo: true },
        { codigo: '14CIBM', nome: '14ª Companhia Independente Bombeiro Militar', nomeCompleto: '14ª Companhia Independente Bombeiro Militar "14ª CIBM"', tipo: 'companhia', cidade: 'Juína', ativo: true },
        
        // Pelotões Independentes
        { codigo: '2PIBM', nome: '2º Pelotão Independente Bombeiro Militar', nomeCompleto: '2º Pelotão Independente Bombeiro Militar "2º PIBM"', tipo: 'pelotao', cidade: 'Cuiabá', ativo: true }
      ];

      const repo = new UnidadeRepository();
      unidades.forEach(async (unidade) => {
        await repo.create(unidade);
      });
    }
  } catch (error) {
    console.error('Erro ao fazer seed de unidades:', error);
  }
})();

// Seed de dados de demonstração para protótipo
(function seedDemo() {
  try {
    if (vistorias.length === 0 && mockPscipProcesses && mockPscipProcesses.length > 0) {
      const ed = mockPscipProcesses[0].edificacao;
      vistorias.push({
        id: 'vistoria-demo-001',
        edificacao: ed,
        checklist: [
          { id: 'saidas_1', conformidade: 'sim', observacao: 'Portas OK' },
          { id: 'sinal_1', conformidade: 'sim', observacao: 'Sinalização OK' },
          { id: 'ext_1', conformidade: 'nao', observacao: 'Troca prevista' }
        ],
        fotos: [
          { id: 'f1', base64: 'data:image/png;base64,iVBORw0KGgo=', latitude: ed.coordenadas.latitude, longitude: ed.coordenadas.longitude, timestamp: new Date(), descricao: 'Entrada principal' }
        ],
        status: 'aguardando_aprovacao',
        protocolo: 'CBMMT-20241001-DEMO01',
        dataInicio: new Date(),
        dataConclusao: new Date(),
        observacoesGerais: 'Documentação anexada para aprovação.',
        responsavelTecnicoId: '2',
        statusAprovacao: 'pendente',
        etapas: { taxa: 'gerada', agendamento: 'nao_agendado', rvt: 'nao_registrado', alvara: 'nao_emitido' }
      });

      // Vistoria 2: Em execução (para envio a aprovação)
      const ed2 = mockPscipProcesses[1]?.edificacao || ed;
      vistorias.push({
        id: 'vistoria-demo-002',
        edificacao: ed2,
        checklist: [],
        fotos: [],
        status: 'em_execucao',
        dataInicio: new Date(),
        observacoesGerais: '',
        responsavelTecnicoId: '3',
        etapas: { taxa: 'nao_gerada', agendamento: 'nao_agendado', rvt: 'nao_registrado', alvara: 'nao_emitido' }
      });

      // Vistoria 3: Aguardando aprovação (documentação parcial) para testar reprovação
      const ed3 = mockPscipProcesses[2]?.edificacao || ed2;
      vistorias.push({
        id: 'vistoria-demo-003',
        edificacao: ed3,
        checklist: [{ id: 'saidas_1', conformidade: 'sim' } as any],
        fotos: [],
        status: 'aguardando_aprovacao',
        protocolo: 'CBMMT-20241001-DEMO03',
        dataInicio: new Date(),
        dataConclusao: new Date(),
        observacoesGerais: 'Checklist parcial, sem evidências.',
        responsavelTecnicoId: '4',
        statusAprovacao: 'pendente',
        etapas: { taxa: 'nao_gerada', agendamento: 'nao_agendado', rvt: 'nao_registrado', alvara: 'nao_emitido' }
      });
    }
  } catch {}
})();
