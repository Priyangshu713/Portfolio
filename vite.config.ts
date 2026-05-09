import { defineConfig, loadEnv, ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-ignore
import nodemailer from 'nodemailer';

// Custom plugin to mock Vercel serverless functions locally
function localServerlessPlugin(env: Record<string, string>) {
  return {
    name: 'local-serverless-plugin',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/api/send-email', (req: any, res: any, next: any) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk: any) => { body += chunk.toString(); });
          req.on('end', async () => {
            try {
              const data = JSON.parse(body);
              const user = env.VITE_EMAIL_USER || env.EMAIL_USER;
              const pass = env.VITE_EMAIL_PASS || env.EMAIL_PASS;
              
              if (!user || !pass) throw new Error("Missing EMAIL vars");

              const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user, pass }
              });

              await transporter.sendMail({
                from: `"${data.name} (Portfolio)" <${user}>`,
                to: user,
                replyTo: data.email,
                subject: `New Message from ${data.name} on your Portfolio!`,
                html: `
                  <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid #f0f0f0;">
                    <div style="background-color: #4f46e5; padding: 30px 20px; text-align: center;">
                      <h2 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">New Portfolio Inquiry</h2>
                    </div>
                    <div style="padding: 40px 30px;">
                      <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Sender Details</p>
                      <p style="margin: 0 0 25px 0; color: #111827; font-size: 18px; font-weight: 500;">
                        ${data.name} <br>
                        <a href="mailto:${data.email}" style="color: #4f46e5; text-decoration: none; font-size: 15px; font-weight: 400;">${data.email}</a>
                      </p>

                      <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Subject</p>
                      <p style="margin: 0 0 30px 0; color: #111827; font-size: 16px;">${data.subject || 'No Subject given'}</p>

                      <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Message</p>
                      <div style="background-color: #f9fafb; border-left: 4px solid #4f46e5; padding: 20px; border-radius: 0 8px 8px 0; margin-bottom: 40px;">
                        <p style="margin: 0; color: #374151; font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${data.message}</p>
                      </div>

                      <div style="text-align: center;">
                        <a href="https://priyangshudutta.qzz.io/admin/messages" style="display: inline-block; background-color: #111827; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Access Dashboard</a>
                      </div>
                    </div>
                    <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #f0f0f0;">
                      <p style="margin: 0; color: #9ca3af; font-size: 13px;">Securely delivered via your Portfolio Serverless API.</p>
                    </div>
                  </div>
                `
              });

              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, message: 'Email sent successfully via Local Vite' }));
            } catch (err: any) {
              console.error("Local Vite Email Error:", err);
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else {
          next();
        }
      });
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      localServerlessPlugin(env)
    ],

    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-motion': ['framer-motion'],
            'vendor-supabase': ['@supabase/supabase-js'],
            'vendor-utils': ['lucide-react', 'lenis'],
          },
        },
      },
    },

    optimizeDeps: {
      exclude: ['lucide-react'],
    },

    // Handle client-side routing for SPA
    server: {
      historyApiFallback: true,
      proxy: {
        // Local development proxy to bypass Jio network block
        '/api/supabase': {
          target: 'https://ppvxtqlynhwfmoqkrmkw.supabase.co',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/supabase/, '')
        }
      }
    },
  };
});
