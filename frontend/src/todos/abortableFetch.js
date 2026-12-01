import { useState, useEffect } from 'react'

const useAbortableFetch = (callback) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal

    async function fetchData() {
      try {
        setLoading(true)
        setError(null)
        const json = await callback(signal)
        if (!signal.aborted) {
          setData(json)
          setLoading(false)
        }
      } catch (error) {
        if (signal.aborted) {
          console.log('fetching data was aborted')
        } else {
          setError(error)
          setLoading(false)
        }
      }
    }
    fetchData()

    return () => {
      controller.abort()
    }
  }, [callback])

  return { data, setData, loading, error }
}

export default useAbortableFetch
