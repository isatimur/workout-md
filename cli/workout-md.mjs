#!/usr/bin/env node
// Entry point for `npx github:isatimur/workout-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/workout-md/scripts/workout-md.mjs';

main();
