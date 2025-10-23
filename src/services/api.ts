import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { httpErrorHandler } from '@/composables/errorHandling'

export const IMAGE_URL = import.meta.env.VITE_API_IMAGE_URL
const BASE_URL = import.meta.env.VITE_API_BASE_URL

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
})

axiosInstance.interceptors.request.use(
  (config) => {
    const auth = useAuthStore()
    const token = auth.getToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    httpErrorHandler(error)
    return Promise.reject(error)
  },
)

export const fetchData = async <T>(
  endpoint: string,
  pathParam?: number | string,
  queryParams?: Record<string, any>,
): Promise<T> => {
  const url = pathParam ? `${endpoint}/${pathParam}` : endpoint
  const response = await axiosInstance.get<T>(url, { params: queryParams })
  return response.data
}
export const postData = async <T>(endpoint: string, params: object): Promise<T> => {
  const response = await axiosInstance.post<T>(endpoint, params)
  return response.data
}

export const patchData = async <T>(endpoint: string, params: object): Promise<T> => {
  const response = await axiosInstance.patch<T>(endpoint, params)
  return response.data
}

export const deleteData = async (endpoint: string) => {
  const response = await axiosInstance.delete(endpoint)
  return response.data
}
