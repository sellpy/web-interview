import { Fragment, useState, useRef, useCallback, useEffect } from 'react'
import {
  Card,
  CardContent,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  ListItem,
  Alert,
  IconButton,
  Button,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import ReceiptIcon from '@mui/icons-material/Receipt'
import { deleteTodoList, fetchTodoLists, updateTodoList } from '../api'
import { createTodoListSaveQueue } from '../saveQueue'
import useAbortableFetch from '../abortableFetch'
import { CreateTodoList } from './CreateTodoList'
import { TodoListForm } from './TodoListForm'

export const TodoLists = ({ style }) => {
  const queueRegistry = useRef(new Map())
  const lastObservedSnapshots = useRef(new Map())
  const [saveStatuses, setSaveStatuses] = useState({})
  const [activeListId, setActiveListId] = useState()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const {
    data: todoLists,
    setData: setTodoLists,
    loading,
    error,
  } = useAbortableFetch(fetchTodoLists)

  const onListCreated = (createdList) => {
    setTodoLists((previousLists) => [...previousLists, createdList])
  }

  const handleDelete = async (id) => {
    setDeleteError('')
    setDeleting(true)
    try {
      await deleteTodoList(id)
      const queue = queueRegistry.current.get(id)
      if (queue) queue.dispose()

      setActiveListId((currentActiveId) => {
        return currentActiveId === id ? null : currentActiveId
      })

      setTodoLists((previousLists) => previousLists.filter((todoList) => todoList.id !== id))
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setDeleting(false)
    }
  }

  const handleAddTodo = (todoListId) => {
    const id = crypto.randomUUID()
    setTodoLists((previousLists) => {
      return previousLists.map((todoList) => {
        if (todoList.id !== todoListId) return todoList

        return {
          ...todoList,
          todos: [...todoList.todos, { id, text: '', completed: false }],
        }
      })
    })
  }

  const handleDeleteTodo = (todoListId, todoId) => {
    setTodoLists((previousLists) => {
      return previousLists.map((todoList) => {
        if (todoList.id !== todoListId) return todoList

        return {
          ...todoList,
          todos: todoList.todos.filter((todo) => todo.id !== todoId),
        }
      })
    })
  }

  const handleTodoCompleteChange = (todoListId, todoId, completed) => {
    setTodoLists((previousLists) => {
      return previousLists.map((todoList) => {
        if (todoList.id !== todoListId) return todoList

        return {
          ...todoList,
          todos: todoList.todos.map((todo) => {
            if (todo.id !== todoId) return todo

            return {
              ...todo,
              completed,
            }
          }),
        }
      })
    })
  }

  const handleTodoTextChange = (listId, todoId, text) => {
    setTodoLists((previousLists) => {
      return previousLists.map((todoList) => {
        if (todoList.id !== listId) return todoList

        return {
          ...todoList,
          todos: todoList.todos.map((todo) => {
            if (todo.id !== todoId) return todo
            return { ...todo, text }
          }),
        }
      })
    })
  }

  const handleTodoListClick = (todoListId) => {
    setActiveListId(todoListId)
    getOrCreateSaveQueue(todoListId)
  }

  const handleRetry = (todoListId) => {
    const { retry } = getOrCreateSaveQueue(todoListId)
    retry()
  }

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

  if (loading) {
    return <Typography component='h2'>Loading ToDo Lists</Typography>
  }
  if (error) {
    return (
      <Alert sx={{ marginTop: '1rem' }} variant='filled' severity='error'>
        {error.message}
      </Alert>
    )
  }
  const selectedList = todoLists.find((todoList) => todoList.id === activeListId)
  const selectedListSaveState = selectedList ? saveStatuses[selectedList.id] : undefined
  return (
    <Fragment>
      <CreateTodoList onCreated={onListCreated}></CreateTodoList>
      {!todoLists.length && <Typography component='h2'>No ToDo list created yet</Typography>}
      <Card style={style}>
        <CardContent>
          <Typography component='h2'>My Todo Lists</Typography>
          <List>
            {todoLists.map((todoList) => (
              <ListItem
                key={todoList.id}
                secondaryAction={
                  <IconButton
                    edge='end'
                    disabled={deleting}
                    aria-label={'Delete ' + todoList.title}
                    onClick={() => {
                      if (window.confirm(`Delete ${todoList.title} ToDo list?`))
                        handleDelete(todoList.id)
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemButton onClick={() => handleTodoListClick(todoList.id)}>
                  <ListItemIcon>
                    <ReceiptIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={todoList.title}
                    secondary={isTodoListComplete(todoList) && 'Completed'}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          {deleteError && <Alert severity='error'>{deleteError}</Alert>}
        </CardContent>
      </Card>
      {selectedList && (
        <>
          <TodoListForm
            key={selectedList.id}
            todoList={selectedList}
            onTodoTextChange={handleTodoTextChange}
            onAddTodo={handleAddTodo}
            onDeleteTodo={handleDeleteTodo}
            onTodoCompleteChange={handleTodoCompleteChange}
          />
          {selectedListSaveState && ['saving', 'saved'].includes(selectedListSaveState.status) && (
            <Typography component='h6'>{selectedListSaveState.status}</Typography>
          )}
          {selectedListSaveState && selectedListSaveState.status === 'error' && (
            <Alert
              sx={{ marginTop: '1rem' }}
              variant='filled'
              severity='error'
              action={
                <Button
                  color='inherit'
                  size='small'
                  onClick={() => {
                    handleRetry(selectedList.id)
                  }}
                >
                  RETRY
                </Button>
              }
            >
              {(selectedListSaveState.error && selectedListSaveState.error.message) ||
                'Failed to save this list.'}
            </Alert>
          )}
        </>
      )}
    </Fragment>
  )
}

const isTodoListComplete = (todoList) => {
  const nonBlankTodos = todoList.todos.filter((todo) => todo.text.trim())

  return nonBlankTodos.length > 0 && nonBlankTodos.every((todo) => todo.completed)
}
