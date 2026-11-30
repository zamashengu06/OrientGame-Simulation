# OrientGame Simulation

**OrientGame (SciQuest)** is a collaborative university game-development project created as part of the CSC3003S Computer Science coursework at the University of Cape Town.

The project combines **React** and **Phaser** to deliver an interactive, game-based experience. Its scene structure includes a main menu, gameplay, a campus map, dialogue sequences and a game-over screen.

> This GitHub repository is a portfolio copy of the team's original GitLab project. The commit history has been retained as part of the transfer.

## Project overview

OrientGame is a collaborative game-development project developed as part of the CSC3003S Computer Science course at the University of Cape Town (UCT).

The game is designed to support the orientation of first-year Science students by providing an interactive and engaging way to consolidate information introduced during O-Week.

Through a digital gaming experience, students are introduced to the UCT Science Faculty, its academic opportunities, campus environment and available student support services. The game also aims to encourage positive student behaviours, such as engagement with university life, while fostering an appreciation for Science and the UCT community.

### Key components

The project includes the following game scenes:

- **Avatar Customisation:** Players can personalise their in-game character and create an avatar that represents them throughout their experience.
- **Interactive Gameplay:** Players explore and engage with activities designed around the university orientation experience.
- **Campus Map:** Introduces players to the UCT campus environment
- **Graduation:** Represents the player's progression and achievement, providing a sense of completion at the end of the game.

The game uses a 1024 × 768 game canvas.

## Project Objectives

OrientGame aims to:

- Help first-year students consolidate important information introduced during O-Week.
- Introduce students to opportunities and resources available within the UCT Science Faculty.
- Increase awareness of university support services.
- Encourage positive academic habits, including studying and effective time management.
- Create an enjoyable and interactive orientation experience.
- Foster an appreciation for Science and a sense of belonging within the UCT community.

## Screenshots

### Avatar customization page
![Avatar customization](./screenshots/avatarCustomization.png)

### Levels page
![Levels](./screenshots/levelsPage.png)

### Graduation
![Graduation](./screenshots/graduation.png)


## Technology stack

| Technology | Purpose |
|---|---|
| React | User interface and application components |
| Phaser 4 | Game framework and scene management |
| JavaScript (ES modules) | Application and game logic |
| Vite | Development server and build tooling |
| Firebase | Project dependency for Firebase services |
| Vitest | Test runner |

Additional libraries used in the project include `lucide-react` and `jspdf`.

## Project structure

```text
OrientGame-Simulation/
├── deliverables/       # Project deliverables and supporting material
├── public/             # Static assets
├── src/                # React application and game source code
├── vite/               # Vite configuration
├── screenshot.png      # Project screenshot
├── index.html          # Application entry point
├── package.json        # Dependencies and npm scripts
└── README.md
```

## Getting started

### Prerequisites

- Node.js (use a current supported LTS release)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/zamashengu06/OrientGame-Simulation.git
cd OrientGame-Simulation
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed in the terminal to view the application.

### 4. Build for production

```bash
npm run build
```

The production build is generated using the repository's Vite configuration.

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run dev-nolog` | Start the development server without the logging script |
| `npm run build` | Create a production build |
| `npm run build-nolog` | Create a production build without the logging script |
| `npm test` | Run the Vitest test suite |


## Collaboration and contributions

This project was developed collaboratively by a team as part of the CSC3003S Computer Science course at the University of Cape Town.


| Contributor | GitHub |
|---|---|
| Zamashengu Shabalala | [@zamashengu06](https://github.com/zamashengu06) |
| Blessings Nyameni | [@ndyeboB](https://github.com/ndyeboB) |
| Nhloso Mnisi | [@khanyi141](https://github.com/khanyi141) |

## License

This project includes an MIT License. See the [LICENSE](./LICENSE) file for details.

## Project context

- **Course:** CSC3003S
- **Institution:** University of Cape Town
- **Project:** OrientGame / SciQuest
- **Repository:** [OrientGame-Simulation](https://github.com/zamashengu06/OrientGame-Simulation)
