const express = require('express');
const pinoHttp = require('pino-http')();
const prisma = require('@backend-assessment/db');
const { checkUserExists } = require('./grpc-client');
const { validateWallet, validateTransaction } = require('./validate');

const app = express();
app.use(express.json());
app.use(pinoHttp);

app.post('/wallets', async (req, res) => {
  try {
    const { userId } = req.body;
    
    const { error } = await validateWallet(req.body);
    if (error) {
      req.log.warn({ error }, 'Wallet validation failed');
      return res.status(400).json({ error });
    }

    // Call User Service via gRPC
    const userExists = await checkUserExists(userId);
    if (!userExists) {
      return res.status(404).json({ error: 'User does not exist in User Service' });
    }

    const wallet = await prisma.wallet.create({
      data: { userId }
    });

    req.log.info({ walletId: wallet.id }, 'Wallet created successfully');
    res.status(201).json(wallet);
  } catch (err) {
    req.log.error(err, 'Error creating wallet');
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/wallets/:id', async (req, res) => {
  try {
    const wallet = await prisma.wallet.findUnique({ where: { id: req.params.id } });
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    res.json(wallet);
  } catch (err) {
    req.log.error(err, 'Error fetching wallet');
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/wallets/:id/credit', async (req, res) => {
  try {
    const walletId = req.params.id;
    const { amount } = req.body;

    const { error } = await validateTransaction({ amount });
    if (error) return res.status(400).json({ error });

    const wallet = await prisma.wallet.update({
      where: { id: walletId },
      data: {
        balance: { increment: amount }
      }
    });

    res.json(wallet);
  } catch (err) {
    req.log.error(err, 'Error crediting wallet');
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/wallets/:id/debit', async (req, res) => {
  try {
    const walletId = req.params.id;
    const { amount } = req.body;

    const { error } = await validateTransaction({ amount });
    if (error) return res.status(400).json({ error });

    // Using interactive transaction to prevent race conditions during debit
    const wallet = await prisma.$transaction(async (tx) => {
      const currentWallet = await tx.wallet.findUnique({
        where: { id: walletId }
      });

      if (!currentWallet) {
        throw new Error('Wallet not found');
      }

      if (currentWallet.balance < amount) {
        throw new Error('Insufficient balance');
      }

      const updatedWallet = await tx.wallet.update({
        where: { id: walletId },
        data: {
          balance: { decrement: amount }
        }
      });

      return updatedWallet;
    });

    res.json(wallet);
  } catch (err) {
    if (err.message === 'Wallet not found') {
      return res.status(404).json({ error: err.message });
    }
    if (err.message === 'Insufficient balance') {
      return res.status(400).json({ error: err.message });
    }
    req.log.error(err, 'Error debiting wallet');
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = app;
