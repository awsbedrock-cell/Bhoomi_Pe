// @vitest-environment jsdom
import { openEvery, pressEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 6, 8)
pressEvery(walk, 6, 8)
