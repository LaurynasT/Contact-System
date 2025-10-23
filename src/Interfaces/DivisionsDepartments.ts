import type { Structure } from './Structures'

export interface DivisionsDepartments {
  id: string
  division_id: string
  department_id: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    department_id: Structure
  }
}
