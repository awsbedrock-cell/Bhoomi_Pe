// @vitest-environment jsdom
import { openEvery, pressEvery, speakEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 4, 8)
pressEvery(walk, 4, 8)
speakEvery(walk, 4, 8)
