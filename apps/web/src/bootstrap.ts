/**
 * bootstrap.ts — platform wiring that must run before any module reads storage.
 * Imported first by main.tsx (ES modules evaluate imports in order), so the store and session
 * read saved data through the injected web backend.
 */
import './env-setup'
import { localStorageAdapter } from './lib/dom'
import { initPersist } from '@shared/lib/persist'

initPersist(localStorageAdapter())
