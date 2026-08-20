/**
 * Cliente HTTP tipado para comunicação com o backend NestJS.
 * Centraliza fetch, base URL e tratamento de erros.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") ?? ""}`,
        ...options?.headers,
      },
    });
  } catch {
    // fetch rejeita a Promise (não devolve resposta HTTP nenhuma) quando o
    // servidor está fora do ar, sem CORS configurado, ou sem internet —
    // isso é bem diferente de um erro HTTP normal (404, 500 etc).
    throw new Error(
      "Não foi possível conectar ao servidor. Verifique se o backend está rodando.",
    );
  }

  if (!res.ok) {
    const erro = await res.json().catch(() => null);
    throw new Error(erro?.message ?? `Erro ${res.status} ao chamar ${path}`);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface Produto {
  id: string;
  nome: string;
  preco: string; // Decimal serializado como string pelo Prisma/NestJS
  codigoBarras: string | null;
  estoque: number;
}

/** Busca produto pelo código de barras lido no scanner. Retorna null se não existir. */
export async function buscarProdutoPorCodigoBarras(
  codigo: string,
): Promise<Produto | null> {
  try {
    return await request<Produto>(
      `/produtos/codigo/${encodeURIComponent(codigo)}`,
    );
  } catch {
    return null; // 404 esperado quando produto não existe ainda
  }
}

export async function criarProduto(dados: {
  nome: string;
  preco: number;
  codigoBarras?: string;
  estoque?: number;
}): Promise<Produto> {
  return request<Produto>("/produtos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export async function listarProdutos(busca?: string): Promise<Produto[]> {
  const query = busca ? `?busca=${encodeURIComponent(busca)}` : "";
  return request<Produto[]>(`/produtos${query}`);
}

export async function buscarProdutoPorId(produtoId: string): Promise<Produto> {
  return request<Produto>(`/produtos/${produtoId}`);
}

export async function atualizarProduto(
  produtoId: string,
  dados: Partial<{
    nome: string;
    preco: number;
    codigoBarras: string;
    estoque: number;
  }>,
): Promise<Produto> {
  return request<Produto>(`/produtos/${produtoId}`, {
    method: "PATCH",
    body: JSON.stringify(dados),
  });
}

export async function removerProduto(produtoId: string): Promise<void> {
  return request<void>(`/produtos/${produtoId}`, { method: "DELETE" });
}

interface ItemCompraPayload {
  produtoId: string | null;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
}

export interface ItemTransacaoCriado {
  id: string;
  descricao: string;
  quantidade: string;
  precoUnitario: string;
  subtotal: string;
}

export interface TransacaoCriada {
  id: string;
  tipo: "COMPRA" | "PAGAMENTO";
  valorTotal: string;
  createdAt: string;
  itens: ItemTransacaoCriado[];
}

export async function criarTransacaoCompra(payload: {
  clienteId: string;
  itens: ItemCompraPayload[];
}): Promise<TransacaoCriada> {
  return request<TransacaoCriada>("/transacoes/compra", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registrarPagamento(payload: {
  clienteId: string;
  valor: number;
  formaPagamento: "DINHEIRO" | "PIX" | "CARTAO" | "OUTRO";
}): Promise<{ transacao: TransacaoCriada; saldoAtual: number }> {
  return request(`/transacoes/pagamento`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function buscarSaldoCliente(
  clienteId: string,
): Promise<{ saldo: number }> {
  return request(`/clientes/${clienteId}/saldo`);
}

export interface Cliente {
  id: string;
  nome: string;
  apelido: string | null;
  telefone: string | null;
  observacao: string | null;
}

export async function buscarClientePorId(clienteId: string): Promise<Cliente> {
  return request<Cliente>(`/clientes/${clienteId}`);
}

export interface ItemTransacaoView {
  descricao: string;
  quantidade: string; // Decimal serializado como string
  precoUnitario: string;
}

export interface TransacaoView {
  id: string;
  tipo: "COMPRA" | "PAGAMENTO";
  valorTotal: string;
  createdAt: string;
  itens?: ItemTransacaoView[];
}

/** Histórico completo do cliente (compras + pagamentos), mais recente primeiro. */
export async function listarExtratoCliente(
  clienteId: string,
): Promise<TransacaoView[]> {
  return request<TransacaoView[]>(`/transacoes/cliente/${clienteId}`);
}

/** Detalhe de uma única transação (usado na tela de detalhe da compra) */
export async function buscarTransacaoPorId(
  transacaoId: string,
): Promise<TransacaoView> {
  return request<TransacaoView>(`/transacoes/${transacaoId}`);
}

export interface ClienteComSaldo {
  id: string;
  nome: string;
  apelido: string | null;
  telefone: string | null;
  saldoDevedor: number;
}

/** Lista clientes com saldo já calculado; `busca` ativa a busca fuzzy no backend. */
export async function listarClientes(
  busca?: string,
): Promise<ClienteComSaldo[]> {
  const query = busca ? `?busca=${encodeURIComponent(busca)}` : "";
  return request<ClienteComSaldo[]>(`/clientes${query}`);
}

export async function criarCliente(dados: {
  nome: string;
  apelido?: string;
  telefone?: string;
  observacao?: string;
}): Promise<Cliente> {
  return request<Cliente>("/clientes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export async function atualizarCliente(
  clienteId: string,
  dados: Partial<{
    nome: string;
    apelido: string;
    telefone: string;
    observacao: string;
  }>,
): Promise<Cliente> {
  return request<Cliente>(`/clientes/${clienteId}`, {
    method: "PATCH",
    body: JSON.stringify(dados),
  });
}

export async function removerCliente(clienteId: string): Promise<void> {
  return request<void>(`/clientes/${clienteId}`, { method: "DELETE" });
}

export interface PerfilComerciante {
  id: string;
  nomeLoja: string;
  email: string;
  telefone: string | null;
  chavePix: string | null;
}

export async function buscarPerfil(): Promise<PerfilComerciante> {
  return request<PerfilComerciante>("/auth/me");
}

export async function atualizarPerfil(
  dados: Partial<{ nomeLoja: string; telefone: string; chavePix: string }>,
): Promise<PerfilComerciante> {
  return request<PerfilComerciante>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(dados),
  });
}

export interface ProdutoMaisVendido {
  descricao: string;
  quantidadeVendida: number;
  totalVendido: number;
}

export interface ClienteDevedor {
  id: string;
  nome: string;
  saldoDevedor: number;
}

export interface ResumoFinanceiro {
  periodo: { dataInicio: string; dataFim: string };
  totalVendido: number;
  numeroVendas: number;
  ticketMedio: number;
  totalRecebido: number;
  saldoTotalEmAberto: number;
  totalClientesAtivos: number;
  produtosMaisVendidos: ProdutoMaisVendido[];
  maioresDevedores: ClienteDevedor[];
}

export async function buscarResumoFinanceiro(
  dataInicio: Date,
  dataFim: Date,
): Promise<ResumoFinanceiro> {
  const query = `?dataInicio=${dataInicio.toISOString()}&dataFim=${dataFim.toISOString()}`;
  return request<ResumoFinanceiro>(`/relatorios/resumo${query}`);
}
