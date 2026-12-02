#!/usr/bin/env node

import { createMeiliSearchProgram } from './program.js'

const program = createMeiliSearchProgram()

await program.parseAsync()
