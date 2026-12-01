export async function fetchTodoLists(signal) {
  const todoListsResponse = await fetch('http://localhost:3001/todo-lists', { signal })
  if (!todoListsResponse.ok) throw new Error('Failed to fetch ToDo lists.')

  return todoListsResponse.json()
}

export async function createTodoList(title) {
  const todoListResponse = await fetch('http://localhost:3001/todo-lists', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({ title }),
  })
  if (!todoListResponse.ok) throw new Error('Failed to create a new Todo list.')

  return todoListResponse.json()
}

export async function deleteTodoList(id) {
  const deleteResponse = await fetch(`http://localhost:3001/todo-lists/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })

  if (!deleteResponse.ok) throw new Error('Failed to delete the ToDo list.')

  return
}

export async function updateTodoList(id, list) {
  const updatedResponse = await fetch(
    `http://localhost:3001/todo-lists/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({ title: list.title, todos: list.todos }),
    },
  )

  if (!updatedResponse.ok) throw new Error('Failed to update the ToDO list.')

  return updatedResponse.json()
}
