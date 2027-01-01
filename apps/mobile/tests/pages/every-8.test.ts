// @vitest-environment jsdom
import { openEvery, pressEvery, speakEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 7, 8)
pressEvery(walk, 7, 8)
speakEvery(walk, 7, 8)
