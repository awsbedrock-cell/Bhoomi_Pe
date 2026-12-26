import { useState } from 'react'
import type { EntityRecord } from '@shared/lib/entity'
import { db, useRecord, type Actor } from '@shared/store/store'
import { metaOf, type EntityKey } from '@shared/store/registry'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { S } from '@shared/strings/en'
import { RecordDetail } from './RecordDetail'
import { TransitionActions } from './TransitionActions'
import { EntityForm } from './EntityForm'
import { refTitle } from '@shared/lib/labels'

type Props = {
  entity: EntityKey
  id: string | null
  actor: Actor
  staffView: boolean
  canEdit?: boolean
  canDelete?: boolean
  editFields?: readonly string[]
  onClose: () => void
}

/** Detail view of one record with its lifecycle actions, edit and delete. */
export function RecordModal({ entity, id, actor, staffView, canEdit = false, canDelete = false, editFields, onClose }: Props) {
  const meta = metaOf(entity)
  const record = useRecord(entity, id)
  const [editing, setEditing] = useState(false)
  if (!id || !record) return null
  const title = `${meta.label}: ${refTitle(entity, record.id)}`
  const close = () => {
    setEditing(false)
    onClose()
  }
  return (
    <Modal
      open
      wide
      title={title}
      onClose={close}
      footer={
        editing ? null : (
          <>
            {canDelete ? (
              <Button
                variant="ghost"
                onClick={() => {
                  db.remove(entity, record.id, actor)
                  close()
                }}
              >
                {S.common.delete}
              </Button>
            ) : null}
            {canEdit ? (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                {S.common.edit}
              </Button>
            ) : null}
            <Button variant="ghost" onClick={close}>
              {S.common.close}
            </Button>
          </>
        )
      }
    >
      {editing ? (
        <EntityForm
          entity={entity}
          actor={actor}
          initial={record}
          only={editFields}
          staffView={staffView}
          submitLabel={S.common.save}
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <div className="space-y-s6">
          <TransitionActions entity={entity} record={record as EntityRecord} actor={actor} />
          <RecordDetail entity={entity} record={record} staffView={staffView} />
          <p className="text-xs text-content-subtle">{record.id}</p>
        </div>
      )}
    </Modal>
  )
}
