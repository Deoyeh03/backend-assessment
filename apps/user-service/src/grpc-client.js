const grpc = require('@grpc/grpc-js');
const { walletProto } = require('@backend-assessment/proto');

const WALLET_GRPC_URL = process.env.WALLET_GRPC_URL || 'localhost:50052';

const walletClient = new walletProto.WalletService(
  WALLET_GRPC_URL,
  grpc.credentials.createInsecure()
);

function createWalletForUser(userId) {
  return new Promise((resolve, reject) => {
    walletClient.CreateWallet({ userId }, (err, response) => {
      if (err) {
        return reject(err);
      }
      resolve(response);
    });
  });
}

module.exports = {
  createWalletForUser
};
