# React + Vite

## Google sign-in setup

Google sign-in uses Firebase Authentication. To enable it:

1. Create a Firebase project and register a web app.
2. In Firebase Console, enable **Authentication → Sign-in method → Google** and add your local and production domains to **Authorized domains**.
3. Copy `.env.example` to `.env` and fill in the web app's API key, auth domain, project ID, and app ID.
4. Restart the Vite development server.

The Firebase web configuration is public client configuration, not a service-account credential. Never put a service-account private key in this app.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
