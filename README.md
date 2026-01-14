<<<<<<< HEAD
# AIMS Authentication Example



## Getting started

To make it easy for you to get started with GitLab, here's a list of recommended next steps.

Already a pro? Just edit this README.md and make it your own. Want to make it easy? [Use the template at the bottom](#editing-this-readme)!

## Add your files

- [ ] [Create](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#create-a-file) or [upload](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#upload-a-file) files
- [ ] [Add files using the command line](https://docs.gitlab.com/topics/git/add_files/#add-files-to-a-git-repository) or push an existing Git repository with the following command:

```
cd existing_repo
git remote add origin https://gitlab.com/aphl_aims/enterprise-authentication/aims-authentication-example.git
git branch -M main
git push -uf origin main
```

## Integrate with your tools

- [ ] [Set up project integrations](https://gitlab.com/aphl_aims/enterprise-authentication/aims-authentication-example/-/settings/integrations)

## Collaborate with your team

- [ ] [Invite team members and collaborators](https://docs.gitlab.com/ee/user/project/members/)
- [ ] [Create a new merge request](https://docs.gitlab.com/ee/user/project/merge_requests/creating_merge_requests.html)
- [ ] [Automatically close issues from merge requests](https://docs.gitlab.com/ee/user/project/issues/managing_issues.html#closing-issues-automatically)
- [ ] [Enable merge request approvals](https://docs.gitlab.com/ee/user/project/merge_requests/approvals/)
- [ ] [Set auto-merge](https://docs.gitlab.com/user/project/merge_requests/auto_merge/)

## Test and Deploy

Use the built-in continuous integration in GitLab.

- [ ] [Get started with GitLab CI/CD](https://docs.gitlab.com/ee/ci/quick_start/)
- [ ] [Analyze your code for known vulnerabilities with Static Application Security Testing (SAST)](https://docs.gitlab.com/ee/user/application_security/sast/)
- [ ] [Deploy to Kubernetes, Amazon EC2, or Amazon ECS using Auto Deploy](https://docs.gitlab.com/ee/topics/autodevops/requirements.html)
- [ ] [Use pull-based deployments for improved Kubernetes management](https://docs.gitlab.com/ee/user/clusters/agent/)
- [ ] [Set up protected environments](https://docs.gitlab.com/ee/ci/environments/protected_environments.html)

***

# Editing this README

When you're ready to make this README your own, just edit this file and use the handy template below (or feel free to structure it however you want - this is just a starting point!). Thanks to [makeareadme.com](https://www.makeareadme.com/) for this template.

## Suggestions for a good README

Every project is different, so consider which of these sections apply to yours. The sections used in the template are suggestions for most open source projects. Also keep in mind that while a README can be too long and detailed, too long is better than too short. If you think your README is too long, consider utilizing another form of documentation rather than cutting out information.

## Name
Choose a self-explaining name for your project.

## Description
Let people know what your project can do specifically. Provide context and add a link to any reference visitors might be unfamiliar with. A list of Features or a Background subsection can also be added here. If there are alternatives to your project, this is a good place to list differentiating factors.

## Badges
On some READMEs, you may see small images that convey metadata, such as whether or not all the tests are passing for the project. You can use Shields to add some to your README. Many services also have instructions for adding a badge.

## Visuals
Depending on what you are making, it can be a good idea to include screenshots or even a video (you'll frequently see GIFs rather than actual videos). Tools like ttygif can help, but check out Asciinema for a more sophisticated method.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Support
Tell people where they can go to for help. It can be any combination of an issue tracker, a chat room, an email address, etc.

## Roadmap
If you have ideas for releases in the future, it is a good idea to list them in the README.

## Contributing
State if you are open to contributions and what your requirements are for accepting them.

For people who want to make changes to your project, it's helpful to have some documentation on how to get started. Perhaps there is a script that they should run or some environment variables that they need to set. Make these steps explicit. These instructions could also be useful to your future self.

You can also document commands to lint the code or run tests. These steps help to ensure high code quality and reduce the likelihood that the changes inadvertently break something. Having instructions for running tests is especially helpful if it requires external setup, such as starting a Selenium server for testing in a browser.

## Authors and acknowledgment
Show your appreciation to those who have contributed to the project.

## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
=======
# AIMS Auth Example

A proof-of-concept TypeScript application demonstrating FusionAuth OIDC authentication using the authorization code flow with httpOnly session cookies.

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React + Vite  │────▶│   Express.js    │────▶│   FusionAuth    │
│    Frontend     │◀────│    Backend      │◀────│      IdP        │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

- **Frontend**: React + Vite + React Router with protected routes
- **Backend**: Express.js serves frontend app and handles authentication 
- **Auth**: FusionAuth as the OIDC IdP

## FusionAuth Concepts

If you're coming from Auth0, Okta, Keycloak, or similar IdPs, here's what you need to know about FusionAuth's mental model:

### Core Terminology Mapping

| Other IdPs | FusionAuth | Notes |
|------------|------------|-------|
| Realm / Organization | **Tenant** | Isolated user pools with separate config. This project creates a `dev` tenant. |
| OAuth Client / App Registration | **Application** | Where you configure OAuth settings, redirect URIs, grants, etc. |
| User Assignment / App Access | **Registration** | The explicit link between a User and an Application—users must be *registered* to an app to authenticate. |
| Rules / Actions / Mappers | **Lambdas** | JavaScript functions to customize tokens, reconcile external IdP users, etc. |
| Custom Attributes / User Metadata | **user.data** or **registration.data** | Unstructured JSON. Registration data is app-scoped; user data is global. |

### Key Concepts in Depth

**Tenants**
FusionAuth is multi-tenant by design. Each tenant has completely isolated users, applications, and configuration. Cross-tenant SSO is possible but opt-in. In this example, we create a separate `dev` tenant rather than using the default tenant—a best practice to avoid polluting the FusionAuth admin space.

**Applications vs Registrations**
This is the biggest conceptual difference from most IdPs:
- An **Application** is the OAuth client configuration (client ID, secret, redirect URIs)
- A **Registration** is a user's *membership* in that application, including app-specific roles and custom data

Users without a registration for your application will be rejected at login (when `requireRegistration: true`). This gives you fine-grained control—a user can exist in FusionAuth but not have access to your specific app.

```
User (global identity)
  └── Registration (per-application)
        ├── roles: ["admin", "editor"]
        └── data: { jurisdiction_id: "CA" }
```

**Lambdas (Token Customization)**
Lambdas are JavaScript functions that run at specific points in the auth lifecycle. This project uses a `JWTPopulate` lambda to add custom claims:

```javascript
function populate(jwt, user, registration) {
  jwt.jurisdiction_id = registration.data.jurisdiction_id;
  jwt.username = user.username;
  delete jwt.preferred_username;
}
```

Lambda types include: `JWTPopulate`, `OpenIDReconcile`, `SAMLv2Reconcile`, `AppleReconcile`, etc.

**Kickstart (Infrastructure as Code)**
Kickstart is FusionAuth's declarative provisioning system. The `kickstart.json` file in this project bootstraps:
- API keys
- Tenants
- Applications with OAuth configuration
- Custom form fields
- Lambdas
- Test users with registrations

This runs automatically on first startup when `FUSIONAUTH_APP_KICKSTART_FILE` is set. Think of it as a migration that only runs once on an empty database.

### Implementation Notes

**OIDC Discovery**
FusionAuth fully supports OIDC discovery at `/.well-known/openid-configuration`. This project uses the `openid-client` library which auto-configures from the issuer URL—no manual endpoint configuration needed.

**Internal vs External Issuer URLs**
When running in Docker, the backend talks to FusionAuth via the internal Docker network (`http://fusionauth:9011`), but redirect URLs sent to the browser must use the external URL (`http://localhost:9011`). See `FUSIONAUTH_ISSUER` vs `FUSIONAUTH_INTERNAL_ISSUER` in the config.

**Session vs Token Storage**
This implementation stores user claims in a server-side session (httpOnly cookie) rather than exposing tokens to the client. The access token could alternatively be stored for API-to-API calls or refresh token rotation.

**Self-Registration**
Self-registration is disabled in this example (`registrationConfiguration.enabled: false`). Users must be pre-created with registrations via the Admin UI, API, or Kickstart. Enable this for consumer-facing apps where users sign themselves up.

### Admin UI Quick Reference

FusionAuth's admin UI is available at your issuer URL (default: `http://localhost:9011`). Key locations:

- **Applications**: Settings → Applications (OAuth config, lambdas, JWT settings)
- **Users**: Users → [search] → Manage (see registrations per user)
- **Registrations**: Users → [user] → Registrations tab (app-specific data/roles)
- **Lambdas**: Customizations → Lambdas
- **API Keys**: Settings → API Keys
- **Themes**: Customizations → Themes (login page styling)

### FusionAuth Client Libraries

This project uses standard OIDC (`openid-client`) rather than FusionAuth-specific SDKs. FusionAuth also provides:
- **@fusionauth/typescript-client**: Full API client for user management, admin operations
- **@fusionauth/react-sdk**: React hooks for client-side auth (alternative approach)

The OIDC approach shown here is portable and recommended when you only need authentication, not user management.

## Features

- Authorization code flow with PKCE-ready implementation
- Secure httpOnly session cookies (`auth-session`)
- Protected client-side routes with React Router
- State and nonce verification for CSRF protection
- Automatic session management

## Prerequisites

- Node.js 18+ 
- A running FusionAuth instance
- A FusionAuth Application configured for OIDC

## FusionAuth Configuration

1. **Create an Application** in FusionAuth:
   - Navigate to Applications → Add
   - Set a name for your application

2. **Configure OAuth Settings**:
   - **Authorized redirect URLs**: `http://localhost:3000/api/auth/callback`
   - **Authorized request origin URLs**: `http://localhost:3000`
   - **Logout URL**: `http://localhost:3000`
   - **Enabled grants**: Authorization Code

3. **Note your credentials**:
   - Client ID (from the Application details)
   - Client Secret (from the Application's OAuth tab)
   - Issuer URL (your FusionAuth URL, e.g., `http://localhost:9011`)

## Setup

### 1. Clone and install dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure environment variables

Create a `.env` file in the `backend` directory:

```env
FUSIONAUTH_ISSUER=http://localhost:9011
FUSIONAUTH_CLIENT_ID=your-client-id
FUSIONAUTH_CLIENT_SECRET=your-client-secret
CALLBACK_URL=http://localhost:3000/api/auth/callback
SESSION_SECRET=your-session-secret-change-in-production
FRONTEND_URL=http://localhost:3000
PORT=3000
```

### 3. Run in development mode

Start both servers in separate terminals:

```bash
# Terminal 1 - Backend (port 3000)
cd backend
npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev
```

Access the app at `http://localhost:5173` (Vite dev server proxies API requests to backend).

### 4. Run in production mode

```bash
# Build frontend
cd frontend
npm run build

# Start backend (serves built frontend)
cd ../backend
npm run build
npm start
```

Access the app at `http://localhost:3000`.

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/login` | GET | Redirects to FusionAuth login |
| `/api/auth/callback` | GET | OIDC callback - exchanges code for tokens, creates session |
| `/api/logout` | GET | Clears session and redirects to FusionAuth logout |
| `/api/user` | GET | Returns current user object or `null` |

## User Management

### Startup User Creation

The `./fusionauth/kickstart/kickstart.json` file sets up 5 users on the initial start up.

- 1 admin user (admin@example.com)
- 4 application users

### Adding Users via Script

Since self-registration is disabled, users must be created via the Admin UI, API, or the provided script.

Due to licensing limitations for local development, it is easiest to create additional users 

**Using the add-user script:**

```bash
# Make script executable (first time only)
chmod +x scripts/add-user.sh

# Interactive mode (prompts for all fields)
./scripts/add-user.sh

# Or provide all arguments at once
./scripts/add-user.sh email@example.com username "Full Name" password CA

# With custom user ID (optional)
./scripts/add-user.sh email@example.com username "Full Name" password CA <user-id>
```

**Required environment variables** (use defaults from script or export):
- `FUSIONAUTH_API_KEY` - API key from FusionAuth Admin UI (Settings → API Keys)
- `FUSIONAUTH_ISSUER` - FusionAuth URL (default: `http://localhost:9011`)
- `FUSIONAUTH_TENANT_ID` - Tenant ID (default: `20c781a8-8244-422b-ab76-0dd78a9f0876` for dev tenant)
- `FUSIONAUTH_APPLICATION_ID` - Application ID (default: `3f42e83b-175f-4dd7-948a-6e723cb1ad66`)

The script will:
1. Create a user in FusionAuth
2. Register the user to the application with the specified `jurisdiction_id`
3. Make the user ready to authenticate

**Note:** You can export variables directly:
```bash
export FUSIONAUTH_API_KEY="your-api-key-here"
./scripts/add-user.sh
```

## Project Structure

```
aims-auth-example/
├── backend/
│   ├── src/
│   │   ├── index.ts           # Express server entry point
│   │   ├── config.ts          # Environment configuration
│   │   ├── routes/
│   │   │   └── auth.ts        # Authentication routes
│   │   └── middleware/
│   │       └── session.ts     # Session middleware
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── main.tsx           # React entry point
│   │   ├── App.tsx            # Router configuration
│   │   ├── pages/
│   │   │   ├── Landing.tsx    # Public landing page
│   │   │   └── Dashboard.tsx  # Protected dashboard
│   │   ├── components/
│   │   │   └── ProtectedRoute.tsx
│   │   └── hooks/
│   │       └── useAuth.ts     # Authentication hook
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── scripts/
│   └── add-user.sh      # Script to add new FusionAuth users
└── README.md
```
<<<<<<< HEAD

## License

MIT

>>>>>>> e784036 (Initial example auth setup)
=======
>>>>>>> 643b344 (feat: build frontend in top-level Dockerfile)
