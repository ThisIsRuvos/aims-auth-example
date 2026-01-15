import { Router, Request, Response } from 'express';
import { Issuer, generators, Client } from 'openid-client';
import { config } from '../config.js';

const router = Router();

let oidcClient: Client | null = null;

async function getOidcClient(): Promise<Client> {
  if (oidcClient) {
    return oidcClient;
  }

  const issuer = await Issuer.discover(config.fusionAuth.internalIssuer);
  
  oidcClient = new issuer.Client({
    client_id: config.fusionAuth.clientId,
    client_secret: config.fusionAuth.clientSecret,
    redirect_uris: [config.fusionAuth.callbackUrl],
    response_types: ['code'],
  });

  return oidcClient;
}

router.get('/login', async (req: Request, res: Response) => {
  try {
    const client = await getOidcClient();
    
    // Generate state and nonce for security
    const state = generators.state();
    const nonce = generators.nonce();
    
    // Store in session for verification in callback
    req.session.oidcState = state;
    req.session.oidcNonce = nonce;
    
    const authorizationUrl = client.authorizationUrl({
      scope: 'openid email profile',
      state,
      nonce,
    }).replace(config.fusionAuth.internalIssuer, config.fusionAuth.issuer);
    
    res.redirect(authorizationUrl);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to initiate login' });
  }
});

router.get('/auth/callback', async (req: Request, res: Response) => {
  try {
    const client = await getOidcClient();
    
    const params = client.callbackParams(req);
    
    const tokenSet = await client.callback(
      config.fusionAuth.callbackUrl,
      params,
      {
        state: req.session.oidcState,
        nonce: req.session.oidcNonce,
      }
    );
    
    const claims = tokenSet.claims();
    console.log(claims)
    req.session.user = {
      id: claims.sub,
      email: claims.email as string,
      name: claims.name as string,
      jurisdiction_id: claims.jurisdiction_id as string,
      username: claims.preferred_username as string,
    };
    
    delete req.session.oidcState;
    delete req.session.oidcNonce;
    
    res.redirect(config.frontendUrl);
  } catch (error) {
    console.error('Callback error:', error);
    res.redirect(`${config.frontendUrl}?error=auth_failed`);
  }
});

router.get('/logout', async (req: Request, res: Response) => {
  try {
    const client = await getOidcClient();
    
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
      }
    });
    
    res.clearCookie(config.session.cookieName);
    
    const logoutUrl = `${config.fusionAuth.issuer}/oauth2/logout?client_id=${config.fusionAuth.clientId}`;
    
    res.redirect(logoutUrl);
  } catch (error) {
    console.error('Logout error:', error);
    // Even if there's an error, clear local session and redirect
    res.clearCookie(config.session.cookieName);
    res.redirect(config.frontendUrl);
  }
});

router.get('/user', (req: Request, res: Response) => {
  if (req.session.user) {
    res.json(req.session.user);
  } else {
    res.json(null);
  }
});

export default router;

