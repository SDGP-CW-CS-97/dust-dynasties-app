# How we work on this repo

A short guide so everyone works the same way.

## First time setup

1. Install Node.js (LTS), Git, VS Code and GitHub Desktop
2. Clone this repo
3. Open the folder in VS Code and run `npm install`
4. Run `npm run dev` to open the app

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Opens the app while you work. Save a file and it updates straight away |
| `npm run build` | Builds the React files into the `build` folder |
| `npm start` | Opens the app using the built files. Run `npm run build` first |

## Where things go

| Folder | What goes in it |
| --- | --- |
| `src/pages/` | One file per screen, for example `Login.jsx` |
| `src/App.jsx` | The list of screens and their addresses. Add a `Route` here for every new page |
| `src/components/` | Small pieces used on many screens, for example `Button.jsx` |
| `src/styles/theme.css` | Colours and fonts. Use these instead of typing colours by hand |
| `src/styles/fonts.css` | The fonts packed into the app. Don't link Google Fonts, they won't load in the installed game |
| `public/assets/` | Images for the screens. Use them as `/assets/name.png` |
| `main.js`, `preload.js` | Electron: the window itself. Ask Anjana before changing these |

## Building a screen

- Move between screens with `<Link to="/login">` or `navigate("/login")` from `react-router-dom`
- The title bar takes the top 32px. Use `var(--screen-height)` instead of `100vh` for full height screens
- Every screen must fit without scrolling, from 1280 x 768 down to 1024 x 608 (the smallest the window goes)

## Making a change

1. Never work straight on `main`
2. Make a new branch, named after what you are doing:
   - `feature/login-page`
   - `fix/button-colour`
3. Commit often with short messages, for example `added login layout`
4. Push your branch and open a pull request on GitHub
5. Anjana reviews it and merges it into `main`

## Rules

- Do not commit `node_modules`, `build` or `.env` files (they are already in `.gitignore`)
- Use the colours from `theme.css`, for example `var(--gold)`
- Ask in the group chat if you are stuck. No question is too small
