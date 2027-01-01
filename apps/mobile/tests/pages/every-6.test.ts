// @vitest-environment jsdom
import { openEvery, pressEvery, watch } from '../../../web/tests/pages/everything'
import { walk } from './mount'

watch()
openEvery(walk, 5, 8)
pressEvery(walk, 5, 8)
