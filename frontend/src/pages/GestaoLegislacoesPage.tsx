import React, { useEffect, useState } from 'react';
import { useAuthContext } from '../contexts/AuthContext';
import { useAdmin } from '../hooks/useAdmin';
import { Button, Card, Input, Loading } from '../components/atoms';
import { LegislacaoCard, LegislacaoVersaoHistory } from '../components/molecules';
import { legislacaoService } from '../services/legislacaoService';
import type { Legislacao, LegislacaoVersao, CreateLegislacaoRequest, CreateLegislacaoVersaoRequest } from '../types';
import { Plus, FilePlus } from 'lucide-react';

export const GestaoLegislacoesPage: React.FC = () => {
  useAuthContext();
  const { isSuperAdmin } = useAdmin();
  const [legislacoes, setLegislacoes] = useState<Legislacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Legislacao | null>(null);
  const [versoes, setVersoes] = useState<LegislacaoVersao[]>([]);

  const [novaLegislacao, setNovaLegislacao] = useState<CreateLegislacaoRequest>({
    codigo: '',
    titulo: '',
    descricao: '',
    tipo: 'lei',
    orgao_emissor: '',
    data_publicacao: new Date().toISOString().slice(0, 10),
    data_vigencia: new Date().toISOString().slice(0, 10),
    conteudo_completo: '',
    observacoes: ''
  });

  const [novaVersao, setNovaVersao] = useState<CreateLegislacaoVersaoRequest>({
    versao: '',
    data_publicacao: new Date().toISOString().slice(0, 10),
    data_vigencia: new Date().toISOString().slice(0, 10),
    conteudo_completo: '',
    alteracoes: ''
  });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await legislacaoService.listarLegislacoes();
      setLegislacoes(data);
    } finally {
      setLoading(false);
    }
  };

  const selecionarLegislacao = async (l: Legislacao) => {
    setSelected(l);
    try {
      const v = await legislacaoService.listarVersoes(l.id);
      setVersoes(v);
    } catch {
      setVersoes([]);
    }
  };

  const criarLegislacao = async () => {
    try {
      const created = await legislacaoService.criarLegislacao(novaLegislacao);
      setNovaLegislacao({
        codigo: '', titulo: '', descricao: '', tipo: 'lei', orgao_emissor: '',
        data_publicacao: new Date().toISOString().slice(0, 10),
        data_vigencia: new Date().toISOString().slice(0, 10),
        conteudo_completo: '', observacoes: ''
      });
      await load();
      await selecionarLegislacao(created);
      alert('Legislação criada');
    } catch (e) {
      alert('Falha ao criar legislação');
    }
  };

  const criarVersao = async () => {
    if (!selected) return;
    try {
      await legislacaoService.criarNovaVersao(selected.id, novaVersao);
      const v = await legislacaoService.listarVersoes(selected.id);
      setVersoes(v);
      alert('Versão criada');
    } catch (e) {
      alert('Falha ao criar versão');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <Card className="p-8 text-center">
          <div className="text-xl font-semibold text-gray-900">Acesso negado</div>
          <div className="text-gray-600 mt-2">Apenas Super Admin pode acessar a gestão de legislações.</div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Legislações</h1>
          <p className="text-gray-600">Crie, atualize e gerencie versões e vínculos de legislações.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de legislações */}
        <div className="lg:col-span-2 space-y-3">
          {loading && (
            <div className="p-8 text-center"><Loading /></div>
          )}
          {!loading && legislacoes.length === 0 && (
            <Card className="p-6 text-center text-gray-600">Nenhuma legislação cadastrada.</Card>
          )}
          {legislacoes.map(l => (
            <div key={l.id} onClick={() => selecionarLegislacao(l)}>
              <LegislacaoCard legislacao={l} />
            </div>
          ))}
        </div>

        {/* Painel lateral */}
        <div className="space-y-4">
          <Card className="p-4">
            <div className="font-semibold text-gray-900 mb-3">Nova Legislação</div>
            <div className="space-y-2">
              <Input label="Código" name="codigo" value={novaLegislacao.codigo} onChange={v => setNovaLegislacao({ ...novaLegislacao, codigo: v })} />
              <Input label="Título" name="titulo" value={novaLegislacao.titulo} onChange={v => setNovaLegislacao({ ...novaLegislacao, titulo: v })} />
              <Input label="Órgão Emissor" name="orgao" value={novaLegislacao.orgao_emissor} onChange={v => setNovaLegislacao({ ...novaLegislacao, orgao_emissor: v })} />
              <Input label="Tipo" name="tipo" value={novaLegislacao.tipo} onChange={v => setNovaLegislacao({ ...novaLegislacao, tipo: v as any })} />
              <Input label="Data Publicação" name="pub" type="date" value={novaLegislacao.data_publicacao} onChange={v => setNovaLegislacao({ ...novaLegislacao, data_publicacao: v })} />
              <Input label="Data Vigência" name="vig" type="date" value={novaLegislacao.data_vigencia} onChange={v => setNovaLegislacao({ ...novaLegislacao, data_vigencia: v })} />
              <Input label="Conteúdo Completo" name="conteudo" value={novaLegislacao.conteudo_completo} onChange={v => setNovaLegislacao({ ...novaLegislacao, conteudo_completo: v })} />
              <Input label="Observações" name="obs" value={novaLegislacao.observacoes || ''} onChange={v => setNovaLegislacao({ ...novaLegislacao, observacoes: v })} />
              <Button className="w-full" onClick={criarLegislacao}><Plus className="w-4 h-4 mr-2" />Criar</Button>
            </div>
          </Card>

          {selected && (
            <Card className="p-4 space-y-4">
              <div className="font-semibold text-gray-900">Legislação Selecionada</div>
              <div className="text-sm text-gray-600">{selected.codigo} • {selected.titulo}</div>
              <LegislacaoVersaoHistory versoes={versoes} />

              <div>
                <div className="font-semibold text-gray-900 mb-2">Criar Nova Versão</div>
                <div className="space-y-2">
                  <Input label="Versão" name="versao" value={novaVersao.versao} onChange={v => setNovaVersao({ ...novaVersao, versao: v })} />
                  <Input label="Data Publicação" type="date" name="pub2" value={novaVersao.data_publicacao} onChange={v => setNovaVersao({ ...novaVersao, data_publicacao: v })} />
                  <Input label="Data Vigência" type="date" name="vig2" value={novaVersao.data_vigencia} onChange={v => setNovaVersao({ ...novaVersao, data_vigencia: v })} />
                  <Input label="Conteúdo" name="conteudo2" value={novaVersao.conteudo_completo} onChange={v => setNovaVersao({ ...novaVersao, conteudo_completo: v })} />
                  <Input label="Alterações" name="alt" value={novaVersao.alteracoes || ''} onChange={v => setNovaVersao({ ...novaVersao, alteracoes: v })} />
                  <Button className="w-full" onClick={criarVersao}><FilePlus className="w-4 h-4 mr-2" />Criar Versão</Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
