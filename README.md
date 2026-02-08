# AI Session Manager

## Getting Started
### 1. Clone the repo
```bash
git clone <your-repo-url>
cd ai-session-manager
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env` file:
```env
# Database (SQLite)
DATABASE_URL="file:./dev.db"

# AI Provider
AI_PROVIDER="mock"   # "mock" or "gemini"

# Gemini (only needed if AI_PROVIDER="gemini")
GEMINI_API_KEY=""
GEMINI_MODEL="gemini-2.5-flash"

# Mock AI Controls
MOCK_AI_DELAY_MS=900
MOCK_AI_FAILURE_RATE=0.15
```
Change `AI_PROVIDER` to:
- `gemini` to try gemini 
- `mock` to try with the mock

### 4. Generate Prisma Client
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Run the app
```bash
npm run dev
```
Open:
```
http://localhost:3000/sessions
```

## Testing
Run unit testing:
```
npm test
```

## Using Gemini AI
- Get a free API key from https://aistudio.google.com
- Put the key in `.env`
- Set:
  ```
  AI_PROVIDER="gemini"
  ```
- Restart Server:
  ```
  npm run dev
  ```

## Simulating Error
To test error handling & monitoring:
| Message  | Result                     |
| -------- | -------------------------- |
| `/fail`  | Simulated AI failure       |
| `/crash` | Simulated unexpected crash |



