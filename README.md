# Insurance Quote Calculator

A multi-step form wizard for calculating insurance premiums with real-time validation and price updates.

## Features

- **Smart Form Flow**: 4-step wizard with conditional questions based on your answers
- **Live Validation**: Instant feedback with both sync and async validation
- **Real-Time Pricing**: See your premium update as you fill out the form
- **Undo/Redo**: Made a mistake? Just hit Cmd+Z (or Ctrl+Z on Windows)
- **Auto-Save**: Your progress is saved automatically
- **Mobile Friendly**: Works great on all screen sizes

## What Makes It Interesting

This isn't just another form. It uses some cool React patterns:

- **Zustand** for state management (cleaner than Redux)
- **Zod** for type-safe validation
- **Custom hooks** for the wizard logic and undo/redo
- **Animated price updates** that count up/down smoothly
- **Virtualized selects** for the 60+ occupation options
- **Memoization** so it stays fast even with complex calculations

## Pricing Logic

The calculator considers:
- Your age (young drivers and seniors pay more)
- Coverage type (basic, standard, premium, comprehensive)
- Coverage amount
- Number of vehicles (multi-vehicle discount)
- Occupation (firefighters and pilots pay more, teachers and engineers get discounts)
- Location (based on zip code)
- Multiple properties (bundle discount)

Base premium starts at LKR 50,000 and adjusts from there.

## Project Structure

```
src/
├── components/     # Form fields, wizard steps, progress bar, quote display
├── hooks/          # useWizard and useUndoRedo
├── store/          # Zustand store with all the form state
├── utils/          # Price calculator, validation schemas, helpers
└── types/          # TypeScript interfaces
```

## Quick Start

```bash
npm install
npm start
```

Opens at http://localhost:3000

## Tech Stack

- React 19
- TypeScript
- Zustand (state)
- Zod (validation)
- date-fns (dates)

## How It Works

1. Fill out your personal info (name, birthday, occupation)
2. Choose your coverage details
3. Add any additional info (optional step if you selected coverage)
4. Review and see your final quote

The form validates as you type, shows you errors inline, and calculates your price in real-time. You can jump back to any completed step or undo your changes.

## Cool Implementation Details

**Validation**: Uses Zod schemas for type safety. Async validators (like zip code lookup) are debounced to avoid hammering the "API". Cross-field validation ensures dates make sense and coverage amounts match your selected tier.

**Undo/Redo**: Maintains a history of up to 50 states. Works with keyboard shortcuts and integrates smoothly with the form state.

**Performance**: Components are memoized, calculations only run when needed, and the occupation dropdown uses virtualization so it doesn't render all 60 options at once.

**Price Calculation**: Considers 10+ factors and animates the price changes with a smooth counting effect.
