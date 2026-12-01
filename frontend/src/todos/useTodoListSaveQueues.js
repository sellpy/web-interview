import { updateTodoList } from './api'
import { createTodoListSaveQueue } from './saveQueue'
import { useState, useRef, useCallback, useEffect } from 'react'

export function useTodoListSaveQueues(todoLists) {
  const lastObservedSnapshots = useRef(new Map())
  const queueRegistry = useRef(new Map())
  const [saveStatuses, setSaveStatuses] = useState({})

  const getOrCreateSaveQueue = useCallback((todoListId) => {
    let queue = queueRegistry.current.get(todoListId)
    if (queue) return queue
    const save = (snapshot) => {
      return updateTodoList(todoListId, snapshot)
    }
    const onStatusChange = (status, error) => {
      setSaveStatuses((currentSaveStatuses) => {
        return { ...currentSaveStatuses, [todoListId]: { status, error } }
      })
    }
    queue = createTodoListSaveQueue({ save, onStatusChange })
    queueRegistry.current.set(todoListId, queue)

    return queue
  }, [])

  const disposeQueue = (todoListId) => {
    const queue = queueRegistry.current.get(todoListId)
    if (queue) queue.dispose()
  }

  useEffect(() => {
    if (todoLists === null) return
    for (const todoList of todoLists) {
      const lastSnapshot = lastObservedSnapshots.current.get(todoList.id)
      if (!lastSnapshot) {
        lastObservedSnapshots.current.set(todoList.id, todoList)
      } else if (lastSnapshot === todoList) {
        continue
      } else {
        lastObservedSnapshots.current.set(todoList.id, todoList)
        const { schedule } = getOrCreateSaveQueue(todoList.id)
        schedule(todoList)
      }
    }
  }, [todoLists, getOrCreateSaveQueue])

  return {
    disposeQueue,
    saveStatuses,
    getOrCreateSaveQueue,
  }
}
