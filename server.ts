import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createOrderEmailRouter } from './server/orderConfirmationEmail';
import { createSecurityAndAdminGuardMiddleware } from './server/securityHeaders';

const app = express();
const port = Number.parseInt(process.env.PORT || '3000', 10);
const distDir = path.resolve(import.meta.dirname, 'dist');

app.disable('x-powered-by');
app.use(createSecurityAndAdminGuardMiddleware());
app.use('/api/orders', createOrderEmailRouter());
app.use(express.static(distDir));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  process.stdout.write(`Anusaya Textile server listening on port ${port}\n`);
});
