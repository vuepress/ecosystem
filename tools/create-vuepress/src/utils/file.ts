import { cpSync, mkdirSync, statSync } from 'node:fs'
import path from 'node:path'

export const ensureDirExistSync = (dirPath: string): void => {
  try {
    mkdirSync(dirPath, { recursive: true })
  } catch {
    // the directory may already exist but not be readable, e.g.: D:\
  }
}

export const copyFile = (srcFile: string, targetFile: string): void => {
  ensureDirExistSync(path.dirname(targetFile))
  cpSync(srcFile, targetFile)
}

export const copyDir = (srcDir: string, targetDir: string): void => {
  ensureDirExistSync(targetDir)
  // `cpSync` merges into an existing directory, which keeps the previous
  // recursive copy behavior of copying every entry without removing others.
  cpSync(srcDir, targetDir, { recursive: true })
}

export const copy = (src: string, target: string): void => {
  if (statSync(src).isDirectory()) copyDir(src, target)
  else if (statSync(src).isFile()) copyFile(src, target)
}
