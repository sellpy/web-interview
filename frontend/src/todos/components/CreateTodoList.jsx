import { useState } from 'react'
import { createTodoList } from '../api'
import { TextField, Stack, Button } from '@mui/material'

export const CreateTodoList = ({ onCreated }) => {
  const [title, setTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setCreateError('Enter a list title.')
      return
    }
    setCreateError('')
    setCreating(true)
    try {
      const createdList = await createTodoList(trimmedTitle)
      onCreated(createdList)
      setTitle('')
    } catch (error) {
      setCreateError('Could not create list.')
    } finally {
      setCreating(false)
    }
  }

  const handleChange = (e) => {
    setTitle(e.target.value)
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack direction={'row'} spacing={2} style={{ marginBottom: 32, marginTop: 16 }}>
        <TextField
          label='Create list'
          value={title}
          fullWidth
          error={createError ? true : false}
          helperText={createError}
          variant='filled'
          disabled={creating}
          onChange={handleChange}
        />
        <Button disabled={creating} variant='contained' type='submit'>
          Add
        </Button>
      </Stack>
    </form>
  )
}
