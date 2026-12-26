import { S } from '@shared/strings/en'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'

export default function NotFound() {
  return <EmptyState title={S.notFound.title} body={S.notFound.body} action={<ButtonLink to="/">{S.notFound.home}</ButtonLink>} />
}
