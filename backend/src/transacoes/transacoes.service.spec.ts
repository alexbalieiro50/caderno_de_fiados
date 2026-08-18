import { Test } from "@nestjs/testing";
import { NotFoundException, BadRequestException } from "@nestjs/common";
import { TransacoesService } from "./transacoes.service";
import { PrismaService } from "../prisma/prisma.service";
import { TipoTransacao } from "@prisma/client";

/**
 * Mock mínimo do Prisma: só implementa os métodos que o TransacoesService
 * realmente chama, para não precisar de banco real rodando nos testes.
 */
function criarPrismaMock() {
  return {
    cliente: { findFirst: jest.fn() },
    transacao: { create: jest.fn(), aggregate: jest.fn(), findMany: jest.fn() },
  };
}

describe("TransacoesService", () => {
  let service: TransacoesService;
  let prisma: ReturnType<typeof criarPrismaMock>;

  const COMERCIANTE_ID = "comerciante-1";
  const CLIENTE_ID = "cliente-1";

  beforeEach(async () => {
    prisma = criarPrismaMock();

    const module = await Test.createTestingModule({
      providers: [TransacoesService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(TransacoesService);
  });

  describe("calcularSaldo", () => {
    it("retorna a diferença entre total de compras e total de pagamentos", async () => {
      prisma.transacao.aggregate
        .mockResolvedValueOnce({ _sum: { valorTotal: 150.5 } }) // compras
        .mockResolvedValueOnce({ _sum: { valorTotal: 50 } }); // pagamentos

      const saldo = await service.calcularSaldo(COMERCIANTE_ID, CLIENTE_ID);

      expect(saldo).toBe(100.5);
    });

    it("retorna 0 quando o cliente não tem nenhuma transação (aggregate retorna null)", async () => {
      prisma.transacao.aggregate
        .mockResolvedValueOnce({ _sum: { valorTotal: null } })
        .mockResolvedValueOnce({ _sum: { valorTotal: null } });

      const saldo = await service.calcularSaldo(COMERCIANTE_ID, CLIENTE_ID);

      expect(saldo).toBe(0);
    });

    it("permite saldo negativo quando o cliente pagou mais do que devia (adiantamento)", async () => {
      prisma.transacao.aggregate
        .mockResolvedValueOnce({ _sum: { valorTotal: 30 } })
        .mockResolvedValueOnce({ _sum: { valorTotal: 100 } });

      const saldo = await service.calcularSaldo(COMERCIANTE_ID, CLIENTE_ID);

      expect(saldo).toBe(-70);
    });
  });

  describe("criarCompra", () => {
    it("rejeita comanda sem nenhum item", async () => {
      prisma.cliente.findFirst.mockResolvedValue({ id: CLIENTE_ID });

      await expect(
        service.criarCompra(COMERCIANTE_ID, { clienteId: CLIENTE_ID, itens: [] })
      ).rejects.toThrow(BadRequestException);
    });

    it("rejeita lançamento para cliente de outro comerciante (isolamento multi-tenant)", async () => {
      prisma.cliente.findFirst.mockResolvedValue(null); // não achou -> não pertence a este comerciante

      await expect(
        service.criarCompra(COMERCIANTE_ID, {
          clienteId: CLIENTE_ID,
          itens: [{ produtoId: null, descricao: "Item avulso", quantidade: 1, precoUnitario: 10 }],
        })
      ).rejects.toThrow(NotFoundException);
    });

    it("calcula o valorTotal como soma de quantidade * precoUnitario de cada item", async () => {
      prisma.cliente.findFirst.mockResolvedValue({ id: CLIENTE_ID });
      prisma.transacao.create.mockImplementation(({ data }) => Promise.resolve(data));

      const resultado: any = await service.criarCompra(COMERCIANTE_ID, {
        clienteId: CLIENTE_ID,
        itens: [
          { produtoId: "p1", descricao: "Pão", quantidade: 2, precoUnitario: 0.75 },
          { produtoId: "p2", descricao: "Leite", quantidade: 1, precoUnitario: 5.5 },
        ],
      });

      // 2 * 0.75 + 1 * 5.5 = 7.00
      expect(resultado.valorTotal.toString()).toBe("7");
      expect(resultado.tipo).toBe(TipoTransacao.COMPRA);
    });
  });
});
