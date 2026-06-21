# AI Agent from Scratch

A simple AI agent that interacts with external tools, such as a weather API, to answer user queries.

### Tech Stack

- **Language:** TypeScript
- **LLM Provider:** Gemini API
- **Runtime:** Bun

### Project Structure

```text
src/
├── ai/             # Gemini client and AI utilities
├── agent/          # Agent loop and orchestration
├── tools/          # Tool implementations
├── weather-api/    # Mock weather HTTP API
```

### Agent Flow:

1. The user sends a query to the agent.
2. Gemini decides whether a tool is needed.
3. If needed, Gemini returns one or more tool calls.
4. The agent executes the tools and adds the results to the conversation context.
5. Gemini generates the final response using the complete context.

### Local Setup

#### Installation

```bash
git clone <repository-url>
cd <repository-name>
bun install
```

#### Environment Variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=<your_api_key>
```

#### Running the Project

Start the mock weather API:

```bash
bun weather-api/server.ts
```

In a separate terminal, start the agent:

```bash
bun agent/index.ts
```
