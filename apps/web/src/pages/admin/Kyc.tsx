import { useSession } from '@shared/store/session'
import { registerBroker } from '@shared/store/workflows'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Kyc() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.kycTitle} subtitle={S.admin.kycSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'sellers', path: '/admin/kyc', label: S.admin.tabSellers, render: () => <EntityScreen entity="seller" detailPath="/admin/kyc/:id" actor={actor} staffView columns={['accountId', 'role', 'district', 'kycStatus', 'kycWaiting', 'assistedOnboarding', 'agentId', 'rejectionCount']} /> },
          { id: 'brokers', path: '/admin/kyc/brokers', label: S.admin.tabBrokers, render: () => <EntityScreen entity="broker" detailPath="/admin/kyc/brokers/:id" actor={actor} staffView canCreate createLabel={S.admin.addBroker} createWith={(data) => registerBroker(data, actor)} createFields={['name', 'mobileNumber', 'operatingDistrict', 'languages', 'pincodes']} createFixed={{ accountId: '', status: 'KYC_PENDING', previousStatus: '', isVerified: false, isPayoutEligible: false, responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '' }} columns={['name', 'operatingDistrict', 'status', 'isVerified', 'routingScore']} /> },

        ]}
      />
    </div>
  )
}
