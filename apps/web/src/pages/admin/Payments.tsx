import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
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
          { id: 'o', path: '/admin/payments', label: S.admin.tabOrders, render: () => <EntityScreen entity="paidServiceOrder" detailPath="/admin/payments/orders/:id" actor={actor} staffView canEdit editFields={['termsAccepted']} columns={['packageName', 'buyerId', 'listingId', 'amountDisplay', 'paymentBasis', 'termsAccepted', 'status', 'createdAt']} /> },
          { id: 'r', path: '/admin/payments/refunds', label: S.admin.tabRefunds, render: () => <EntityScreen entity="refundCase" detailPath="/admin/payments/refunds/:id" actor={actor} staffView canCreate createFields={['orderId', 'reason', 'complaintRef', 'amountInr', 'accessStatus']} createFixed={{ status: 'REQUESTED', decidedBy: '', decisionReason: '', executedBy: '', failureCode: '' }} columns={['orderId', 'reason', 'amountInr', 'status', 'decidedBy', 'executedBy']} /> },
          { id: 'p', path: '/admin/payments/packages', label: S.admin.tabPackages, render: () => <EntityScreen entity="servicePackage" detailPath="/admin/payments/packages/:id" actor={actor} staffView canCreate canEdit createFixed={{ status: 'DRAFT' }} columns={['name', 'serviceType', 'priceDisplay', 'version', 'status']} /> },
          { id: 'tx', path: '/admin/payments/transactions', label: S.admin.tabTransactions, render: () => <EntityScreen entity="paymentTransaction" detailPath="/admin/payments/transactions/:id" actor={actor} staffView columns={['orderId', 'gatewayRef', 'amountInr', 'status', 'duplicateOf', 'createdAt']} /> },
        ]}
      />
    </div>
  )
}
