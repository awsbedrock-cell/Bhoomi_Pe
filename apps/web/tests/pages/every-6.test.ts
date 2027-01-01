// @vitest-environment jsdom
import { openEvery, pressEvery, watch } from './everything'
import { walk } from './mount'

watch()
openEvery(walk, 5, 8)
pressEvery(walk, 5, 8)
