const grpc = require('@grpc/grpc-js');
const { userProto } = require('@backend-assessment/proto');

const USER_GRPC_URL = process.env.USER_GRPC_URL || 'localhost:50051';

const userClient = new userProto.UserService(
  USER_GRPC_URL,
  grpc.credentials.createInsecure()
);

function checkUserExists(userId) {
  return new Promise((resolve, reject) => {
    userClient.GetUserById({ id: userId }, (err, response) => {
      if (err) {
        if (err.code === grpc.status.NOT_FOUND) {
          return resolve(false);
        }
        return reject(err);
      }
      resolve(true);
    });
  });
}

module.exports = {
  checkUserExists
};
