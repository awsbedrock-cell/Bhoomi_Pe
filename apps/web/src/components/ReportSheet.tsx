import type { BlockProps } from '@shared/view/types'
import { useReport } from '@shared/view/parts'
import Button from './Button'

export default function ReportSheet(p: BlockProps) {
  return <Button steps={useReport(p)} />
}
