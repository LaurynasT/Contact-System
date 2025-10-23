import type { Office } from './Offices'
import type { Structure } from './Structures'

export interface OfficesDivisions {
  id: string
  division_id: string
  office_id: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    office_id: Office
    division_id: Structure
  }
}
