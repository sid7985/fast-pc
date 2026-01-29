const esbuild = require('esbuild');

esbuild.build({
    entryPoints: ['server/index.js'],
    bundle: true,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
    outfile: 'dist-server/server.js',
    external: ['electron'],
    loader: { '.node': 'file' },
    define: {
        'process.env.MONGO_URI': '"mongodb+srv://fastfare:fastfare@cluster1.brrqru3.mongodb.net/?appName=Cluster1"',
        'process.env.JWT_SECRET': '"aforapplebforballcforcatlkajsdf93"',
        'process.env.GSTIN_VERIFY_API_KEY': '"15ae8a07ed2c3975f0a9006262b3cf16"',
        'process.env.PORT': '"5000"',
    },
}).catch(() => process.exit(1));
