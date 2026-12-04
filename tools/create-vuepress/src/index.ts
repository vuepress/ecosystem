#!/usr/bin/env node
import { mainAction } from './action.js'
import { createProgram } from './cli.js'

const program = createProgram()

program.action(mainAction.bind(program))

await program.parseAsync()
