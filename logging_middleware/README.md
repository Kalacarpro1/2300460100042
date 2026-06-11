# Logging Middleware

Reusable frontend logging middleware for AffordMed.

## Usage

```typescript
import { log, logger } from "./src/logger";

// Full function
log("frontend", "info", "component", "user clicked submit button");

// Helpers
logger.info("component", "user clicked submit");
logger.error("api", "request failed - timeout after 5000ms");
logger.fatal("page", "critical patient alert triggered");
```

## Run

```bash
npm install
npm run dev
```
