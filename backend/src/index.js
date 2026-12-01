import express from 'express'
import cors from 'cors'
import { TodoLists, UserMessages } from './db.js'
import Ajv from 'ajv'

export const app = express()
const ajv = new Ajv({
  allErrors: true,
})

const createTodoListSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', minLength: 1 },
  },
  additionalProperties: false,
  required: ['title'],
}
const validateCreateTodoList = ajv.compile(createTodoListSchema)

const updateTodoListSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', minLength: 1 },
    todos: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', minLength: 1 },
          text: { type: 'string' },
          completed: { type: 'boolean' },
        },
        required: ['id', 'text', 'completed'],
        additionalProperties: false,
      },
    },
  },
  additionalProperties: false,
  required: ['title', 'todos'],
}
const validateUpdateTodoList = ajv.compile(updateTodoListSchema)

app.use(cors())
app.use(express.json())

const PORT = 3001

app.get('/', async (req, res, next) => {
  try {
    const message = await UserMessages.findOneAsync({ key: 'greeting' })
    res.send(message?.value)
  } catch (error) {
    next(error)
  }
})

app.get('/todo-lists', async (req, res, next) => {
  try {
    const todoLists = await TodoLists.findAsync()

    res.send(todoLists.map((todoList) => toPublicToDoList(todoList)))
  } catch (error) {
    next(error)
  }
})

app.post('/todo-lists', async (req, res, next) => {
  const todoListInput = req.body
  if (!validateCreateTodoList(todoListInput) || !todoListInput.title.trim()) {
    res.status(400).json({
      error: {
        code: 'INVALID_INPUT',
        message: 'Malformed request data.',
      },
    })
    return
  }

  try {
    const todoList = await TodoLists.insertAsync({ title: todoListInput.title.trim(), todos: [] })
    res.status(201).send(toPublicToDoList(todoList))
  } catch (error) {
    next(error)
  }
})

app.put('/todo-lists/:id', async (req, res, next) => {
  const todoListInput = req.body
  if (!validateUpdateTodoList(todoListInput) || !todoListInput.title.trim()) {
    res.status(400).json({
      error: {
        code: 'INVALID_INPUT',
        message: 'Malformed request data.',
      },
    })
    return
  }
  const validationError = validateTodoItemIds(todoListInput.todos)
  if (validationError) {
    res.status(400).json({
      error: {
        code: 'INVALID_INPUT',
        message: validationError,
      },
    })
    return
  }

  try {
    const { affectedDocuments: todoList } = await TodoLists.updateAsync(
      { _id: req.params.id },
      {
        $set: {
          title: todoListInput.title.trim(),
          todos: todoListInput.todos,
        },
      },
      { upsert: false, multi: false, returnUpdatedDocs: true },
    )

    if (!todoList) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Todo list was not found.',
        },
      })
      return
    }

    res.send(toPublicToDoList(todoList))
  } catch (error) {
    next(error)
  }
})

app.delete('/todo-lists/:id', async (req, res, next) => {
  try {
    const affectedRows = await TodoLists.removeAsync({ _id: req.params.id }, { multi: false })
    if (affectedRows === 0) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Todo list was not found.',
        },
      })
      return
    }

    res.status(204).end()
  } catch (error) {
    next(error)
  }
})
app.use(handleError)

// eslint-disable-next-line no-unused-vars
function handleError(error, req, res, next) {
  console.error(error.stack)
  if (error.type === 'entity.parse.failed') {
    res.status(400).json({
      error: {
        code: 'INVALID_INPUT',
        message: 'Malformed request data.',
      },
    })
  } else {
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong.',
      },
    })
  }
}

function validateTodoItemIds(todos) {
  const seenIds = new Set()

  for (const todo of todos) {
    if (!todo.id.trim()) return 'Todo item id cannot be empty.'
    if (seenIds.has(todo.id)) return 'Todo item ids cannot be duplicated.'
    seenIds.add(todo.id)
  }
  return null
}

const toPublicToDoList = (todoList) => {
  const { _id, ...todoListRemains } = todoList
  return {
    id: _id,
    ...todoListRemains,
  }
}

if (import.meta.main) {
  app.listen(PORT, () => console.log(`Example app listening on port ${PORT}!`))
}
