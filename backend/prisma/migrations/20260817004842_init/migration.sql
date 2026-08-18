-- CreateEnum
CREATE TYPE "TipoTransacao" AS ENUM ('COMPRA', 'PAGAMENTO');

-- CreateEnum
CREATE TYPE "FormaPagamento" AS ENUM ('DINHEIRO', 'PIX', 'CARTAO', 'OUTRO');

-- CreateTable
CREATE TABLE "comerciantes" (
    "id" TEXT NOT NULL,
    "nome_loja" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "telefone" TEXT,
    "chave_pix" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comerciantes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clientes" (
    "id" TEXT NOT NULL,
    "comerciante_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "apelido" TEXT,
    "telefone" TEXT,
    "observacao" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produtos" (
    "id" TEXT NOT NULL,
    "comerciante_id" TEXT NOT NULL,
    "codigo_barras" TEXT,
    "nome" TEXT NOT NULL,
    "preco" DECIMAL(10,2) NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produtos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transacoes" (
    "id" TEXT NOT NULL,
    "comerciante_id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "tipo" "TipoTransacao" NOT NULL,
    "valor_total" DECIMAL(10,2) NOT NULL,
    "forma_pagamento" "FormaPagamento",
    "observacao" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itens_transacao" (
    "id" TEXT NOT NULL,
    "transacao_id" TEXT NOT NULL,
    "produto_id" TEXT,
    "descricao" TEXT NOT NULL,
    "quantidade" DECIMAL(10,3) NOT NULL DEFAULT 1,
    "preco_unitario" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "itens_transacao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "comerciantes_email_key" ON "comerciantes"("email");

-- CreateIndex
CREATE INDEX "clientes_comerciante_id_nome_idx" ON "clientes"("comerciante_id", "nome");

-- CreateIndex
CREATE INDEX "clientes_comerciante_id_apelido_idx" ON "clientes"("comerciante_id", "apelido");

-- CreateIndex
CREATE INDEX "produtos_comerciante_id_nome_idx" ON "produtos"("comerciante_id", "nome");

-- CreateIndex
CREATE UNIQUE INDEX "produtos_comerciante_id_codigo_barras_key" ON "produtos"("comerciante_id", "codigo_barras");

-- CreateIndex
CREATE INDEX "transacoes_cliente_id_created_at_idx" ON "transacoes"("cliente_id", "created_at");

-- AddForeignKey
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_comerciante_id_fkey" FOREIGN KEY ("comerciante_id") REFERENCES "comerciantes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produtos" ADD CONSTRAINT "produtos_comerciante_id_fkey" FOREIGN KEY ("comerciante_id") REFERENCES "comerciantes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_comerciante_id_fkey" FOREIGN KEY ("comerciante_id") REFERENCES "comerciantes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itens_transacao" ADD CONSTRAINT "itens_transacao_transacao_id_fkey" FOREIGN KEY ("transacao_id") REFERENCES "transacoes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itens_transacao" ADD CONSTRAINT "itens_transacao_produto_id_fkey" FOREIGN KEY ("produto_id") REFERENCES "produtos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
