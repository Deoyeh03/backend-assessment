require('dotenv').config();
const app = require('./app');
const { startGrpcServer } = require('./grpc');
const pino = require('pino');
const logger = pino();

const HTTP_PORT = process.env.HTTP_PORT || 3001;
const GRPC_PORT = process.env.GRPC_PORT || 50051;

app.listen(HTTP_PORT, () => {
  logger.info(`UserService Express server listening on port ${HTTP_PORT}`);
});

startGrpcServer(GRPC_PORT);
