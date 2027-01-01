// @vitest-environment jsdom
import { openEvery, pressEvery, speakEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 3, 8)
pressEvery(walk, 3, 8)
speakEvery(walk, 3, 8)
