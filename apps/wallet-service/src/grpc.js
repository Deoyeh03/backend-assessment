const grpc = require('@grpc/grpc-js');
const { walletProto } = require('@backend-assessment/proto');
const prisma = require('@backend-assessment/db');
const pino = require('pino');
const logger = pino();

async function createWallet(call, callback) {
  try {
    const { userId } = call.request;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return callback({
        code: grpc.status.NOT_FOUND,
        details: 'User does not exist'
      });
    }

    const wallet = await prisma.wallet.create({ data: { userId } });
    logger.info({ walletId: wallet.id }, 'Wallet created via gRPC automatically');
    callback(null, { ...wallet, createdAt: wallet.createdAt.toISOString() });
  } catch (err) {
    logger.error(err, 'gRPC createWallet error');
    callback({
      code: grpc.status.INTERNAL,
      details: 'Internal server error'
    });
  }
}

async function getWallet(call, callback) {
  try {
    const { id } = call.request;
    const wallet = await prisma.wallet.findUnique({ where: { id } });
    if (!wallet) {
      return callback({ code: grpc.status.NOT_FOUND, details: 'Wallet not found' });
    }
    callback(null, { ...wallet, createdAt: wallet.createdAt.toISOString() });
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, details: 'Error' });
  }
}

async function creditWallet(call, callback) {
   // Assuming it's needed as pure gRPC endpoint
   // Implementation would mirror the Express one
}

async function debitWallet(call, callback) {
  // Assuming it's needed as pure gRPC endpoint
}

function startGrpcServer(port = 50052) {
  const server = new grpc.Server();
  server.addService(walletProto.WalletService.service, {
    createWallet,
    getWallet,
    creditWallet,
    debitWallet
  });

  server.bindAsync(
    `0.0.0.0:${port}`,
    grpc.ServerCredentials.createInsecure(),
    (err, bindPort) => {
      if (err) {
        logger.error(err, 'Failed to bind gRPC server');
        return;
      }
      logger.info(`WalletService gRPC server listening on port ${bindPort}`);
    }
  );
}

module.exports = { startGrpcServer };
