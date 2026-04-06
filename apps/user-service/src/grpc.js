const grpc = require('@grpc/grpc-js');
const { userProto } = require('@backend-assessment/proto');
const prisma = require('@backend-assessment/db');
const pino = require('pino');
const logger = pino();

async function createUser(call, callback) {
  try {
    const { email, name } = call.request;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return callback({
        code: grpc.status.ALREADY_EXISTS,
        details: 'User with this email already exists'
      });
    }

    const user = await prisma.user.create({ data: { email, name } });
    logger.info({ userId: user.id }, 'User created via gRPC');
    callback(null, { ...user, createdAt: user.createdAt.toISOString() });
  } catch (err) {
    logger.error(err, 'gRPC createUser error');
    callback({
      code: grpc.status.INTERNAL,
      details: 'Internal server error'
    });
  }
}

async function getUserById(call, callback) {
  try {
    const { id } = call.request;
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      logger.warn({ userId: id }, 'User not found via gRPC');
      return callback({
        code: grpc.status.NOT_FOUND,
        details: 'User not found'
      });
    }
    
    callback(null, { ...user, createdAt: user.createdAt.toISOString() });
  } catch (err) {
    logger.error(err, 'gRPC getUserById error');
    callback({
      code: grpc.status.INTERNAL,
      details: 'Internal server error'
    });
  }
}

function startGrpcServer(port = 50051) {
  const server = new grpc.Server();
  server.addService(userProto.UserService.service, {
    createUser,
    getUserById
  });

  server.bindAsync(
    `0.0.0.0:${port}`,
    grpc.ServerCredentials.createInsecure(),
    (err, bindPort) => {
      if (err) {
        logger.error(err, 'Failed to bind gRPC server');
        return;
      }
      logger.info(`UserService gRPC server listening on port ${bindPort}`);
    }
  );
}

module.exports = { startGrpcServer };
