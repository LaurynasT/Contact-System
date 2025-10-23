export interface Data<T> {
  page: number
  perPage: number
  totalItems: number
  totalPages: number
  items: T[]
}
