import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/domain/TabbedEntityScreens'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function Kyc() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.kycTitle} subtitle={S.admin.kycSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'sellers', label: S.admin.tabSellers, render: () => <EntityScreen entity="seller" actor={actor} staffView columns={['accountId', 'role', 'district', 'kycStatus', 'assistedOnboarding', 'agentId', 'rejectionCount']} /> },
          { id: 'brokers', label: S.admin.tabBrokers, render: () => <EntityScreen entity="broker" actor={actor} staffView columns={['name', 'operatingDistrict', 'status', 'isVerified', 'routingScore']} /> },
        ]}
      />
    </div>
  )
}
