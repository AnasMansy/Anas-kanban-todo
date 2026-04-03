

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file:

```bash
cp .env.example .env.local
```

3. Start the mock API:

```bash
npm run server
```

4. In another terminal, start the Next.js app:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

### Run Both Services Together

```bash
npm run dev:full
```




## Global json-server Alternative

If you prefer the exact local mock flow from the challenge, you can also install `json-server` globally and run:

```bash
npm install -g json-server
json-server --watch db.json --port 4000
```

## Verification

The following checks were run successfully:

```bash
npm run lint
npm run build
```
