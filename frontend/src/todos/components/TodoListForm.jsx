import {
  TextField,
  Card,
  CardContent,
  Typography,
  Alert,
  CardActions,
  Button,
  Checkbox,
} from '@mui/material'

import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'

export const TodoListForm = ({
  todoList,
  onTodoTextChange,
  onAddTodo,
  onDeleteTodo,
  onTodoCompleteChange,
}) => {
  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <Card sx={{ margin: '0 1rem' }}>
      <CardContent>
        <Typography component='h2'>{todoList.title}</Typography>
        {!todoList.todos.length && (
          <Alert sx={{ marginTop: '1rem' }} variant='outlined' severity='info'>
            Nothing todo!
          </Alert>
        )}
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}
        >
          {todoList.todos.map((todo, index) => (
            <div key={todo.id} style={{ display: 'flex', alignItems: 'center' }}>
              <Typography sx={{ margin: '8px' }} variant='h6'>
                {index + 1}
              </Typography>
              <TextField
                sx={{ flexGrow: 1, marginTop: '1rem' }}
                label='What to do?'
                value={todo.text}
                onChange={(event) => {
                  onTodoTextChange(todoList.id, todo.id, event.target.value)
                }}
              />
              <Checkbox
                sx={{ margin: '8px' }}
                checked={todo.completed}
                inputProps={{
                  'aria-label':
                    'Mark ' +
                    (todo.text.trim() || 'this') +
                    (todo.completed ? ' not complete' : ' complete'),
                }}
                onChange={(event) => {
                  onTodoCompleteChange(todoList.id, todo.id, event.target.checked)
                }}
              />
              <Button
                sx={{ margin: '8px' }}
                size='small'
                type='button'
                color='secondary'
                aria-label={'Delete ' + (todo.text.trim() || 'this')}
                onClick={() => {
                  if (window.confirm(`Delete ${todo.text.trim() || 'this'} todo?`))
                    onDeleteTodo(todoList.id, todo.id)
                }}
              >
                <DeleteIcon />
              </Button>
            </div>
          ))}
          <CardActions>
            <Button type='button' color='primary' onClick={() => onAddTodo(todoList.id)}>
              Add Todo <AddIcon />
            </Button>
          </CardActions>
        </form>
      </CardContent>
    </Card>
  )
}
