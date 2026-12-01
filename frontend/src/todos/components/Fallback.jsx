import { Button, Typography } from '@mui/material'
import { ErrorOutline as ErrorIcon } from '@mui/icons-material'

export const Fallback = ({ error, onRetry }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '10vh',
        padding: '20px',
        backgroundColor: '#f5f5f5',
      }}
    >
      <ErrorIcon color='error' fontSize='large' style={{ marginBottom: '20px' }} />
      <Typography variant='h6' color='text.primary' gutterBottom>
        Something went wrong
      </Typography>
      <Typography variant='body1' color='text.secondary' style={{ marginBottom: '30px' }}>
        {(error && error.message) || 'An unexpected error occurred'}
      </Typography>
      {onRetry && (
        <Button variant='contained' color='primary' onClick={onRetry} size='large'>
          Retry
        </Button>
      )}
    </div>
  )
}
