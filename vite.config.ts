import 'dotenv/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import express from 'express';
import fs from 'fs';
import path from 'path';
import type {Connect} from 'vite';
import {defineConfig} from 'vite';
import {createOrderEmailRouter} from './server/orderConfirmationEmail';
import {createSecurityAndAdminGuardMiddleware} from './server/securityHeaders';

export default defineConfig(() => {
  const securityGuardMiddleware = createSecurityAndAdminGuardMiddleware();
  const orderApp = express();
  orderApp.disable('x-powered-by');
  orderApp.use(createOrderEmailRouter());
  const orderMiddleware: Connect.NextHandleFunction = (req, res, next) => {
    orderApp(req as express.Request, res as express.Response, next);
  };

  return {
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    plugins: [
      react(),
      tailwindcss(),
      // Mount server-side /api/orders/send-confirmation during vite dev / preview
      {
        name: 'anusaya-order-email-middleware',
        configureServer(server) {
          server.middlewares.use(securityGuardMiddleware);
          server.middlewares.use('/api/orders', orderMiddleware);
        },
        configurePreviewServer(server) {
          server.middlewares.use(securityGuardMiddleware);
          server.middlewares.use('/api/orders', orderMiddleware);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
