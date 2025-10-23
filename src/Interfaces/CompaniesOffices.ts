import type { Office } from './Offices'

export interface CompaniesOffices {
  id: string
  company_id: string
  office_id: string
  created: string
  updated: string
  collectionId: string
  collectionName: string
  expand?: {
    office_id: Office
  }
}
