import { ScrollView } from 'react-native'
import EmptyState from './components/EmptyState'

/** Shown for a link that leads nowhere. */
export default function Missing() {
  return <ScrollView className="flex-1 bg-surface" contentContainerClassName="p-s4 pt-s12"><EmptyState title="We cannot find this page" text="The link may be old." label="Go to the start" to="/" /></ScrollView>
}
