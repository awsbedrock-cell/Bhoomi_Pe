// @vitest-environment jsdom
import { openEvery, pressEvery, speakEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 0, 8)
pressEvery(walk, 0, 8)
speakEvery(walk, 0, 8)
