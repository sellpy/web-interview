export function createTodoListSaveQueue({ save, onStatusChange }) {
  let pendingSnapshot = null
  let inFlight = false
  let failed = false
  let disposed = false

  const schedule = (snapshot) => {
    if (disposed) return
    pendingSnapshot = snapshot
    if (failed || inFlight) return
    saveNext()
  }

  const saveNext = async () => {
    if (!pendingSnapshot || inFlight || failed) return
    const snapshotToSave = pendingSnapshot
    pendingSnapshot = null
    inFlight = true
    onStatusChange('saving')
    try {
      await save(snapshotToSave)
      inFlight = false
      if (pendingSnapshot && !disposed) {
        saveNext()
      } else if (!disposed) {
        onStatusChange('saved')
      }
    } catch (error) {
      inFlight = false
      failed = true
      if (!disposed) {
        pendingSnapshot = pendingSnapshot ?? snapshotToSave
        onStatusChange('error', error)
      }
    }
  }

  const retry = () => {
    if (!failed || disposed) return
    failed = false
    saveNext()
  }

  const dispose = () => {
    disposed = true
    pendingSnapshot = null
  }

  return {
    schedule,
    retry,
    dispose,
  }
}
