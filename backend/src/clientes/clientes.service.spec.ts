import { Test } from "@nestjs/testing";
import { NotFoundException } from "@nestjs/common";
import { ClientesService } from "./clientes.service";
import { PrismaService } from "../prisma/prisma.service";
import { TipoTransacao } from "@prisma/client";

function criarPrismaMock() {
  return {
    cliente: { create: jest.fn(), update: jest.fn(), findFirst: jest.fn(), findMany: jest.fn() },
    transacao: { groupBy: jest.fn() },
    $queryRaw: jest.fn(),
  };
}

describe("ClientesService", () => {
  let service: ClientesService;
  let prisma: ReturnType<typeof criarPrismaMock>;

  const COMERCIANTE_ID = "comerciante-1";

  beforeEach(async () => {
    prisma = criarPrismaMock();
    const module = await Test.createTestingModule({
      providers: [ClientesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(ClientesService);
  });

  describe("listarComSaldo", () => {
    it("calcula o saldo de cada cliente somando COMPRA e subtraindo PAGAMENTO", async () => {
      prisma.cliente.findMany.mockResolvedValue([
        { id: "c1", nome: "Ana", apelido: null, telefone: null },
        { id: "c2", nome: "Bruno", apelido: null, telefone: null },
      ]);
      prisma.transacao.groupBy.mockResolvedValue([
        { clienteId: "c1", tipo: TipoTransacao.COMPRA, _sum: { valorTotal: 100 } },
        { clienteId: "c1", tipo: TipoTransacao.PAGAMENTO, _sum: { valorTotal: 40 } },
        { clienteId: "c2", tipo: TipoTransacao.COMPRA, _sum: { valorTotal: 20 } },
      ]);

      const resultado = await service.listarComSaldo(COMERCIANTE_ID);

      expect(resultado.find((c) => c.id === "c1")?.saldoDevedor).toBe(60);
      expect(resultado.find((c) => c.id === "c2")?.saldoDevedor).toBe(20);
    });

    it("retorna saldo 0 para cliente sem nenhuma transação", async () => {
      prisma.cliente.findMany.mockResolvedValue([{ id: "c1", nome: "Ana", apelido: null, telefone: null }]);
      prisma.transacao.groupBy.mockResolvedValue([]);

      const resultado = await service.listarComSaldo(COMERCIANTE_ID);

      expect(resultado[0].saldoDevedor).toBe(0);
    });

    it("usa busca fuzzy (queryRaw) quando um termo de busca é informado", async () => {
      prisma.$queryRaw.mockResolvedValue([{ id: "c1", nome: "Ana", apelido: null, telefone: null }]);
      prisma.transacao.groupBy.mockResolvedValue([]);

      await service.listarComSaldo(COMERCIANTE_ID, "an");

      expect(prisma.$queryRaw).toHaveBeenCalled();
      expect(prisma.cliente.findMany).not.toHaveBeenCalled();
    });
  });

  describe("atualizar", () => {
    it("lança NotFoundException ao tentar atualizar cliente de outro comerciante", async () => {
      prisma.cliente.findFirst.mockResolvedValue(null);

      await expect(
        service.atualizar(COMERCIANTE_ID, "cliente-de-outra-loja", { nome: "Novo nome" })
      ).rejects.toThrow(NotFoundException);

      expect(prisma.cliente.update).not.toHaveBeenCalled();
    });
  });
});
