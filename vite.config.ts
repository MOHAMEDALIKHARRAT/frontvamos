import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isProduction = mode === "production";

  return {
    // IMPORTANT: Pour Hostinger, gardez '/' ou selon votre sous-dossier
    base: env.VITE_BASE_URL || "/",
    
    server: {
      host: "::",
      port: 8080,
      proxy: {
        "/api": {
          target: env.VITE_API_BASE_URL || "http://localhost:5000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
    
    plugins: [
      react(),
      mode === 'development' && componentTagger(),
    ].filter(Boolean),
    
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    
    build: {
      outDir: "dist",
      emptyOutDir: true,
      chunkSizeWarningLimit: 1500,
      // IMPORTANT: Ajouter ces options pour le SPA
      sourcemap: false, // Désactivez en production
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            vendor: [
              'axios',
              'react-hook-form',
              '@tanstack/react-query',
              'zod'
            ],
            ui: [
              '@shadcn/ui',
              'lucide-react',
              'tailwind-merge',
              'tailwindcss-animate'
            ],
            charts: ['recharts', 'react-chartjs-2', 'chart.js'],
            utils: ['date-fns', 'uuid', 'jwt-decode']
          },
          // Nom des fichiers de sortie
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]'
        },
      },
    },
    
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        '@shadcn/ui',
        'lucide-react'
      ],
    },
  };
});