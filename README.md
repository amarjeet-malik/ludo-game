# Ludo Game

A 4-player local Ludo board game with a Java Spring Boot backend and React frontend.

## Stack
- **Backend**: Java 17, Spring Boot 3.x, Maven
- **Frontend**: React 19, Vite 8, Tailwind CSS, Axios (**Node.js 20.19+** required)

## Project Structure
```
ludo-game/
├── backend/    # Spring Boot REST API + Game Engine
├── frontend/   # React + Vite UI
├── docs/       # API & architecture documentation
└── README.md
```

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/README.md](docs/README.md) | Documentation index and glossary |
| [docs/API.md](docs/API.md) | REST endpoints, DTOs, errors, curl examples |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers, engine rules, frontend layout, pitfalls |

## Running the Project

### Backend
```bash
cd backend
mvn spring-boot:run
# Runs on http://localhost:8080 — keep this running while using the UI
```

### Frontend

Vite 8 needs **Node 20.19+** (Node 18 will fail with `CustomEvent is not defined`). If you use [nvm](https://github.com/nvm-sh/nvm):

```bash
cd frontend
nvm install   # reads .nvmrc (20)
nvm use
npm install
npm run dev
# Runs on http://localhost:5173 — API is proxied to :8080 (start the backend first)
```

Without nvm, install Node 20 LTS from your OS or [nodejs.org](https://nodejs.org/) and ensure `node -v` is **v20.19.0** or newer.

**Network error on “Start Game”?** The UI calls the API through the dev server proxy to `http://localhost:8080`. Start the backend (`mvn spring-boot:run` in `backend/`), confirm nothing else is using port 8080, then restart `npm run dev` and try again.
## Game Rules (Standard)
- 4 players: Red, Blue, Green, Yellow — each with 4 tokens
- Roll a 6 to bring a token out of base onto the track
- Move tokens clockwise around the 52-square track
- 3 consecutive 6s forfeit the turn
- Land on an opponent's token to send it back to base (except on safe squares)
- 8 safe squares: 4 start squares + 4 globe squares
- Enter your home column after completing a full lap; exact roll needed to finish
- First player to bring all 4 tokens home wins
