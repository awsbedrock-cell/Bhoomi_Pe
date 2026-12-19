import { useSession } from '../../store/session'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Payments() {
  const { actor } = useSession()
  return (
    <div>
      <PageHeader title={S.admin.paymentsTitle} subtitle={S.admin.paymentsSubtitle} />
      <TabbedEntityScreens
        tabs={[
          { id: 'o', label: S.admin.tabOrders, render: () => <EntityScreen entity="paidServiceOrder" actor={actor} staffView canEdit editFields={['termsAccepted']} columns={['packageName', 'buyerId', 'listingId', 'amountDisplay', 'paymentBasis', 'termsAccepted', 'status', 'createdAt']} /> },
          { id: 'r', label: S.admin.tabRefunds, render: () => <EntityScreen entity="refundCase" actor={actor} staffView canCreate createFields={['orderId', 'reason', 'complaintRef', 'amountInr', 'accessStatus']} createFixed={{ status: 'REQUESTED', decidedBy: '', decisionReason: '', executedBy: '', failureCode: '' }} columns={['orderId', 'reason', 'amountInr', 'status', 'decidedBy', 'executedBy']} /> },
          { id: 'p', label: S.admin.tabPackages, render: () => <EntityScreen entity="servicePackage" actor={actor} staffView canCreate canEdit createFixed={{ status: 'DRAFT' }} columns={['name', 'serviceType', 'priceDisplay', 'version', 'status']} /> },
          { id: 'tx', label: S.admin.tabTransactions, render: () => <EntityScreen entity="paymentTransaction" actor={actor} staffView columns={['orderId', 'gatewayRef', 'amountInr', 'status', 'duplicateOf', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
