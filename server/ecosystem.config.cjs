module.exports = {
  apps: [
    {
      name: 'dostuff-api',
      script: './src/index.ts',
      // Node runs the TypeScript itself; without this pm2 would look for ts-node.
      interpreter: 'node',
      cwd: __dirname,
      max_memory_restart: '200M',
      env: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: 8092,
        DB_PATH: './data/dostuff.db',
      },
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      time: true,
    },
  ],
};
