// @vitest-environment jsdom
import { openEvery, pressEvery, speakEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 1, 8)
pressEvery(walk, 1, 8)
speakEvery(walk, 1, 8)
