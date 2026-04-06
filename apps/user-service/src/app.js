const express = require('express');
const pinoHttp = require('pino-http')();
const prisma = require('@backend-assessment/db');
const { validateUser } = require('./validate');

const app = express();
app.use(express.json());
app.use(pinoHttp);

app.post('/users', async (req, res) => {
  try {
    const { email, name } = req.body;
    
    // Quick custom validation (using Joi or custom, we will implement validateUser)
    const { error } = await validateUser(req.body);
    if (error) {
      req.log.warn({ error }, 'User validation failed');
      return res.status(400).json({ error });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const { createWalletForUser } = require('./grpc-client');
    const user = await prisma.user.create({
      data: { email, name }
    });

    try {
      await createWalletForUser(user.id);
    } catch (grpcErr) {
      req.log.error(grpcErr, 'Failed to create wallet automatically via gRPC');
      // decide if we should fail the request or just log. We'll proceed with user creation.
    }

    req.log.info({ userId: user.id }, 'User created successfully');
    res.status(201).json(user);
  } catch (err) {
    req.log.error(err, 'Error creating user');
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/users/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    req.log.error(err, 'Error fetching user');
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = app;
