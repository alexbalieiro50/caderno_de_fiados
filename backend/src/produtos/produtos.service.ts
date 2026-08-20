import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CriarProdutoDto, AtualizarProdutoDto } from "./dto/produto.dto";
import { Prisma } from "@prisma/client";

@Injectable()
export class ProdutosService {
  constructor(private readonly prisma: PrismaService) {}

  /** Usado pelo scanner: retorna null (não lança erro) se o código não existir ainda. */
  async buscarPorCodigoBarras(comercianteId: string, codigoBarras: string) {
    return this.prisma.produto.findFirst({
      where: { comercianteId, codigoBarras, ativo: true },
    });
  }

  /** Cadastro rápido disparado pelo ModalCadastroRapido quando o scanner não reconhece o código,
   * ou cadastro manual completo pela tela de catálogo (código de barras é opcional nesse caso). */
  async criar(comercianteId: string, dto: CriarProdutoDto) {
    if (dto.codigoBarras) {
      const existente = await this.buscarPorCodigoBarras(
        comercianteId,
        dto.codigoBarras,
      );
      if (existente) {
        throw new ConflictException(
          "Já existe um produto cadastrado com esse código de barras.",
        );
      }
    }

    return this.prisma.produto.create({
      data: {
        comercianteId,
        nome: dto.nome,
        codigoBarras: dto.codigoBarras ?? null,
        preco: new Prisma.Decimal(dto.preco.toFixed(2)),
        estoque: dto.estoque ?? 0,
      },
    });
  }

  async listar(comercianteId: string, termoBusca?: string) {
    return this.prisma.produto.findMany({
      where: {
        comercianteId,
        ativo: true,
        ...(termoBusca
          ? { nome: { contains: termoBusca, mode: "insensitive" } }
          : {}),
      },
      orderBy: { nome: "asc" },
    });
  }

  async buscarPorId(comercianteId: string, produtoId: string) {
    const produto = await this.prisma.produto.findFirst({
      where: { id: produtoId, comercianteId },
    });
    if (!produto) throw new NotFoundException("Produto não encontrado.");
    return produto;
  }

  async atualizar(
    comercianteId: string,
    produtoId: string,
    dto: AtualizarProdutoDto,
  ) {
    // Confirma que o produto pertence a este comerciante antes de editar (isolamento multi-tenant)
    await this.buscarPorId(comercianteId, produtoId);

    if (dto.codigoBarras) {
      const conflito = await this.prisma.produto.findFirst({
        where: {
          comercianteId,
          codigoBarras: dto.codigoBarras,
          id: { not: produtoId },
        },
      });
      if (conflito)
        throw new ConflictException(
          "Já existe outro produto com esse código de barras.",
        );
    }

    return this.prisma.produto.update({
      where: { id: produtoId },
      data: {
        ...(dto.nome !== undefined ? { nome: dto.nome } : {}),
        ...(dto.codigoBarras !== undefined
          ? { codigoBarras: dto.codigoBarras }
          : {}),
        ...(dto.preco !== undefined
          ? { preco: new Prisma.Decimal(dto.preco.toFixed(2)) }
          : {}),
        ...(dto.estoque !== undefined ? { estoque: dto.estoque } : {}),
      },
    });
  }

  /** Soft delete — produtos já usados em vendas antigas continuam no histórico (snapshot em ItemTransacao),
   * então desativar em vez de apagar de verdade evita quebrar o extrato de compras passadas. */
  async remover(comercianteId: string, produtoId: string) {
    await this.buscarPorId(comercianteId, produtoId);
    return this.prisma.produto.update({
      where: { id: produtoId },
      data: { ativo: false },
    });
  }
}
