const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const options = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

const userProtoPath = path.join(__dirname, 'user.proto');
const walletProtoPath = path.join(__dirname, 'wallet.proto');

const userPackageDefinition = protoLoader.loadSync(userProtoPath, options);
const walletPackageDefinition = protoLoader.loadSync(walletProtoPath, options);

const userProto = grpc.loadPackageDefinition(userPackageDefinition).user;
const walletProto = grpc.loadPackageDefinition(walletPackageDefinition).wallet;

module.exports = {
  userProto,
  walletProto,
  userProtoPath,
  walletProtoPath
};
