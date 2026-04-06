const Joi = require('joi');

const createWalletSchema = Joi.object({
  userId: Joi.string().required()
});

const transactionSchema = Joi.object({
  amount: Joi.number().positive().required()
});

async function validateWallet(data) {
  try {
    const value = await createWalletSchema.validateAsync(data, { abortEarly: false });
    return { value };
  } catch (err) {
    return { error: err.details.map(d => d.message) };
  }
}

async function validateTransaction(data) {
  try {
    const value = await transactionSchema.validateAsync(data, { abortEarly: false });
    return { value };
  } catch (err) {
    return { error: err.details.map(d => d.message) };
  }
}

module.exports = { validateWallet, validateTransaction };
