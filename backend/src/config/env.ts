import dotenv from 'dotenv';

const envFile = process.env.ENV_FILE ?? '.env';
dotenv.config({ path: envFile });

type EnvConfig = {
  env: string;
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  redisUrl: string;
  stripeSecretKey: string;
  stripeWebhookSecret: string;
  s3: {
    bucket: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
  resendApiKey: string;
  frontendUrl: string;
  backendUrl: string;
  meilisearch: {
    host: string;
    apiKey: string;
  };
};

const config: EnvConfig = {
  env: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/novacart?schema=public',
  jwtSecret: process.env.JWT_SECRET ?? 'super-secret-jwt-key-novacart',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  stripeSecretKey:
    process.env.STRIPE_SECRET_KEY ??
    'sk_test_51NNhUTLx0ExampleSecretKeyForNovaCart',
  stripeWebhookSecret:
    process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_example_signing_secret_novacart',
  s3: {
    bucket: process.env.S3_BUCKET ?? 'novacart-assets',
    region: process.env.S3_REGION ?? 'us-east-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? 'local-dev-access-key',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? 'local-dev-secret-key'
  },
  resendApiKey: process.env.RESEND_API_KEY ?? 're_exampleResendApiKey',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  backendUrl: process.env.BACKEND_URL ?? 'http://localhost:4000',
  meilisearch: {
    host: process.env.MEILISEARCH_HOST ?? 'http://localhost:7700',
    apiKey: process.env.MEILISEARCH_API_KEY ?? 'masterKey'
  }
};

export default config;
