import axios from 'axios'
import { useNotificationStore } from '@/stores/notificationStore'

export function httpErrorHandler(
  error: { response: any; request: any; config: any; code: string; message: any } | null,
) {
  if (error === null) throw new Error('Klaida yra tuščia!')
  if (!axios.isAxiosError(error)) return

  const store = useNotificationStore()
  const response = error?.response

  if (error.code === 'ERR_NETWORK') {
   store.showError('Ryšio problemos')
  } else if (error.code === 'ERR_CANCELED') {
 store.showError('Interneto klaida')
  }

  if (response) {
    const statusCode = response?.status

    if (statusCode === 400) {   
        store.showError('Užklausos įvykdyti nepavyko')
    } else if (statusCode === 401) {
      
        store.showError('Prašome prisijungti, kad galėtumėte pasiekti šį puslapį')
      
    }
  }
}
