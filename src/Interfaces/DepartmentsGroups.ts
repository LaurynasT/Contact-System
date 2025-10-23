import type { Structure } from './Structures'

export interface DepartmentsGroups {
  id: string
  department_id: string
  group_id: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    group_id: Structure
  }
}
