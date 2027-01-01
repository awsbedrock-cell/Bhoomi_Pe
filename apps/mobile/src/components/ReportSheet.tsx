import type { BlockProps } from '@shared/view/types'
import { useReport } from '@shared/view/parts'
import Button from './Button'

export default function ReportSheet(block: BlockProps) {
  const report = useReport(block)
  return <Button steps={report} />
}
