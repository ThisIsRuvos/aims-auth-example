import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  
  fusionAuth: {
    issuer: process.env.FUSIONAUTH_ISSUER || 'http://localhost:9011',
    internalIssuer: process.env.FUSIONAUTH_INTERNAL_ISSUER || 'http://fusionauth:9011',
    clientId: process.env.FUSIONAUTH_CLIENT_ID || '',
    clientSecret: process.env.FUSIONAUTH_CLIENT_SECRET || '',
    callbackUrl: process.env.CALLBACK_URL || 'http://localhost:3000/api/auth/callback',
  },
  
  session: {
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    cookieName: 'auth-session',
  },
  
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  isProduction: process.env.NODE_ENV === 'production',
};

if (config.isProduction) {
  const required = ['FUSIONAUTH_CLIENT_ID', 'FUSIONAUTH_CLIENT_SECRET', 'SESSION_SECRET'];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

