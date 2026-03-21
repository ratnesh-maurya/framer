# Framer Website Reverse Proxy

A simple Next.js project that acts as a reverse proxy to `https://ratnesh.framer.website/`.

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

The proxy will forward all requests to `https://ratnesh.framer.website/` while serving them from your local Next.js server.

## How it works

The project uses:
- **Next.js Middleware** (`middleware.ts`) to intercept all incoming requests
- **API Routes** (`pages/api/[...path].ts`) to fetch content from the target website and proxy it back

Any path you access on `localhost:3000` (e.g., `/`, `/about`, `/portfolio`) will be forwarded to the corresponding path on `ratnesh.framer.website`.

## Example

- `http://localhost:3000/` → proxies to `https://ratnesh.framer.website/`
- `http://localhost:3000/about` → proxies to `https://ratnesh.framer.website/about`
- `http://localhost:3000/portfolio` → proxies to `https://ratnesh.framer.website/portfolio`
---

### Links

- 🌐 Blog: https://blog.ratnesh-maurya.com/
- 💼 Portfolio: https://ratnesh-maurya.com/

[![Blog](https://img.shields.io/badge/Blog-Visit-blue?style=for-the-badge)](https://blog.ratnesh-maurya.com/)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-black?style=for-the-badge)](https://ratnesh-maurya.com/)
