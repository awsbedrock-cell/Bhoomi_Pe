import { Link } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Alert } from '../../components/ui/Alert'
import { DeskTiles } from '../../components/operations/DeskTiles'

/** Staff see only what their role allows (prototype "Admin home" / "Field agent home"). */
export default function StaffHome() {
  const { persona } = useSession()
  const employee = useRecord('employee', persona.employeeId)
  return (
    <div>
      <PageHeader eyebrow={persona.label.split(' — ')[1]} title={fill(S.staff.homeTitle, { name: persona.label.split(' ')[0] })} subtitle={S.staff.homeBody} />
      {employee && !employee.personalMobile ? (
        <div className="mb-s6">
          <Alert tone="info">
            <Link to="/staff/personal-number" className="font-bold underline">
              {S.staff.personalTitle}
            </Link>
          </Alert>
        </div>
      ) : null}
      <DeskTiles role={persona.role} />
    </div>
  )
}
