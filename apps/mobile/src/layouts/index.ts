/** layouts/index.ts — the parts of the phone by name, for the page renderer. */
import BrowseLayout from './BrowseLayout'
import DeskLayout from './DeskLayout'
import DetailLayout from './DetailLayout'
import FeedLayout from './FeedLayout'
import MapLayout from './MapLayout'
import StepLayout from './StepLayout'

export const layouts = { BrowseLayout, DeskLayout, DetailLayout, FeedLayout, MapLayout, StepLayout } as unknown as Record<string, never>
